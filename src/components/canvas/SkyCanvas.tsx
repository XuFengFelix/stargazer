import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { Stars } from './Stars';
import { SkyDome } from './SkyDome';
import { Horizon } from './Horizon';
import { SolarSystemBodies } from './SolarSystemBodies';
import { DomeGrid } from './DomeGrid';
import { StarLabels3D } from './StarLabels';
import { Constellations } from './Constellations';
import { Suspense, useRef, useEffect, useLayoutEffect } from 'react';
import { useSkyStore } from '../../providers/skyStore';
import { skyGroupWorldMatrix, viewAzimuthRef } from '../../lib/starState';
import * as THREE from 'three';

const ELEVATION_MIN = (-20 * Math.PI) / 180; // allow looking 20° below horizon
const ELEVATION_MAX = (40 * Math.PI) / 180;  // allow looking 40° above default (85° total)

function SkyGroup() {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const { setFov } = useSkyStore();

  const s = useRef({
    dragging: false,
    prevX: 0, prevY: 0,
    totalElevationX: 0, // accumulated X rotation for elevation
    fov: 90,
  });

  // Camera at origin looking 45° up — set once before paint
  useLayoutEffect(() => {
    cam.position.set(0, 0, 0);
    cam.lookAt(0, 1, -1);
  }, [cam]);

  // Keep fov in sync
  useEffect(() => { s.current.fov = cam.fov; }, [cam.fov]);

  // Attach event listeners once
  useEffect(() => {
    const el = gl.domElement;
    const state = s.current;

    const onDown = (e: PointerEvent) => {
      state.dragging = true;
      state.prevX = e.clientX;
      state.prevY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!state.dragging || !groupRef.current) return;
      const dx = e.clientX - state.prevX;
      const dy = e.clientY - state.prevY;
      state.prevX = e.clientX;
      state.prevY = e.clientY;

      // Horizontal: rotate sky around world Y
      groupRef.current.rotateOnWorldAxis(
        new THREE.Vector3(0, 1, 0),
        -dx * 0.003
      );

      // Vertical: rotate sky around local X with limit
      const deltaX = dy * 0.003;
      const newElevation = state.totalElevationX + deltaX;
      if (newElevation >= ELEVATION_MIN && newElevation <= ELEVATION_MAX) {
        groupRef.current.rotateX(deltaX);
        state.totalElevationX = newElevation;
      }
    };

    const onUp = (e: PointerEvent) => {
      state.dragging = false;
      el.releasePointerCapture(e.pointerId);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      state.fov = Math.max(5, Math.min(120, state.fov + e.deltaY * 0.05));
      cam.fov = state.fov;
      cam.updateProjectionMatrix();
      setFov(state.fov);
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('contextmenu', (e: Event) => e.preventDefault());

    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, [gl, cam, setFov]);

  // Publish world matrix + view azimuth each frame
  useFrame(() => {
    if (groupRef.current) {
      skyGroupWorldMatrix.copy(groupRef.current.matrixWorld);
      const dir = new THREE.Vector3(0, 0, -1);
      const invQ = new THREE.Quaternion().copy(groupRef.current.quaternion).invert();
      dir.applyQuaternion(invQ);
      viewAzimuthRef.current = ((Math.atan2(dir.x, -dir.z) * 180) / Math.PI + 360) % 360;
    }
  });

  return (
    <group ref={groupRef}>
      <SkyDome />
      <DomeGrid />
      <Constellations />
      <Stars />
      <StarLabels3D />
      <SolarSystemBodies />
      <Horizon />
    </group>
  );
}

export function SkyCanvas() {
  return (
    <div className="absolute inset-0 bg-black" style={{ bottom: '1.5rem' }}>
      <Canvas
        camera={{ position: [0, 0, 0], fov: 90, near: 0.1, far: 1000 }}
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
        onCreated={({ camera, gl }) => {
          gl.setClearColor(new THREE.Color(0x020208));
          camera.lookAt(0, 1, -1);
        }}
      >
        <Suspense fallback={null}>
          <SkyGroup />
        </Suspense>
      </Canvas>
    </div>
  );
}
