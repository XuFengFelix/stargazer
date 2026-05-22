import { useMemo } from 'react';
import * as THREE from 'three';
import { useSkyStore } from '../../providers/skyStore';

const R = 100;

function makeAltitudeRing(altDeg: number, color: string, opacity: number, segments = 256): THREE.Line {
  const alt = (altDeg * Math.PI) / 180;
  const r = R * Math.cos(alt);
  const y = R * Math.sin(alt);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const az = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(r * Math.sin(az), y, -r * Math.cos(az)));
  }
  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthTest: true, depthWrite: false });
  return new THREE.Line(geom, mat);
}

function makeMeridian(azDeg: number, color: string, opacity: number, segments = 128): THREE.Line {
  const az = (azDeg * Math.PI) / 180;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const alt = ((i / segments) * 180 - 90) * (Math.PI / 180);
    const r = R * Math.cos(alt);
    const y = R * Math.sin(alt);
    pts.push(new THREE.Vector3(r * Math.sin(az), y, -r * Math.cos(az)));
  }
  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthTest: true, depthWrite: false });
  return new THREE.Line(geom, mat);
}

function makeDot(altDeg: number, azDeg: number, color: string, size: number): THREE.Sprite {
  const alt = (altDeg * Math.PI) / 180;
  const az = (azDeg * Math.PI) / 180;
  const x = R * Math.cos(alt) * Math.sin(az);
  const y = R * Math.sin(alt);
  const z = -R * Math.cos(alt) * Math.cos(az);

  const canvas = document.createElement('canvas');
  canvas.width = 32; canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, color); g.addColorStop(0.3, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(canvas); tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex, blending: THREE.AdditiveBlending,
    depthTest: true, depthWrite: false, transparent: true, opacity: 0.9,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(x, y, z);
  sprite.scale.set(size, size, 1);
  return sprite;
}

const textTexCache = new Map<string, THREE.Texture>();
function makeTextSprite(text: string, color: string, altDeg: number, azDeg: number, scale: [number, number, number]): THREE.Sprite {
  const key = `${text}:${color}`;
  let tex = textTexCache.get(key);
  if (!tex) {
    const canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.font = 'bold 36px monospace';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 32);
    tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    textTexCache.set(key, tex);
  }

  const alt = (altDeg * Math.PI) / 180;
  const az = (azDeg * Math.PI) / 180;
  const x = R * Math.cos(alt) * Math.sin(az);
  const y = R * Math.sin(alt);
  const z = -R * Math.cos(alt) * Math.cos(az);

  const mat = new THREE.SpriteMaterial({
    map: tex, depthTest: true, depthWrite: false, transparent: true, opacity: 0.75,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(x, y, z);
  sprite.scale.set(...scale);
  return sprite;
}

export function DomeGrid() {
  const { showAtmosphere } = useSkyStore();

  const objects = useMemo(() => {
    const result: THREE.Object3D[] = [];

    // Altitude rings
    result.push(makeAltitudeRing(0, '#556688', 0.55));
    result.push(makeAltitudeRing(15, '#446688', 0.4));
    result.push(makeAltitudeRing(30, '#335577', 0.35));
    result.push(makeAltitudeRing(45, '#224466', 0.3));
    result.push(makeAltitudeRing(60, '#223355', 0.22));
    result.push(makeAltitudeRing(75, '#112244', 0.15));

    // Meridians
    for (let az = 0; az < 360; az += 30) {
      result.push(makeMeridian(az, '#334466', 0.28));
    }

    // Cardinal direction dots on horizon
    result.push(makeDot(0, 0, '#8899cc', 3.5));    // N
    result.push(makeDot(0, 90, '#8899cc', 2.8));   // E
    result.push(makeDot(0, 180, '#8899cc', 3.2));  // S
    result.push(makeDot(0, 270, '#8899cc', 2.8));  // W

    // E / W text labels on horizon
    result.push(makeTextSprite('E', '#7799cc', 0, 90, [5, 2.5, 1]));
    result.push(makeTextSprite('W', '#7799cc', 0, 270, [5, 2.5, 1]));
    result.push(makeTextSprite('N', '#7799cc', 0, 0, [5, 2.5, 1]));
    result.push(makeTextSprite('S', '#7799cc', 0, 180, [5, 2.5, 1]));

    // Zenith dot
    result.push(makeDot(89, 0, '#8899cc', 2.5));

    return result;
  }, []);

  if (!showAtmosphere) return null;

  return (
    <group>
      {objects.map((obj, i) => (
        <primitive key={i} object={obj} />
      ))}
    </group>
  );
}
