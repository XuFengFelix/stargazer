export interface StarData {
  id: number;
  name: string | null;
  ra: number;
  dec: number;
  mag: number;
  pmRa: number;
  pmDec: number;
  ci: number;
}

/** Raw JSON format: [hip, ra, dec, mag, pmRa, pmDec, ci, name|null] */
type StarTuple = [number, number, number, number, number, number, number, string | null];

function fromTuple(t: StarTuple): StarData {
  return {
    id: t[0],
    ra: t[1],
    dec: t[2],
    mag: t[3],
    pmRa: t[4],
    pmDec: t[5],
    ci: t[6],
    name: t[7],
  };
}

let _catalogCache: StarData[] | null = null;

export async function loadStarCatalog(): Promise<StarData[]> {
  if (_catalogCache) return _catalogCache;
  const mod = await import('../data/stars.json');
  const raw = mod.default as StarTuple[];
  _catalogCache = raw.map(fromTuple);
  return _catalogCache;
}

export function getCachedCatalog(): StarData[] | null {
  return _catalogCache;
}

export function filterVisibleStars(
  stars: StarData[],
  limitMag: number,
  minAltDeg: number,
  altDegFn: (star: StarData) => number
): StarData[] {
  return stars.filter((s) => {
    if (s.mag > limitMag) return false;
    if (altDegFn(s) < minAltDeg) return false;
    return true;
  });
}

export function bvToColor(ci: number, mag: number): string {
  // Brightness: brightest stars are brightest, dimmest are dim
  const brightness = Math.max(0.15, Math.min(1, 1 - (mag + 1.5) / 9));

  let r: number, g: number, b: number;
  if (ci < -0.1) {
    r = 0.65; g = 0.78; b = 1.0;
  } else if (ci < 0.3) {
    r = 0.92; g = 0.92; b = 0.92;
  } else if (ci < 0.6) {
    r = 1.0; g = 0.92; b = 0.78;
  } else if (ci < 1.0) {
    r = 1.0; g = 0.82; b = 0.62;
  } else if (ci < 1.5) {
    r = 1.0; g = 0.68; b = 0.48;
  } else {
    r = 1.0; g = 0.52; b = 0.38;
  }

  r *= brightness;
  g *= brightness;
  b *= brightness;

  const toHex = (v: number) =>
    Math.round(Math.min(1, v) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
