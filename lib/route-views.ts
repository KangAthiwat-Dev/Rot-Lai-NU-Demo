import { isRushTime, type Route } from "./campus";

export const routeViewWindowMs = 5 * 60_000;

export type RouteVisits = Record<string, number>;

export function recordRouteVisit(visits: RouteVisits, routeId: string, now: number): RouteVisits {
  if (visits[routeId] > now) return visits;
  return { ...visits, [routeId]: now + routeViewWindowMs };
}

export function expireRouteVisits(visits: RouteVisits, now: number): RouteVisits {
  return Object.fromEntries(Object.entries(visits).filter(([, expiresAt]) => expiresAt > now));
}

export function getMockRouteViews(route: Route, time: string, visits: RouteVisits) {
  const hour = Number(time.split(":")[0]);
  const rush = isRushTime(time);
  const routeSeed = [...route.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const main = route.segmentIds.includes("central-east");
  const lake = route.segmentIds.includes("lake-route");
  const baseline = main ? 12 : lake ? 7 : 3 + (routeSeed % 8);
  const scenarioBonus = rush ? (main ? 23 : lake ? 17 : 8) : hour >= 10 && hour < 16 ? 4 : 0;

  return baseline + scenarioBonus + (route.id in visits ? 1 : 0);
}
