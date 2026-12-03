import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { campusNodes, places, roads, trafficLevels, type Destination, type RoadId, type Route, type Traffic } from "@/lib/campus";
import { Icon } from "./icon";

export type MapPoint = { x: number; y: number };
type MapSize = { width: number; height: number };

type Props = {
  destination?: Destination;
  traffic: Traffic;
  selectedRoad?: RoadId;
  routes: Route[];
  selectedRoute?: Route;
  night: boolean;
  showTraffic: boolean;
  showLights: boolean;
  showRisk: boolean;
  popup?: { anchor: MapPoint; content: ReactNode };
  onChoosePlace: (place: Destination, anchor: MapPoint) => void;
  onChooseRoad: (id: RoadId, anchor: MapPoint) => void;
  onChooseLight: (id: RoadId, anchor: MapPoint) => void;
  onDismissPopup: () => void;
};

const mapWidth = 518;
const mapHeight = 426;
const center = { x: 215, y: 213 };
const overview = { zoom: 1, x: 0, y: 0 };
const maxZoom = 2;

function getMapScale({ width, height }: MapSize) {
  return Math.max(width / mapWidth, height / mapHeight);
}

function clampPan(view: typeof overview, bounds: MapSize) {
  if (!bounds.width || !bounds.height) return view;
  const scale = getMapScale(bounds);
  const maxX = Math.max(0, (mapWidth * view.zoom - bounds.width / scale) / 2);
  const maxY = Math.max(0, (mapHeight * view.zoom - bounds.height / scale) / 2);
  return {
    zoom: view.zoom,
    x: Math.max(-maxX, Math.min(maxX, view.x)),
    y: Math.max(-maxY, Math.min(maxY, view.y)),
  };
}

function projectPoint(point: MapPoint, view: typeof overview, bounds: MapSize) {
  const scale = getMapScale(bounds);
  return {
    x: bounds.width / 2 + ((point.x - center.x) * view.zoom + view.x) * scale,
    y: bounds.height / 2 + ((point.y - center.y) * view.zoom + view.y) * scale,
  };
}

function MapPopup({ point, bounds, children, onClose }: {
  point: MapPoint; bounds: MapSize; children: ReactNode; onClose: () => void;
}) {
  const card = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const element = card.current;
    if (!element) return;
    const measure = () => setHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const padding = 8;
  const gap = 12;
  const width = Math.min(258, bounds.width - padding * 2);
  const left = Math.max(padding, Math.min(point.x - width / 2, bounds.width - width - padding));
  const above = point.y - height - gap >= padding || (point.y + height + gap > bounds.height - padding && point.y > bounds.height / 2);
  const preferredTop = above ? point.y - gap - height : point.y + gap;
  const top = Math.max(padding, Math.min(preferredTop, bounds.height - height - padding));
  const pointer = above ? top + height < point.y : top > point.y;
  const tipX = Math.max(12, Math.min(width - 12, point.x - left));

  return (
    <div ref={card} className="map-popup" style={{ left, top, width }} data-side={above ? "above" : "below"}>
      <section className="panel selection-panel" aria-labelledby="selection-title" aria-live="polite"
        style={{ maxHeight: bounds.height - padding * 2 }}>
        {children}
        <button type="button" className="popup-close" aria-label="ปิดข้อมูลแผนที่" onClick={onClose}>
          <Icon name="close" size={16} />
        </button>
      </section>
      {pointer && <i className="map-popup-tip" aria-hidden="true" style={{ left: tipX }} />}
    </div>
  );
}

function press(event: KeyboardEvent<SVGGElement>, activate: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    activate();
  }
}

