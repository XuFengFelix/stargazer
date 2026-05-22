import * as THREE from 'three';

export interface VisibleStar {
  id: number;
  name: string | null;
  x: number; y: number; z: number;
  r: number; g: number; b: number;
  mag: number;
}

export interface BodyPosition {
  name: string;
  x: number; y: number; z: number;
  color: string;
  scale: number;
}

export interface HoverState {
  name: string;
  mag?: number;
  screenX: number;
  screenY: number;
}

// Shared state between 3D scene and HTML overlay
export const visibleStarsRef: { current: VisibleStar[] } = { current: [] };
export const bodyPositionsRef: { current: BodyPosition[] } = { current: [] };
export const skyGroupWorldMatrix = new THREE.Matrix4();
export const hoverStateRef: { current: HoverState | null } = { current: null };

// Animation time ref — updated every frame by TimeScrubber, read by Stars useFrame.
export const animTimeRef: { current: number } = { current: Date.now() };

// Current view azimuth (degrees, 0=North, 90=East) for the compass bar
export const viewAzimuthRef: { current: number } = { current: 0 };
