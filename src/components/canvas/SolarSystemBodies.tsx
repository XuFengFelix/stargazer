import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSkyStore } from '../../providers/skyStore';
import { Equator, Observer, Body, Illumination } from 'astronomy-engine';
import {
  unixToJD,
  equatorialToHorizontal,
  altAzToVector,
} from '../../lib/astronomy';
import { bodyPositionsRef } from '../../lib/starState';

const STAR_SPHERE_RADIUS = 100;

interface BodyDef {
  body: Body;
  label: string;
  color: string;
  scale: number;
}

const BODIES: BodyDef[] = [
  { body: Body.Sun, label: 'Sun', color: '#fffde0', scale: 10 },
  { body: Body.Moon, label: 'Moon', color: '#e8e8d8', scale: 7 },
  { body: Body.Venus, label: 'Venus', color: '#fff8e7', scale: 3.5 },
  { body: Body.Jupiter, label: 'Jupiter', color: '#ffe8c8', scale: 3 },
  { body: Body.Mars, label: 'Mars', color: '#ff6644', scale: 2.5 },
  { body: Body.Mercury, label: 'Mercury', color: '#d4c8b8', scale: 2 },
  { body: Body.Saturn, label: 'Saturn', color: '#f0e0a0', scale: 2.5 },
];

interface BodyPosition {
  x: number; y: number; z: number;
  color: string;
  scale: number;
  alt: number;
  label: string;
}

