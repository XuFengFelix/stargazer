import { useRef, useCallback, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Illumination, Body } from 'astronomy-engine';
import { unixToJD } from '../../lib/astronomy';
import {
  visibleStarsRef, bodyPositionsRef,
  skyGroupWorldMatrix, hoverStateRef,
} from '../../lib/starState';
import { useSkyStore } from '../../providers/skyStore';

// ── Label texture cache ──
const texCache = new Map<string, THREE.Texture>();
function makeLabelTex(text: string, color = '#ddeeff'): THREE.Texture {
  const key = `${text}:${color}`;
  const c = texCache.get(key);
  if (c) return c;
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 24);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

// ── Always-visible body label configs ──
const BODY_LABELS = [
  { name: 'Sun', color: '#fffde0' },
  { name: 'Moon', color: '#d0d0c8' },
  { name: 'Mercury', color: '#d4c8b8' },
  { name: 'Venus', color: '#fff8e7' },
  { name: 'Mars', color: '#ff8866' },
  { name: 'Jupiter', color: '#ffe8c8' },
  { name: 'Saturn', color: '#f0e0a0' },
];

// ── Screen projection helper ──
const _v = new THREE.Vector3();
function toScreen(x: number, y: number, z: number, cam: THREE.PerspectiveCamera, w: number, h: number) {
  _v.set(x, y, z).applyMatrix4(skyGroupWorldMatrix).project(cam);
  if (_v.z > 1) return null;
  return { sx: (_v.x * 0.5 + 0.5) * w, sy: (-_v.y * 0.5 + 0.5) * h };
}

function updateHover(mx: number, my: number, rect: DOMRect, cam: THREE.PerspectiveCamera) {
  const STAR_THRESH = 24, BODY_THRESH = 45;
  let best: { name: string; mag?: number; screenX: number; screenY: number } | null = null;
  let bestDist = STAR_THRESH;

  for (const b of bodyPositionsRef.current) {
    const p = toScreen(b.x, b.y, b.z, cam, rect.width, rect.height);
    if (!p) continue;
    const d = Math.sqrt((p.sx - mx) ** 2 + (p.sy - my) ** 2);
    if (d < BODY_THRESH && d < bestDist) {
      bestDist = d; best = { name: b.name, screenX: rect.left + p.sx, screenY: rect.top + p.sy };
    }
  }
  for (const s of visibleStarsRef.current) {
    const p = toScreen(s.x, s.y, s.z, cam, rect.width, rect.height);
    if (!p) continue;
    const d = Math.sqrt((p.sx - mx) ** 2 + (p.sy - my) ** 2);
    if (d < bestDist) {
      bestDist = d; best = { name: s.name ?? `HIP ${s.id}`, mag: s.mag, screenX: rect.left + p.sx, screenY: rect.top + p.sy };
    }
  }
  hoverStateRef.current = best;
}

// ── Component ──
export function StarLabels3D() {
  const { camera, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const { targetTime, isRealTime } = useSkyStore();

  // Pre-create ALL sprites once
  const sprites = useMemo(() => {
    const result: { name: string; sprite: THREE.Sprite }[] = [];

    // Polaris
    const pTex = makeLabelTex('Polaris', '#ddeeff');
    const pMat = new THREE.SpriteMaterial({ map: pTex, depthTest: true, depthWrite: false, transparent: true, opacity: 0.9 });
    const pSprite = new THREE.Sprite(pMat);
    pSprite.scale.set(14, 3, 1);
    result.push({ name: 'Polaris', sprite: pSprite });

    // Solar system bodies
    for (const b of BODY_LABELS) {
      const tex = makeLabelTex(b.name, b.color);
      const mat = new THREE.SpriteMaterial({ map: tex, depthTest: true, depthWrite: false, transparent: true, opacity: 0.85 });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(8, 2, 1);
      result.push({ name: b.name, sprite });
    }

    return result;
  }, []);

  // Sprite lookup by name
  const spriteByName = useMemo(() => {
    const m = new Map<string, THREE.Sprite>();
    for (const s of sprites) m.set(s.name, s.sprite);
    return m;
  }, [sprites]);

  // Moon phase state
  const [moonPhase, setMoonPhase] = useState('');
  const lastPhaseCheck = useRef(0);

  // Update label positions + moon phase each frame
  useFrame((_, delta) => {
    const stars = visibleStarsRef.current;
    const bodies = bodyPositionsRef.current;

    // Polaris
    const polaris = stars.find(s => s.id === 11767 || s.name === 'Polaris');
    const pSprite = spriteByName.get('Polaris')!;
    if (polaris) {
      pSprite.position.set(polaris.x, polaris.y + 5, polaris.z);
      pSprite.visible = true;
    } else { pSprite.visible = false; }

    // Solar system bodies
    for (const cfg of BODY_LABELS) {
      const body = bodies.find(b => b.name === cfg.name);
      const sprite = spriteByName.get(cfg.name)!;
      if (body) {
        sprite.position.set(body.x, body.y + body.scale * 0.8, body.z);
        if (cfg.name === 'Moon' && moonPhase) {
          sprite.scale.set(22, 4, 1); // wider for phase text
        } else {
          const w = body.scale * 2.4;
          sprite.scale.set(w, w * 0.25, 1);
        }
        sprite.visible = true;
      } else { sprite.visible = false; }
    }

    // Moon phase (update every 30s)
    lastPhaseCheck.current += delta;
    if (lastPhaseCheck.current > 30) {
      lastPhaseCheck.current = 0;
      try {
        const jd = isRealTime ? unixToJD(Date.now()) : unixToJD(targetTime);
        const date = new Date((jd - 2440587.5) * 86400000);
        const illum = Illumination(Body.Moon, date);
        const frac = illum.phase_fraction;
        const angle = illum.phase_angle; // 0=full, 180=new
        let phaseLabel: string;
        if (frac < 0.03) phaseLabel = 'New Moon';
        else if (frac < 0.47) phaseLabel = angle > 180 ? 'Waxing Crescent' : 'Waning Crescent';
        else if (frac < 0.53) phaseLabel = angle > 180 ? 'First Quarter' : 'Last Quarter';
        else if (frac < 0.97) phaseLabel = angle > 180 ? 'Waxing Gibbous' : 'Waning Gibbous';
        else phaseLabel = 'Full Moon';
        setMoonPhase(phaseLabel);
      } catch (_) {}
    }
  });

  // Update moon label when phase changes
  useEffect(() => {
    const moonSprite = spriteByName.get('Moon');
    if (moonSprite && moonPhase) {
      const tex = makeLabelTex(`Moon · ${moonPhase}`, '#d0d0c8');
      (moonSprite.material as THREE.SpriteMaterial).map = tex;
      moonSprite.scale.set(22, 4, 1); // wider for longer text
    }
  }, [moonPhase, spriteByName]);

  // Mouse hover
  const onMouseMove = useCallback((e: MouseEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    updateHover(e.clientX - rect.left, e.clientY - rect.top, rect, cam);
  }, [cam, gl]);
  const onMouseLeave = useCallback(() => { hoverStateRef.current = null; }, []);

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('mousemove', onMouseMove);
    el.addEventListener('mouseleave', onMouseLeave);
    return () => {
      el.removeEventListener('mousemove', onMouseMove);
      el.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [gl, onMouseMove, onMouseLeave]);

  return (
    <>
      {sprites.map((s, i) => (
        <primitive key={i} object={s.sprite} />
      ))}
    </>
  );
}
