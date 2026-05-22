import * as THREE from 'three';
import { useSkyStore } from '../../providers/skyStore';

export function SkyDome() {
  const { showAtmosphere } = useSkyStore();

  if (!showAtmosphere) return null;

  return (
    <mesh>
      <sphereGeometry args={[500, 64, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        vertexShader={/* glsl */ `
          varying vec3 vDir;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vDir = normalize(worldPos.xyz);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          varying vec3 vDir;
          void main() {
            float h = vDir.y; // height: -1 (nadir) to 1 (zenith)
            // Zenith: deep black-blue. Horizon: subtle atmospheric scattering glow.
            float t = smoothstep(-0.05, 0.25, h);
            vec3 zenith = vec3(0.004, 0.004, 0.015);
            vec3 mid = vec3(0.008, 0.008, 0.028);
            vec3 horizon = vec3(0.018, 0.018, 0.045);
            // Blend in 3 bands for natural feel
            float t1 = smoothstep(-0.05, 0.05, h);
            float t2 = smoothstep(0.0, 0.2, h);
            vec3 color = mix(
              mix(horizon, mid, t1),
              zenith,
              t2
            );
            // Subtle warm tint near horizon (light pollution / atmospheric)
            color += vec3(0.003, 0.002, 0.0) * (1.0 - t1);
            gl_FragColor = vec4(color, 1.0);
          }
        `}
      />
    </mesh>
  );
}
