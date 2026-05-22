const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const J2000 = 2451545.0;

/** Julian Date from Unix timestamp (ms) */
export function unixToJD(ts: number): number {
  return ts / 86400000 + 2440587.5;
}

/** Greenwich Mean Sidereal Time in degrees for a given JD */
export function gmstDeg(jd: number): number {
  const T = (jd - J2000) / 36525;
  let gmst =
    280.46061837 +
    360.98564736629 * (jd - J2000) +
    T * T * (0.000387933 - T / 38710000);
  return ((gmst % 360) + 360) % 360;
}

/** Precession from J2000.0 to target JD. Returns [newRA_deg, newDec_deg] */
export function precess(
  raDeg: number,
  decDeg: number,
  jd: number
): [number, number] {
  const T = (jd - J2000) / 36525;
  const T2 = T * T;
  const T3 = T2 * T;

  const zeta =
    (2306.2181 * T + 0.30188 * T2 + 0.017998 * T3) / 3600;
  const z =
    (2306.2181 * T + 1.09468 * T2 + 0.018203 * T3) / 3600;
  const theta =
    (2004.3109 * T - 0.42665 * T2 - 0.041833 * T3) / 3600;

  const ra = raDeg * DEG;
  const dec = decDeg * DEG;
  const zRad = z * DEG;
  const zetaRad = zeta * DEG;
  const thetaRad = theta * DEG;

  const sinDec = Math.sin(dec);
  const cosDec = Math.cos(dec);
  const raZeta = ra + zetaRad;

  const A = cosDec * Math.sin(raZeta);
  const B = Math.cos(thetaRad) * cosDec * Math.cos(raZeta) - Math.sin(thetaRad) * sinDec;
  const C = Math.sin(thetaRad) * cosDec * Math.cos(raZeta) + Math.cos(thetaRad) * sinDec;

  return [((Math.atan2(A, B) + zRad) * RAD + 360) % 360, Math.asin(C) * RAD];
}

/** RA/Dec + observer lat/lng + JD → Alt/Az in degrees */
export function equatorialToHorizontal(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lngDeg: number,
  jd: number
): [number, number] {
  const lst = ((gmstDeg(jd) + lngDeg) % 360 + 360) % 360;
  const ha = ((lst - raDeg) % 360 + 360) % 360;

  const haRad = ha * DEG;
  const decRad = decDeg * DEG;
  const latRad = latDeg * DEG;

  const sinAlt =
    Math.sin(decRad) * Math.sin(latRad) +
    Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
  const alt = Math.asin(sinAlt);

  const az =
    Math.atan2(
      -Math.cos(decRad) * Math.sin(haRad),
      Math.sin(decRad) * Math.cos(latRad) -
        Math.cos(decRad) * Math.cos(haRad) * Math.sin(latRad)
    ) +
    Math.PI;

  return [alt * RAD, ((az * RAD) % 360 + 360) % 360];
}

/** Alt/Az → unit vector (Y-up) for Three.js rendering */
export function altAzToVector(
  altDeg: number,
  azDeg: number
): [number, number, number] {
  const alt = altDeg * DEG;
  const az = azDeg * DEG;
  return [
    Math.cos(alt) * Math.sin(az),
    Math.sin(alt),
    -Math.cos(alt) * Math.cos(az),
  ];
}

/** Apparent magnitude adjusted for altitude (atmospheric extinction).
 *  Uses a gentler extinction model so stars at the horizon remain visible.
 *  Below -5° (well below horizon) they're hidden entirely. */
export function extinctionAdjustedMag(mag: number, altDeg: number): number {
  if (altDeg < -5) return 99;
  // Linear extinction from 0.05 mag at zenith to 2.5 mag at horizon
  const airmass = altDeg > 0
    ? 1 / Math.sin((altDeg + 1) * DEG)
    : 1 / Math.sin((1) * DEG); // cap airmass for slightly-below-horizon
  return mag + 0.06 * airmass;
}

/** Limit magnitude based on light pollution (Bortle scale 0-9) */
export function limitingMagnitude(bortle: number): number {
  const limits = [7.5, 7.0, 6.5, 6.0, 5.5, 5.0, 4.5, 4.0, 3.5, 3.0];
  return limits[Math.round(bortle)] ?? 5.0;
}
