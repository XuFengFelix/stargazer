import { useRef, useCallback, useState, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useSkyStore } from '../../providers/skyStore';

const EARTH_TEX_URL = 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
// Earth's axial tilt relative to ecliptic
const AXIAL_TILT = (23.44 * Math.PI) / 180;

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function vec3ToLatLng(pos: THREE.Vector3): { lat: number; lng: number } {
  const n = pos.clone().normalize();
  const lat = 90 - (Math.acos(n.y) * 180) / Math.PI;
  const lng = ((Math.atan2(n.z, -n.x) * 180) / Math.PI + 180) % 360;
  return {
    lat: Math.max(-90, Math.min(90, lat)),
    lng: lng > 180 ? lng - 360 : lng,
  };
}

function EarthModel() {
  const groupRef = useRef<THREE.Group>(null);
  const markerRef = useRef<THREE.Mesh>(null);
  const { latitude, longitude, setLocation } = useSkyStore();
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [texError, setTexError] = useState(false);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      EARTH_TEX_URL,
      (tex) => { tex.colorSpace = THREE.SRGBColorSpace; setTexture(tex); },
      undefined,
      () => setTexError(true)
    );
  }, []);

  // Update marker when location changes
  useEffect(() => {
    if (markerRef.current && groupRef.current) {
      const localPos = latLngToVec3(latitude, longitude, 1.03);
      markerRef.current.position.copy(localPos);
    }
  }, [latitude, longitude]);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      if (!e.point || !groupRef.current) return;
      // Convert world-space click point to group-local, then to lat/lng
      const worldPoint = e.point.clone();
      const localPoint = groupRef.current.worldToLocal(worldPoint);
      const { lat, lng } = vec3ToLatLng(localPoint);
      setLocation(lat, lng);
    },
    [setLocation]
  );

  return (
    <group
      ref={groupRef}
      // Earth's axial tilt: rotate around X so north pole tilts toward celestial pole
      rotation={[AXIAL_TILT, 0, 0]}
    >
      <mesh onClick={handleClick}>
        <sphereGeometry args={[1, 64, 32]} />
        {texture ? (
          <meshStandardMaterial map={texture} roughness={0.75} metalness={0.05} />
        ) : (
          <meshStandardMaterial color={texError ? '#2244aa' : '#335599'} roughness={0.8} />
        )}
      </mesh>
      {/* Latitude/longitude grid on the globe */}
      <lineSegments>
        <edgesGeometry args={[new THREE.SphereGeometry(1.005, 36, 18)]} />
        <lineBasicMaterial color="#334455" transparent opacity={0.3} depthTest={true} />
      </lineSegments>
      {/* Location marker */}
      <mesh ref={markerRef}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshBasicMaterial color="#ff4444" />
      </mesh>
      {/* Lighting */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 3, 5]} intensity={0.7} />
    </group>
  );
}

export function EarthGlobe() {
  return (
    <div className="w-full aspect-square rounded-full overflow-hidden border border-gray-600 bg-black/60">
      <Canvas
        camera={{ position: [0, 0, 2.5], fov: 30 }}
        gl={{ antialias: true, alpha: true }}
        style={{ cursor: 'grab' }}
        frameloop="demand"
      >
        <EarthModel />
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={1.5}
          maxDistance={4}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
}
