import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSkyStore } from '../../providers/skyStore';
import { visibleStarsRef } from '../../lib/starState';
import { CONSTELLATIONS } from '../../data/constellationLines';

// ── Text texture cache ──
const texCache = new Map<string, THREE.Texture>();
function nameTex(name: string): THREE.Texture {
  const c = texCache.get(name);
  if (c) return c;
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '22px monospace';
  ctx.fillStyle = '#5577aa';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 128, 24);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  texCache.set(name, tex);
  return tex;
}

interface LabelData {
  sprite: THREE.Sprite;
  con: (typeof CONSTELLATIONS)[0];
}

// ── Build lines + labels from visible stars ──
function buildAll(): { lines: THREE.LineSegments; labels: LabelData[] } {
  const stars = visibleStarsRef.current;
  const starMap = new Map<number, { x: number; y: number; z: number }>();
  for (const s of stars) starMap.set(s.id, { x: s.x, y: s.y, z: s.z });

  const linePts: number[] = [];
  const labels: LabelData[] = [];

  for (const con of CONSTELLATIONS) {
    // Collect unique star IDs for this constellation
    const ids = new Set<number>();
    for (const seg of con.segments) { ids.add(seg.a); ids.add(seg.b); }

    // Find centroid of visible stars
    let cx = 0, cy = 0, cz = 0, n = 0;
    for (const id of ids) {
      const p = starMap.get(id);
      if (p) { cx += p.x; cy += p.y; cz += p.z; n++; }
    }

    // Build line segments
    for (const seg of con.segments) {
      const a = starMap.get(seg.a);
      const b = starMap.get(seg.b);
      if (a && b) linePts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }

    // Create label if enough stars visible
    if (n >= 2) {
      const pos = new THREE.Vector3(cx / n, cy / n, cz / n);
      // Pull slightly outward from dome center
      pos.normalize().multiplyScalar(108);
      const tex = nameTex(con.name);
      const mat = new THREE.SpriteMaterial({
        map: tex, depthTest: true, depthWrite: false, transparent: true, opacity: 0.55,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(pos);
      sprite.scale.set(10, 2.5, 1);
      labels.push({ sprite, con });
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(
    new Float32Array(linePts.length > 0 ? linePts : [0, 0, 0, 0, 0, 0]), 3
  ));
  const lines = new THREE.LineSegments(geom, new THREE.LineBasicMaterial({
    color: '#334466', transparent: true, opacity: 0.45,
    depthTest: true, depthWrite: false,
  }));

  return { lines, labels };
}

export function Constellations() {
  const linesRef = useRef<THREE.LineSegments>(null);
  const labelGroupRef = useRef<THREE.Group>(null);
  const lastUpdate = useRef(0);
  const { showConstellations, isRealTime } = useSkyStore();

  const initial = useMemo(() => buildAll(), []);

  // Store initial labels as primitives
  const labelPrimitives = useMemo(
    () => initial.labels.map((l, i) => <primitive key={i} object={l.sprite} />),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((_, delta) => {
    // Toggle visibility
    if (linesRef.current) linesRef.current.visible = showConstellations;
    if (labelGroupRef.current) labelGroupRef.current.visible = showConstellations;
    if (!showConstellations) return;

    lastUpdate.current += delta;
    if (lastUpdate.current < 1.0) return;
    lastUpdate.current = 0;

    const fresh = buildAll();
    if (linesRef.current) linesRef.current.geometry = fresh.lines.geometry;

    // Replace label sprites
    if (labelGroupRef.current) {
      while (labelGroupRef.current.children.length > 0) {
        labelGroupRef.current.remove(labelGroupRef.current.children[0]);
      }
      for (const l of fresh.labels) {
        labelGroupRef.current.add(l.sprite);
      }
    }
  });

  return (
    <>
      <primitive ref={linesRef} object={initial.lines} />
      <group ref={labelGroupRef}>
        {labelPrimitives}
      </group>
    </>
  );
}
