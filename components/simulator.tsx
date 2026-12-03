"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  campusNodes, findRoutes, formatDistance, getTraffic, isNightTime, places, roads, scenarios, trafficLevels,
  type Destination, type RoadId, type TrafficLevel, type TrafficOverrides,
} from "@/lib/campus";
import { expireRouteVisits, getMockRouteViews, recordRouteVisit, type RouteVisits } from "@/lib/route-views";
import { CampusMap, type MapPoint } from "./campus-map";
import { Icon } from "./icon";
import { ReportDialog, type ReportRequest } from "./report-dialog";

const defaultScenario = scenarios[2];
const defaultRoad: RoadId = "central-east";
const trafficOptions = Object.keys(trafficLevels) as TrafficLevel[];

export function Simulator() {
  const [destination, setDestination] = useState<Destination>();
  const [detailKind, setDetailKind] = useState<"place" | "road" | "light">();
  const [reportRequest, setReportRequest] = useState<ReportRequest>();
  const [popupAnchor, setPopupAnchor] = useState<MapPoint>();
  const [showEmergency, setShowEmergency] = useState(false);
  const [time, setTime] = useState<string>(defaultScenario.time);
  const [overrides, setOverrides] = useState<TrafficOverrides>({});
  const [selectedRoad, setSelectedRoad] = useState<RoadId>(defaultRoad);
  const [manualRoute, setManualRoute] = useState<string>();
  const [routeVisits, setRouteVisits] = useState<RouteVisits>({});
  const [showTraffic, setShowTraffic] = useState(true);
  const [showLights, setShowLights] = useState(true);
  const [showRisk, setShowRisk] = useState(true);
  const night = isNightTime(time);
  const traffic = useMemo(() => getTraffic(time, overrides), [time, overrides]);
  const routes = useMemo(() => destination ? findRoutes(destination, traffic, night) : [], [destination, traffic, night]);
  const selectedRoute = routes.find(route => route.id === manualRoute) ?? routes[0];
  const place = places.find(place => place.id === destination);
  const road = roads.find(road => road.id === selectedRoad)!;
  const hasOverrides = Object.keys(overrides).length > 0;
  const selectedOverride = overrides[selectedRoad] !== undefined;
  const detailRoad = detailKind === "road" || detailKind === "light" ? road : undefined;
  const detailPlace = detailKind === "place" ? place : undefined;
  const detailName = detailRoad?.name ?? detailPlace?.name;
  const detailRoute = detailRoad && !selectedRoute?.segmentIds.includes(detailRoad.id)
    ? routes.find(route => route.segmentIds.includes(detailRoad.id))
    : selectedRoute;
  const detailRouteViews = detailRoute ? getMockRouteViews(detailRoute, time, routeVisits) : 0;

  useEffect(() => {
    const nextExpiry = Math.min(...Object.values(routeVisits));
    if (!Number.isFinite(nextExpiry)) return;
    const timeout = window.setTimeout(() => {
      setRouteVisits(previous => expireRouteVisits(previous, Date.now()));
    }, Math.max(0, nextExpiry - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [routeVisits]);

  function openRoute(routeId: string) {
    const now = Date.now();
    setManualRoute(routeId);
    setRouteVisits(previous => recordRouteVisit(previous, routeId, now));
  }

  function chooseDestination(id: Destination, anchor?: MapPoint) {
    const destinationPlace = places.find(place => place.id === id);
    if (!destinationPlace) return;
    const [x, y] = destinationPlace.pin;
    setDestination(id);
    setDetailKind("place");
    setPopupAnchor(anchor ?? { x, y });
    setManualRoute(undefined);
  }

  function chooseRoad(id: RoadId, anchor?: MapPoint, kind: "road" | "light" = "road") {
    const selected = roads.find(road => road.id === id);
    if (!selected) return;
    const [x, y] = campusNodes[selected.from];
    setSelectedRoad(id);
    setDetailKind(kind);
    setPopupAnchor(anchor ?? { x, y });
  }

  function reportRouteIncident() {
    if (!selectedRoute || !place) return;
    const routeRoads = selectedRoute.segmentIds.flatMap(id => {
      const segment = roads.find(item => item.id === id);
      return segment ? [segment] : [];
    });
    setReportRequest({
      source: "route",
      routeName: `${selectedRoute.title} · ${place.name}`,
      roads: routeRoads,
      selectedRoad: detailRoad && selectedRoute.segmentIds.includes(detailRoad.id) ? detailRoad.id : undefined,
    });
  }

  function changeTime(value: string) {
    if (!value) return;
    setTime(value);
    setManualRoute(undefined);
  }

  function selectScenario(value: string) {
    changeTime(value);
    setOverrides({});
  }

  function setTraffic(level: TrafficLevel) {
    setOverrides(previous => ({ ...previous, [selectedRoad]: level }));
    setShowTraffic(true);
    setManualRoute(undefined);
  }

  function resetRoad() {
    setOverrides(previous => {
      const next = { ...previous };
      delete next[selectedRoad];
      return next;
    });
    setManualRoute(undefined);
  }

  const popup = popupAnchor && detailName ? {
    anchor: popupAnchor,
    content: <>
      <div className="card-heading">
        <span className="heading-icon"><Icon name={detailPlace?.icon ?? (detailKind === "light" ? "lamp" : "road")} size={16} /></span>
        <h2 id="selection-title">{detailName}</h2>
      </div>
      {detailRoad && <ul className="selection-facts">
        <li><span className="traffic-dot" style={{ backgroundColor: trafficLevels[traffic[detailRoad.id]].color }} /> {trafficLevels[traffic[detailRoad.id]].label}</li>
        <li>{formatDistance(detailRoad.meters)}</li>
        {night && "light" in detailRoad && <li><Icon name="lamp" size={15} />{"out" in detailRoad.light && detailRoad.light.out ? "ไฟขัดข้อง" : "ไฟใช้งานได้"}</li>}
      </ul>}
      {detailRoute && <div className="selection-route">
        <p>{detailRoute.title} · {detailRoute.minutes} นาที · {formatDistance(detailRoute.meters)}</p>
        <button type="button" className="selection-views" onClick={() => openRoute(detailRoute.id)} aria-label={`เปิดดู ${detailRoute.title} ยอดผู้ดู ${detailRouteViews} คนใน 5 นาที`}>
          <Icon name="eye" size={16} /><strong>{detailRouteViews} คน</strong><span>/ 5 นาที</span>
        </button>
      </div>}
      {detailKind === "light" && detailRoad && (
        <button type="button" className="report-button lamp-report"
          onClick={() => setReportRequest({ source: "light", road: detailRoad })}>
          <Icon name="flag" size={15} /> แจ้งไฟเสีย
        </button>
      )}
    </>,
  } : undefined;

  return (
    <>
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <Image src="/elephant.svg" width={40} height={40} alt="" priority />
            <div><strong>Rot Lai NU</strong><span>มหาวิทยาลัยนเรศวร</span></div>
          </div>
          <span className="demo-tag">ข้อมูลจำลอง</span>
          <button type="button" className="emergency-button" aria-expanded={showEmergency} aria-controls="emergency-contact"
            onClick={() => setShowEmergency(!showEmergency)}><Icon name="phone" size={16} /> ติดต่อฉุกเฉิน</button>
        </div>
      </header>

      <main className="workspace">
        <h1 className="sr-only">แผนที่การเดินทางใน มน.</h1>

        <section id="emergency-contact" className="panel emergency-panel" aria-labelledby="emergency-title" hidden={!showEmergency}>
          <div>
            <h2 id="emergency-title">ศูนย์รับแจ้งเหตุฉุกเฉินนิสิต มน.</h2>
            {detailName && <p>จุดที่เลือกบนแผนที่ · {detailName}</p>}
          </div>
          <a className="emergency-call" href="tel:0869369977"><Icon name="phone" size={16} /> โทร 086-936-9977</a>
        </section>

        <div className="workspace-grid">
          <section className="map-card panel" aria-label="แผนที่">
            <div className="map-toolbar">
              <label className="select-shell destination-select">
                <Icon name="search" size={18} />
                <span className="sr-only">เลือกปลายทาง</span>
                <select value={destination ?? ""} onChange={event => chooseDestination(event.target.value as Destination)}>
                  <option value="" disabled>เลือกปลายทาง</option>
                  {places.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <Icon name="down" size={15} />
              </label>
              <div className="map-layer-row">
                <div className="map-layers" role="group" aria-label="ชั้นข้อมูลบนแผนที่">
                  <button type="button" className="layer-button" aria-pressed={showTraffic} onClick={() => setShowTraffic(!showTraffic)}><Icon name="road" size={15} /> จราจร</button>
                  <button type="button" className="layer-button" aria-pressed={showLights && night} disabled={!night} title={night ? "แสดงเสาไฟบนแผนที่" : "แสดงเสาไฟในช่วงกลางคืน"} onClick={() => setShowLights(!showLights)}><Icon name="lamp" size={15} /> เสาไฟ</button>
                  <button type="button" className="layer-button" aria-pressed={showRisk && night} disabled={!night} title={night ? "แสดงจุดเสี่ยงบนแผนที่" : "แสดงจุดเสี่ยงจากไฟเสียในช่วงกลางคืน"} onClick={() => setShowRisk(!showRisk)}><Icon name="flag" size={15} /> จุดเสี่ยง</button>
                </div>
                <div className="time-status">
                  <Icon name={night ? "moon" : "sun"} size={15} />
                  <time dateTime={time} aria-label={`${night ? "กลางคืน" : "กลางวัน"} เวลา ${time} น.`}>{time} น.</time>
                </div>
              </div>
            </div>
            <CampusMap
              destination={destination} traffic={traffic} selectedRoad={detailRoad?.id} routes={routes} selectedRoute={selectedRoute}
              night={night} showTraffic={showTraffic} showLights={showLights} showRisk={showRisk}
              popup={popup} onChoosePlace={chooseDestination} onChooseRoad={chooseRoad}
              onChooseLight={(id, anchor) => chooseRoad(id, anchor, "light")}
              onDismissPopup={() => setPopupAnchor(undefined)}
            />
            <div className="map-legend" aria-label="คำอธิบายสัญลักษณ์บนแผนที่">
              <div className="traffic-legend">
                {trafficOptions.map(level => <span key={level}><i style={{ backgroundColor: trafficLevels[level].color }} />{trafficLevels[level].label}</span>)}
              </div>
              {selectedRoute && <div className="route-legend">
                <span><i className="legend-route" /> เส้นที่เลือก</span>
                <span><i className="legend-alternate" /> เส้นทางอื่น</span>
              </div>}
            </div>
          </section>

          <div className="sidebar">
            {place && <section className="panel sidebar-card routes-card" aria-labelledby="routes-title">
              <div className="card-heading">
                <span className="heading-icon"><Icon name="route" size={18} /></span>
                <h2 id="routes-title">เปรียบเทียบเส้นทาง</h2>
                <button type="button" className="report-button route-report" onClick={reportRouteIncident}>
                  <Icon name="flag" size={15} /> แจ้งเหตุ
                </button>
              </div>
              <div className="route-destination-row">
                <p className="route-destination">{place.name}</p>
                <span className="route-count">{routes.length} เส้นทาง</span>
              </div>
              <p className="route-view-hint">ยอดผู้ดูย้อนหลัง 5 นาที · กดเส้นทางเพื่อเปิดดู</p>
              <div className="route-options" aria-live="polite">
                {routes.map((route, index) => (
                  <button type="button" key={route.id} aria-pressed={route.id === selectedRoute.id}
                    className="route-option" onClick={() => openRoute(route.id)}>
                    <div className="route-option-top">
                      <strong>{route.title}</strong>
                      <span className="route-time">{route.minutes} นาที</span>
                    </div>
                    <div className="route-option-bottom">
                      <span className={`risk-label risk-${route.risk}`}><Icon name={route.risk === 0 ? "check" : "flag"} size={13} />{route.riskLabel} · {route.reason}</span>
                      <span className="distance">{formatDistance(route.meters)}</span>
                    </div>
                    <div className="route-view-row">
                      <span className="route-view-count"><Icon name="eye" size={15} /><strong>{getMockRouteViews(route, time, routeVisits)} คน</strong><span>ใน 5 นาที</span></span>
                      {index === 0 && <span className="recommended-label">แนะนำ</span>}
                      <Icon name="chevron" size={13} />
                    </div>
                  </button>
                ))}
              </div>
            </section>}

            <section className="panel sidebar-card settings-card" aria-labelledby="settings-title">
              <div className="card-heading">
                <span className="heading-icon"><Icon name="sliders" size={18} /></span>
                <h2 id="settings-title">ตั้งค่าการจำลอง</h2>
              </div>
              <div className="settings-block">
                <div className="setting-row">
                  <label htmlFor="sim-time">เวลาเดินทาง</label>
                  <div className="time-input"><Icon name="clock" size={16} /><input id="sim-time" type="time" value={time} onChange={event => changeTime(event.target.value)} /></div>
                </div>
                <div className="segmented scenario-buttons" aria-label="ฉากตัวอย่าง">
                  {scenarios.map(scene => (
                    <button type="button" key={scene.id} aria-pressed={scene.time === time && !hasOverrides}
                      onClick={() => selectScenario(scene.time)}>{scene.label}</button>
                  ))}
                </div>
              </div>

              <div className="settings-block traffic-settings">
                <div className="setting-row"><label htmlFor="road-select">ปรับสภาพถนน</label>{selectedOverride && <button type="button" className="text-button" onClick={resetRoad}>คืนค่าช่วงนี้</button>}</div>
                <div className="select-shell road-select">
                  <Icon name="road" size={17} />
                  <select id="road-select" value={selectedRoad} onChange={event => chooseRoad(event.target.value as RoadId)}>
                    {roads.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                  <Icon name="down" size={15} />
                </div>
                <div className="segmented traffic-buttons" aria-label="ระดับจราจรของช่วงถนน">
                  {trafficOptions.map(level => (
                    <button type="button" key={level} data-level={level} aria-pressed={traffic[selectedRoad] === level}
                      onClick={() => setTraffic(level)}>
                      <i style={{ backgroundColor: trafficLevels[level].color }} />{trafficLevels[level].label}
                    </button>
                  ))}
                </div>
                <p className="settings-note">
                  {night && "light" in road ? ("out" in road.light && road.light.out ? "ช่วงนี้มีเสาไฟขัดข้องในฉากกลางคืน" : "เสาไฟช่วงนี้ใช้งานได้") : "กดช่วงถนนบนแผนที่เพื่อเลือกปรับได้"}
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
      {reportRequest && <ReportDialog request={reportRequest} onClose={() => setReportRequest(undefined)} />}
    </>
  );
}