export function CampusMap({
  destination, traffic, selectedRoad, routes, selectedRoute, night, showTraffic, showLights, showRisk,
  popup, onChoosePlace, onChooseRoad, onChooseLight, onDismissPopup,
}: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const [bounds, setBounds] = useState<MapSize>({ width: 0, height: 0 });
  const [view, setView] = useState(overview);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ id: number; clientX: number; clientY: number; view: typeof overview; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const segmentInRoute = new Set(selectedRoute?.segmentIds);
  const alternate = new Set(routes.find(route => route.id !== selectedRoute?.id)?.segmentIds);
  const highlightedRoad = roads.find(road => road.id === selectedRoad);
  const [startX, startY] = campusNodes.start;
  const popupPoint = popup && projectPoint(popup.anchor, view, bounds);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      const size = { width, height };
      setBounds(size);
      setView(previous => clampPan(previous, size));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const scale = getMapScale(rect);
      if (!scale) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1;
      const panel = event.target instanceof Element && event.target.closest(".selection-panel");
      if (panel) {
        panel.scrollTop += event.deltaY * unit;
        return;
      }
      setView(previous => clampPan({
        ...previous, x: previous.x - event.deltaX * unit / scale, y: previous.y - event.deltaY * unit / scale,
      }, rect));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  const anchor = popup?.anchor;
  useLayoutEffect(() => {
    if (!anchor || !bounds.width || !bounds.height) return;
    setView(previous => {
      const point = projectPoint(anchor, previous, bounds);
      if (point.x >= 0 && point.x <= bounds.width && point.y >= 0 && point.y <= bounds.height) return previous;
      return clampPan({
        zoom: previous.zoom, x: (center.x - anchor.x) * previous.zoom, y: (center.y - anchor.y) * previous.zoom,
      }, bounds);
    });
  }, [anchor, bounds]);

  function tapPoint(event: MouseEvent<SVGGElement>, fallback: MapPoint) {
    const rect = drawing.current?.getBoundingClientRect();
    if (!event.detail || !rect || !rect.width || !rect.height) return fallback;
    const scale = getMapScale(rect);
    return {
      x: center.x + ((event.clientX - rect.left - rect.width / 2) / scale - view.x) / view.zoom,
      y: center.y + ((event.clientY - rect.top - rect.height / 2) / scale - view.y) / view.zoom,
    };
  }

  function changeZoom(zoom: number) {
    const bounds = drawing.current?.getBoundingClientRect();
    if (!bounds) return;
    setView(previous => clampPan({ zoom, x: previous.x * zoom / previous.zoom, y: previous.y * zoom / previous.zoom }, bounds));
  }

  function startPan(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    drag.current = { id: event.pointerId, clientX: event.clientX, clientY: event.clientY, view, moved: false };
  }

  function movePan(event: PointerEvent<SVGSVGElement>) {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.clientX;
    const dy = event.clientY - pointer.clientY;
    if (!pointer.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      pointer.moved = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const scale = getMapScale(bounds);
    if (!scale) return;
    setView(clampPan({
      zoom: pointer.view.zoom,
      x: pointer.view.x + dx / scale,
      y: pointer.view.y + dy / scale,
    }, bounds));
  }

  function endPan(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }

  return (
    <div ref={stage} className="map-stage" onKeyDown={event => {
      if (event.key === "Escape") onDismissPopup();
    }}>
      <svg ref={drawing} className="map-drawing" data-dragging={dragging}
        viewBox={`-44 0 ${mapWidth} ${mapHeight}`} preserveAspectRatio="xMidYMid slice"
        aria-label="แผนที่มหาวิทยาลัยนเรศวร กดป้ายอาคารหรือช่วงถนนได้ ลากเพื่อเลื่อนแผนที่"
        onPointerDown={startPan} onPointerMove={movePan} onPointerUp={endPan} onPointerCancel={endPan}
        onLostPointerCapture={endPan} onPointerLeave={event => {
          if (!drag.current?.moved) endPan(event);
        }}
        onClick={event => {
          if (event.target instanceof Element && !event.target.closest("[data-map-feature]")) onDismissPopup();
        }}
        onClickCapture={event => {
          if (!suppressClick.current || !event.detail) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}>
        <g transform={`translate(${view.x + center.x} ${view.y + center.y}) scale(${view.zoom}) translate(${-center.x} ${-center.y})`}>
          <image href="/campus-map.svg" x="-44" width="518" height="426" />
          <text className="map-region-text" x="41" y="364">มหาวิทยาลัยนเรศวร</text>
          <text className="map-lake-text" x="250" y="341">สระน้ำ</text>
          <rect x="8" y="31" width="24" height="13" rx="3" fill="#f8efcf" stroke="#d6c996" />
          <text className="map-shield-text" x="20" y="40.4" textAnchor="middle">117</text>

          <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
            {showTraffic && roads.map(road => (
              <path key={road.id} d={road.path} stroke={trafficLevels[traffic[road.id]].color} strokeWidth={2.5} />
            ))}
            {roads.filter(road => alternate.has(road.id) && !segmentInRoute.has(road.id)).map(road => (
              <path key={road.id} d={road.path} stroke="#5e6b70" strokeWidth={3.1} strokeDasharray="3 4" />
            ))}
            {roads.filter(road => segmentInRoute.has(road.id)).map(road => (
              <path key={road.id} d={road.path} stroke="var(--route-accent)" strokeWidth={8} />
            ))}
            {roads.filter(road => segmentInRoute.has(road.id)).map(road => (
              <path key={road.id} d={road.path} stroke={showTraffic ? trafficLevels[traffic[road.id]].color : "#fff"} strokeWidth={4.2} />
            ))}
            {highlightedRoad && <>
              <path d={highlightedRoad.path} stroke="#fff" strokeWidth={11} />
              <path d={highlightedRoad.path} stroke="var(--route-accent)" strokeWidth={8.2} strokeDasharray="1 4" />
              <path d={highlightedRoad.path} stroke={showTraffic ? trafficLevels[traffic[highlightedRoad.id]].color : "var(--muted)"} strokeWidth={4.2} />
            </>}
          </g>

          {roads.map(road => (
            <g key={road.id} className="map-hit-road" data-map-feature role="button" tabIndex={0}
              aria-label={`${road.name} · ${trafficLevels[traffic[road.id]].label}`}
              aria-pressed={road.id === selectedRoad}
              onClick={event => {
                const [x, y] = campusNodes[road.from];
                onChooseRoad(road.id, tapPoint(event, { x, y }));
              }}
              onKeyDown={event => press(event, () => {
                const path = event.currentTarget.querySelector<SVGPathElement>(".road-hover-indicator");
                if (path) onChooseRoad(road.id, path.getPointAtLength(path.getTotalLength() / 2));
              })}>
              <title>{road.name}</title>
              <path className="road-hover-indicator" d={road.path} fill="none" pointerEvents="none" />
              <path d={road.path} fill="none" stroke="transparent" strokeWidth={13} pointerEvents="stroke" />
            </g>
          ))}

          {showLights && night && roads.map(road => {
            if (!("light" in road)) return null;
            const { x, y } = road.light;
            const out = "out" in road.light && road.light.out;
            return (
              <g key={road.id} data-map-feature role="button" tabIndex={0} className={out ? "map-light is-out" : "map-light"}
                aria-label={`${road.name} · ${out ? "ไฟขัดข้อง" : "ไฟใช้งานได้"}`}
                onClick={() => onChooseLight(road.id, { x, y })}
                onKeyDown={event => press(event, () => onChooseLight(road.id, { x, y }))}>
                <title>{out ? "ไฟขัดข้อง" : "ไฟใช้งานได้"}</title>
                <circle cx={x} cy={y} r="8" />
                <Icon name="lamp" x={x - 5.5} y={y - 5.5} size={11} />
              </g>
            );
          })}

          {showRisk && night && (
            <g className="map-risk" data-map-feature role="button" tabIndex={0} aria-label="ช่วงไฟขัดข้องบนทางลัด"
              onClick={() => onChooseRoad("lake-route", { x: 121.5, y: 342.5 })}
              onKeyDown={event => press(event, () => onChooseRoad("lake-route", { x: 121.5, y: 342.5 }))}>
              <path d="M206 340l-40 2" fill="none" stroke="currentColor" strokeWidth="1.15" />
              <rect x="77" y="332" width="89" height="21" rx="5" />
              <Icon name="flag" x={83} y={336.5} size={12} />
              <text x="98" y="346">ช่วงไฟขัดข้อง</text>
            </g>
          )}

          <g className="map-origin" pointerEvents="none">
            <circle cx={startX} cy={startY} r="10" fill="#fff" stroke="#92a9c2" />
            <circle cx={startX} cy={startY} r="5.7" fill="#3268a6" />
            <path d="M129 195l-11 6" stroke="#7a98b4" strokeWidth="1.2" />
            <rect x="41" y="192" width="77" height="22" rx="6" fill="#fff" stroke="#d2d9d0" />
            <text x="49" y="207">จุดเริ่มต้น</text>
          </g>

          {places.map(place => {
            const [x, y] = place.pin;
            const active = place.id === destination;
            const labelY = place.y + (place.y < y ? 22 : 0);
            const labelX = Math.max(place.x + 8, Math.min(x, place.x + place.width - 8));
            return (
              <g key={place.id} className={active ? "place is-active" : "place"} data-map-feature role="button" tabIndex={0}
                aria-label={place.name} aria-pressed={active}
                onClick={() => onChoosePlace(place.id, { x, y })}
                onKeyDown={event => press(event, () => onChoosePlace(place.id, { x, y }))}>
                <title>{place.name}</title>
                <path className="place-stem" d={`M${x} ${y}L${labelX} ${labelY}`} />
                <circle className="place-dot" cx={x} cy={y} r={active ? 4.4 : 3.4} />
                <rect className="place-box" x={place.x} y={place.y} width={place.width} height={22} rx="5.5" />
                <Icon name={place.icon} x={place.x + 6} y={place.y + 5} size={12} />
                <text x={place.x + 22} y={place.y + 14.4}>{place.label}</text>
              </g>
            );
          })}
        </g>
      </svg>

      <a className="map-caption" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
      <div className="map-compass" aria-label="ทิศเหนือ"><span>N</span><svg width="15" height="17" viewBox="0 0 15 17" aria-hidden="true"><path d="M7.5 1 14 16l-6.5-4L1 16Z" fill="currentColor" /></svg></div>
      <div className="zoom-controls" aria-label="ปรับการซูมแผนที่">
        <button type="button" onClick={() => setView(overview)} aria-label="กลับไปที่ภาพรวม" title="กลับไปที่ภาพรวม"><Icon name="locate" size={17} /></button>
        <button type="button" onClick={() => changeZoom(Math.min(maxZoom, view.zoom + .25))} disabled={view.zoom >= maxZoom} aria-label="ซูมเข้า" title="ซูมเข้า"><Icon name="plus" size={18} /></button>
        <button type="button" onClick={() => changeZoom(Math.max(1, view.zoom - .25))} disabled={view.zoom <= 1} aria-label="ซูมออก" title="ซูมออก"><Icon name="minus" size={18} /></button>
      </div>
      {popup && popupPoint && bounds.width > 16 && bounds.height > 16 &&
        popupPoint.x >= 0 && popupPoint.x <= bounds.width && popupPoint.y >= 0 && popupPoint.y <= bounds.height &&
        <MapPopup point={popupPoint} bounds={bounds} onClose={onDismissPopup}>{popup.content}</MapPopup>}
    </div>
  );
}