// ── Glow texture cache (for Sun & planets) ──
const texCache = new Map<string, THREE.Texture>();
function makeGlowTex(color: string): THREE.Texture {
  const c = texCache.get(color);
  if (c) return c;
  const size = 128, half = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const col = new THREE.Color(color);
  const r = Math.floor(col.r * 255), g = Math.floor(col.g * 255), b = Math.floor(col.b * 255);
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
  grad.addColorStop(0.05, `rgba(${r},${g},${b},1)`);
  grad.addColorStop(0.2, `rgba(${r},${g},${b},0.6)`);
  grad.addColorStop(0.5, `rgba(${r},${g},${b},0.1)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas); tex.needsUpdate = true;
  texCache.set(color, tex);
  return tex;
}

// ── Moon phase texture ──
function makeMoonTex(phaseFraction: number, phaseAngleDeg: number): THREE.Texture {
  // Key: quantized phase fraction (2 decimal places) for caching
  const key = `moon_${phaseFraction.toFixed(2)}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const size = 128, R = size / 2 - 2, cx = size / 2, cy = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Phase terminator geometry
  const cosA = Math.cos(phaseAngleDeg * Math.PI / 180);
  const darkOffset = cosA * R * 2.2;

  // 1. Draw dark background (shadowed Earthshine) — full disc with soft edge
  ctx.fillStyle = '#1a1a28';
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

  // 2. Draw illuminated portion
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(0, 0, size, size);

  // Cut away dark portion
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx + darkOffset, cy, R * 1.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Terminator soft gradient
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  const termX = cx + cosA * R;
  const g = ctx.createLinearGradient(termX - 12, 0, termX + 12, 0);
  if (cosA >= 0) {
    g.addColorStop(0, 'rgba(0,0,0,0.2)'); g.addColorStop(0.5, 'rgba(0,0,0,0.03)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  } else {
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.03)'); g.addColorStop(1, 'rgba(0,0,0,0.2)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(termX - 12, 0, 24, size);
  ctx.restore();

  // 4. Apply radial alpha mask for soft edge — same falloff as the Sun's glow
  // This makes the Moon appear the same size as the Sun
  const alphaGrad = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R);
  alphaGrad.addColorStop(0, 'rgba(255,255,255,1)');
  alphaGrad.addColorStop(0.85, 'rgba(255,255,255,0.9)');
  alphaGrad.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = alphaGrad;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

// ── Position computation ──
function computeBodyPositions(jd: number, lat: number, lng: number): BodyPosition[] {
  const observer = new Observer(lat, lng, 0);
  const date = new Date((jd - 2440587.5) * 86400000);
  const results: BodyPosition[] = [];
  for (const def of BODIES) {
    try {
      const eq = Equator(def.body, date, observer, true, true);
      const [alt, az] = equatorialToHorizontal(eq.ra * 15, eq.dec, lat, lng, jd);
      if (alt < -5) continue;
      const [x, y, z] = altAzToVector(alt, az);
      results.push({
        x: x * STAR_SPHERE_RADIUS, y: y * STAR_SPHERE_RADIUS, z: z * STAR_SPHERE_RADIUS,
        color: def.color, scale: def.scale, alt, label: def.label,
      });
    } catch { /* skip */ }
  }
  return results;
}

export function SolarSystemBodies() {
  const spriteRefs = useRef<Map<string, THREE.Sprite>>(new Map());
  const materialsRef = useRef<Map<string, THREE.SpriteMaterial>>(new Map());
  const moonMatRef = useRef<THREE.SpriteMaterial | null>(null);
  const lastUpdate = useRef(0);
  const lastPhaseCheck = useRef(0);
  const { targetTime, latitude, longitude, isRealTime } = useSkyStore();

  const positions = useMemo(() => {
    const jd = isRealTime ? unixToJD(Date.now()) : unixToJD(targetTime);
    const result = computeBodyPositions(jd, latitude, longitude);
    bodyPositionsRef.current = result.map(p => ({
      name: p.label, x: p.x, y: p.y, z: p.z, color: p.color, scale: p.scale,
    }));
    return result;
  }, [isRealTime, targetTime, latitude, longitude]);

  // Real-time: update positions + moon phase
  useFrame((_, delta) => {
    if (!isRealTime) return;
    lastUpdate.current += delta;
    if (lastUpdate.current < 5.0) return;
    lastUpdate.current = 0;

    const jd = unixToJD(Date.now());
    const date = new Date((jd - 2440587.5) * 86400000);
    const fresh = computeBodyPositions(jd, latitude, longitude);
    bodyPositionsRef.current = fresh.map(p => ({
      name: p.label, x: p.x, y: p.y, z: p.z, color: p.color, scale: p.scale,
    }));

    for (const [, sprite] of spriteRefs.current) sprite.visible = false;
    for (const pos of fresh) {
      const sprite = spriteRefs.current.get(pos.label);
      if (sprite) { sprite.position.set(pos.x, pos.y, pos.z); sprite.visible = true; }
    }

    // Update Moon phase texture
    try {
      if (moonMatRef.current) {
        const illum = Illumination(Body.Moon, date);
        const tex = makeMoonTex(illum.phase_fraction, illum.phase_angle);
        moonMatRef.current.map = tex;
      }
    } catch (_) {}
  });

  // Update Moon phase on mount + when time changes (non-real-time mode)
  useEffect(() => {
    try {
      const jd = isRealTime ? unixToJD(Date.now()) : unixToJD(targetTime);
      const date = new Date((jd - 2440587.5) * 86400000);
      const illum = Illumination(Body.Moon, date);
      if (moonMatRef.current) {
        moonMatRef.current.map = makeMoonTex(illum.phase_fraction, illum.phase_angle);
      }
    } catch (_) {}
  }, [isRealTime, targetTime]);

  return (
    <>
      {positions.map((pos) => {
        if (!materialsRef.current.has(pos.label)) {
          const mat = new THREE.SpriteMaterial({
            map: pos.label === 'Moon'
              ? makeMoonTex(0.5, 90) // placeholder until real phase computed
              : makeGlowTex(pos.color),
            blending: pos.label === 'Moon' ? THREE.NormalBlending : THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: pos.label === 'Moon' ? 0.95 : 0.92,
          });
          materialsRef.current.set(pos.label, mat);
          if (pos.label === 'Moon') moonMatRef.current = mat;
        }

        return (
          <sprite
            key={pos.label}
            ref={(el) => { if (el) spriteRefs.current.set(pos.label, el); }}
            position={[pos.x, pos.y, pos.z]}
            scale={[pos.scale, pos.scale, 1]}
            material={materialsRef.current.get(pos.label)!}
          />
        );
      })}
    </>
  );
}
