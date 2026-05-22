import { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSkyStore } from '../../providers/skyStore';
import {
  unixToJD, equatorialToHorizontal, altAzToVector,
  limitingMagnitude, extinctionAdjustedMag,
} from '../../lib/astronomy';
import { bvToColor, getCachedCatalog } from '../../lib/starCatalog';
import { type VisibleStar, visibleStarsRef, animTimeRef } from '../../lib/starState';

const STAR_SPHERE_RADIUS = 100;

let _glowTexture: THREE.Texture | null = null;
function getGlowTexture(): THREE.Texture {
  if (_glowTexture) return _glowTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.03, 'rgba(255,255,255,1)');
  g.addColorStop(0.15, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.12)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.02)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  _glowTexture = new THREE.CanvasTexture(canvas);
  return _glowTexture;
}

interface StarInternal {
  id: number; name: string | null;
  x: number; y: number; z: number;
  r: number; g: number; b: number;
  mag: number;
  seed: number; horizonFactor: number;
}

function computeStars(jd: number, lat: number, lng: number, limitMag: number): StarInternal[] {
  const catalog = getCachedCatalog();
  if (!catalog) return [];
  const result: StarInternal[] = [];
  for (const star of catalog) {
    const yrs = (jd - 2451545.0) / 365.25;
    const pmRaS = star.pmRa / 1000;
    const pmDecS = star.pmDec / 1000;
    const cosDec = Math.cos(star.dec * Math.PI / 180);
    const ra = star.ra + (pmRaS / 3600) * yrs / (cosDec || 1e-10);
    const dec = star.dec + (pmDecS / 3600) * yrs;
    const [alt, az] = equatorialToHorizontal(ra, dec, lat, lng, jd);
    const adjMag = extinctionAdjustedMag(star.mag, alt);
    if (adjMag > limitMag || alt < -5) continue;
    const [x, y, z] = altAzToVector(alt, az);
    const hex = bvToColor(star.ci, star.mag);
    const c = new THREE.Color(hex);
    result.push({
      id: star.id, name: star.name,
      x: x * STAR_SPHERE_RADIUS, y: y * STAR_SPHERE_RADIUS, z: z * STAR_SPHERE_RADIUS,
      r: c.r, g: c.g, b: c.b, mag: star.mag,
      seed: (star.id * 2654435761 >>> 0) / 4294967296,
      horizonFactor: Math.max(0, 1 - alt / 30),
    });
  }
  visibleStarsRef.current = result.map(s => ({
    id: s.id, name: s.name, x: s.x, y: s.y, z: s.z, r: s.r, g: s.g, b: s.b, mag: s.mag,
  }));
  return result;
}

function buildGeometry(stars: StarInternal[]): THREE.BufferGeometry {
  const n = stars.length;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const s = stars[i];
    const i3 = i * 3;
    pos[i3] = s.x; pos[i3 + 1] = s.y; pos[i3 + 2] = s.z;
    col[i3] = s.r; col[i3 + 1] = s.g; col[i3 + 2] = s.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

export function Stars() {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  const starsRef = useRef<StarInternal[]>([]);
  const twinkleState = useRef<Float32Array | null>(null);
  const lastTwinkle = useRef(0);
  const lastPosUpdate = useRef(0);
  const lastAnimTime = useRef(0);

  const { targetTime, latitude, longitude, lightPollution, isRealTime } = useSkyStore();
  const limitMag = limitingMagnitude(lightPollution);
  const texture = useMemo(() => getGlowTexture(), []);

  // Compute stars + geometry in one useMemo
  const geometry = useMemo(() => {
    const jd = isRealTime ? unixToJD(Date.now()) : unixToJD(targetTime);
    const stars = computeStars(jd, latitude, longitude, limitMag);
    starsRef.current = stars;
    twinkleState.current = new Float32Array(stars.length);
    return buildGeometry(stars);
  }, [isRealTime, targetTime, latitude, longitude, limitMag]);

  // Apply geometry BEFORE paint (useLayoutEffect fires synchronously after DOM commit)
  useLayoutEffect(() => {
    if (pointsRef.current) {
      pointsRef.current.geometry = geometry;
    }
  }, [geometry]);

  // Per-frame: twinkling + position updates
  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const stars = starsRef.current;
    if (stars.length === 0) return;

    // ── Twinkling (~10 Hz) ──
    lastTwinkle.current += delta;
    if (lastTwinkle.current > 0.1) {
      lastTwinkle.current = 0;
      try {
        const t = performance.now() * 0.001;
        const colAttr = pointsRef.current.geometry.getAttribute('color') as THREE.BufferAttribute;
        const colArr = colAttr.array as Float32Array;
        const state = twinkleState.current!;
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i]; const seed = s.seed;
          const f1 = Math.sin(seed * 137.5 + t * 3.7 + state[i]) * 0.5 + 0.5;
          const f2 = Math.sin(seed * 269.1 + t * 5.3) * 0.5 + 0.5;
          const f3 = Math.sin(seed * 413.7 + t * 7.9) * 0.5 + 0.5;
          let twinkle = 0.55 + 0.45 * (f1 * 0.5 + f2 * 0.3 + f3 * 0.2);
          const hf = s.horizonFactor;
          const ht = 0.25 + 0.75 * (Math.sin(seed * 91.3 + t * 11.0) * 0.5 + 0.5);
          twinkle = twinkle * (1 - hf * 0.45) + twinkle * ht * hf * 0.45;
          const i3 = i * 3;
          colArr[i3] = s.r * twinkle;
          colArr[i3 + 1] = s.g * twinkle;
          colArr[i3 + 2] = s.b * twinkle;
          state[i] += Math.sin(seed * 173.3 + t * 0.7) * 0.02;
        }
        colAttr.needsUpdate = true;
      } catch (_) { /* ignore */ }
    }

    // ── Position update ──
    let needUpdate = false;
    let updateTime = 0;
    if (isRealTime) {
      lastPosUpdate.current += delta;
      if (lastPosUpdate.current < 1.0) return;
      lastPosUpdate.current = 0;
      updateTime = Date.now();
      needUpdate = true;
    } else {
      updateTime = animTimeRef.current;
      if (updateTime === lastAnimTime.current) return;
      lastAnimTime.current = updateTime;
      needUpdate = true;
    }

    if (needUpdate) {
      try {
        const jd = unixToJD(updateTime);
        const fresh = computeStars(jd, latitude, longitude, limitMag);
        if (fresh.length === 0) return;
        pointsRef.current.geometry = buildGeometry(fresh);
        starsRef.current = fresh;
        twinkleState.current = new Float32Array(fresh.length);
      } catch (_) { /* ignore */ }
    }
  });

  if (starsRef.current.length === 0) return null;

  return (
    <points ref={pointsRef} frustumCulled={false} geometry={geometry}>
      <pointsMaterial
        ref={matRef}
        map={texture}
        size={4.5}
        vertexColors
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        transparent
        opacity={0.88}
        sizeAttenuation
      />
    </points>
  );
}
