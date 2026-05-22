import * as THREE from 'three';
import { useSkyStore } from '../../providers/skyStore';

export function Horizon() {
  const { showHorizon } = useSkyStore();

  if (!showHorizon) return null;

  return (
    <group>
      {/* Ground disc — very dark, subtle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -100.5, 0]}>
        <ringGeometry args={[0, 200, 64]} />
        <meshBasicMaterial color="#020205" side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Horizon glow ring — atmospheric scattering at the horizon */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -100, 0]}>
        <ringGeometry args={[98, 102, 128]} />
        <shaderMaterial
          side={THREE.DoubleSide}
          depthWrite={false}
          transparent
          vertexShader={/* glsl */ `
            varying vec3 vPos;
            void main() {
              vPos = position;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={/* glsl */ `
            varying vec3 vPos;
            void main() {
              float dist = length(vPos.xz);
              float alpha = smoothstep(102.0, 100.0, dist) * smoothstep(98.0, 100.0, dist);
              alpha *= 0.35;
              gl_FragColor = vec4(0.06, 0.06, 0.12, alpha);
            }
          `}
        />
      </mesh>

      {/* Ground fog ring — subtle light pollution near horizon */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -100.2, 0]}>
        <ringGeometry args={[95, 105, 64]} />
        <shaderMaterial
          side={THREE.DoubleSide}
          depthWrite={false}
          transparent
          vertexShader={/* glsl */ `
            varying vec3 vPos;
            void main() {
              vPos = position;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={/* glsl */ `
            varying vec3 vPos;
            void main() {
              float dist = length(vPos.xz);
              float alpha = smoothstep(105.0, 100.0, dist) * smoothstep(95.0, 99.0, dist);
              alpha *= 0.12;
              // Warm glow for light pollution
              gl_FragColor = vec4(0.06, 0.04, 0.02, alpha);
            }
          `}
        />
      </mesh>
    </group>
  );
}
