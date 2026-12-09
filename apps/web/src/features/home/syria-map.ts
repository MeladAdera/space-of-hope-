/**
 * The dot map of Syria: pure geometry, computed once when the module loads.
 * The country is drawn as a grid of small dots; cities are placed by their real longitude/latitude.
 * See docs/home.md, "The city map".
 */
import { CITY_PLACES } from "@/features/cities/places";
import { GOLAN, SYRIA } from "@/features/cities/syria-outline";

/** The part of the world the map shows. */
const VIEW = { lonMin: 35.55, lonMax: 42.5, latMin: 32.25, latMax: 37.4 };
/** East-west distances shrink away from the equator: scale longitude by cos(latitude) at the middle of Syria. */
const LON_SCALE = Math.cos((34.8 * Math.PI) / 180);

/** Map width in SVG units. The height follows from the shape. */
export const MAP_W = 600;
const SCALE = MAP_W / ((VIEW.lonMax - VIEW.lonMin) * LON_SCALE);
export const MAP_H = Math.round((VIEW.latMax - VIEW.latMin) * SCALE);

/** Distance between dots, and the dot radius (SVG units). */
export const DOT_STEP = 8.5;
export const DOT_R = 2.4;

export interface Point {
  x: number;
  y: number;
}

export function project(lon: number, lat: number): Point {
  return { x: (lon - VIEW.lonMin) * LON_SCALE * SCALE, y: (VIEW.latMax - lat) * SCALE };
}

const RINGS = [SYRIA, GOLAN].map((ring) => ring.map(([lon, lat]) => project(lon, lat)));

/** Is the point inside the ring? (Ray casting.) */
function inside({ x, y }: Point, ring: Point[]) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}

/** Every dot of the country. Rows are shifted by half a step, like a honeycomb. */
export const DOTS: Point[] = [];
for (let row = 0, y = 0; y < MAP_H; row++, y += DOT_STEP) {
  for (let x = row % 2 ? DOT_STEP / 2 : 0; x < MAP_W; x += DOT_STEP) {
    const p = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    if (RINGS.some((ring) => inside(p, ring))) DOTS.push(p);
  }
}

/** Each city's place on the map, by slug. */
export const CITY_POINTS: Record<string, Point> = Object.fromEntries(
  Object.entries(CITY_PLACES).map(([slug, { lon, lat }]) => [slug, project(lon, lat)]),
);

/** When a city is picked, the dots this close to it (SVG units) turn green, like a wave. */
export const WAVE_RADIUS = 90;
/** The wave's speed: delay (ms) per SVG unit of distance. */
export const WAVE_MS_PER_UNIT = 6;

/** A tap this close to a city (in map units, about 40px on a phone) picks it. */
export const TAP_RADIUS = 70;

/**
 * The city nearest to a point on the map, or null when none is within TAP_RADIUS.
 * Phones pick cities this way: they sit too close together for a button each.
 */
export function nearestCity(point: Point, slugs: readonly string[]): string | null {
  let best: string | null = null;
  let bestDistance = TAP_RADIUS;
  for (const slug of slugs) {
    const city = CITY_POINTS[slug];
    if (!city) continue;
    const distance = Math.hypot(point.x - city.x, point.y - city.y);
    if (distance < bestDistance) {
      best = slug;
      bestDistance = distance;
    }
  }
  return best;
}
