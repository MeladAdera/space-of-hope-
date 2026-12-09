/**
 * Where each city is, for the city map on the home page.
 * Real longitude/latitude, rounded. Coastal cities are nudged a little inland so their dot sits on the land.
 * A city missing here still works: it shows as a chip under the map.
 */
export const CITY_PLACES: Record<string, { lon: number; lat: number }> = {
  qamishli: { lon: 41.23, lat: 37.05 },
  hasakah: { lon: 40.75, lat: 36.5 },
  aleppo: { lon: 37.16, lat: 36.2 },
  idlib: { lon: 36.63, lat: 35.93 },
  raqqa: { lon: 39.01, lat: 35.95 },
  latakia: { lon: 35.8, lat: 35.52 },
  "deir-ez-zor": { lon: 40.14, lat: 35.33 },
  hama: { lon: 36.75, lat: 35.13 },
  tartus: { lon: 35.9, lat: 34.89 },
  homs: { lon: 36.71, lat: 34.73 },
  damascus: { lon: 36.29, lat: 33.51 },
  quneitra: { lon: 35.86, lat: 33.13 },
  sweida: { lon: 36.57, lat: 32.71 },
  daraa: { lon: 36.1, lat: 32.62 },
};

/** These names sit to the right of their dot, where there is more room. The rest sit to the left. */
export const LABEL_ON_RIGHT = new Set(["homs", "hama", "aleppo", "damascus", "sweida", "raqqa"]);
