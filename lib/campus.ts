import { roads, type CampusNode, type Road, type RoadId, type Destination } from "./campus-geometry";

export { campusNodes, places, roads } from "./campus-geometry";
export type { Destination, RoadId } from "./campus-geometry";

const roadsById = new Map<RoadId, Road>(roads.map(road => [road.id, road]));
export type TrafficLevel = "clear" | "slow" | "jam";
export type TrafficOverrides = Partial<Record<RoadId, TrafficLevel>>;
export type Traffic = Record<RoadId, TrafficLevel>;

export const trafficLevels = {
  clear: { label: "คล่องตัว", color: "#348455", delay: 0, rank: 0 },
  slow: { label: "ชะลอตัว", color: "#d6a023", delay: .7, rank: 1 },
  jam: { label: "ติดขัด", color: "#ce4b42", delay: 1.8, rank: 2 },
} as const;

export const scenarios = [
  { id: "regular", label: "ปกติ", time: "13:00" },
  { id: "rush", label: "เร่งด่วน", time: "17:15" },
  { id: "night", label: "กลางคืน", time: "19:30" },
] as const;

const regularTraffic: TrafficOverrides = { "dorm-access": "slow", "library-access": "slow" };
const rushTraffic: TrafficOverrides = {
  "science-main": "slow",
  "engineering-main": "slow",
  "engineering-main-2": "jam",
  "central-east": "jam",
  "dorm-access": "slow",
  "hospital-access": "jam",
  "campus-link": "slow",
};
const nightTraffic: TrafficOverrides = { "hospital-access": "jam", "library-access": "slow", "ptj-access": "slow" };

function timeInMinutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function isNightTime(time: string) {
  const minute = timeInMinutes(time);
  return minute >= 19 * 60 || minute < 6 * 60;
}

export function isRushTime(time: string) {
  const minute = timeInMinutes(time);
  return (minute >= 7 * 60 && minute < 9 * 60) || (minute >= 16 * 60 && minute < 19 * 60);
}

export function getTraffic(time: string, overrides: TrafficOverrides): Traffic {
  const profile = isRushTime(time) ? rushTraffic : isNightTime(time) ? nightTraffic : regularTraffic;
  return Object.fromEntries(roads.map(({ id }) => [id, overrides[id] ?? profile[id] ?? "clear"])) as Traffic;
}

const riskLabels = ["ความเสี่ยงต่ำ", "ควรระวัง", "ความเสี่ยงสูง"] as const;

export type Route = {
  id: string;
  segmentIds: RoadId[];
  title: string;
  minutes: number;
  meters: number;
  risk: 0 | 1 | 2;
  riskLabel: (typeof riskLabels)[number];
  reason: string;
  score: number;
};

function describeRoute(segments: RoadId[]) {
  if (segments.includes("lake-route")) return "เส้นทางเลียบสระน้ำ";
  if (segments.includes("central-east")) return "สายหลักผ่านคณะวิศวฯ";
  if (segments.includes("campus-west-2")) return "ผ่านถนนฝั่งโรงพยาบาล";
  if (segments.includes("campus-west-3")) return "ผ่านถนนรอบอาคาร";
  if (segments.includes("campus-link-3")) return "ผ่านถนนสายกลาง";
  if (segments.includes("campus-link-4")) return "ผ่านถนนเชื่อมอาคารเรียน";
  return "เส้นทางภายในมหาวิทยาลัย";
}

function scoreRoute(segments: RoadId[], traffic: Traffic, night: boolean): Route {
  let minutes = 0;
  let meters = 0;
  let risk: Route["risk"] = 0;
  let darkSegments = 0;
  for (const id of segments) {
    const road = roadsById.get(id)!;
    const level = trafficLevels[traffic[id]];
    minutes += road.minutes + level.delay;
    meters += road.meters;
    if (night && road.light?.out) darkSegments++;
    risk = Math.max(risk, level.rank) as Route["risk"];
  }

  const trafficRisk = risk;
  if (darkSegments && risk === 0) risk = 1;

  return {
    id: segments.join("/"),
    segmentIds: segments,
    title: describeRoute(segments),
    minutes: Math.max(1, Math.round(minutes)),
    meters,
    risk,
    riskLabel: riskLabels[risk],
    reason: trafficRisk === 2 ? "มีช่วงรถติดขัด" : darkSegments ? "มีไฟขัดข้อง" : trafficRisk === 1 ? "มีช่วงรถชะลอ" : "ถนนคล่องตัว",
    score: minutes + darkSegments * 2 + (risk === 2 ? 1 : 0),
  };
}

export function findRoutes(destination: Destination, traffic: Traffic, night: boolean): Route[] {
  const candidates: Route[] = [];
  function visit(node: CampusNode, visited: ReadonlySet<CampusNode>, segments: RoadId[]) {
    if (node === destination) {
      candidates.push(scoreRoute(segments, traffic, night));
      return;
    }

    for (const road of roads) {
      const next = road.from === node ? road.to : road.to === node ? road.from : null;
      if (next && !visited.has(next)) {
        visit(next, new Set([...visited, next]), [...segments, road.id]);
      }
    }
  }

  visit("start", new Set(["start"]), []);
  return candidates.sort((a, b) => a.score - b.score || a.meters - b.meters).slice(0, 2);
}

export function formatDistance(meters: number) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} กม.` : `${meters} ม.`;
}
