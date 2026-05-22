import { create } from 'zustand';

export interface SkyState {
  latitude: number;
  longitude: number;
  targetTime: number; // epoch ms
  isRealTime: boolean;
  timeSpeed: number;
  fov: number;
  showConstellations: boolean;
  showLabels: boolean;
  lightPollution: number; // 0-9
  showAtmosphere: boolean;
  showHorizon: boolean;
  selectedObject: string | null;

  setLocation: (lat: number, lng: number) => void;
  setTargetTime: (time: number) => void;
  setRealTime: (enabled: boolean) => void;
  setTimeSpeed: (speed: number) => void;
  setFov: (fov: number) => void;
  toggleConstellations: () => void;
  toggleLabels: () => void;
  setLightPollution: (level: number) => void;
  setShowAtmosphere: (show: boolean) => void;
  selectObject: (name: string | null) => void;
}

export const useSkyStore = create<SkyState>((set) => ({
  latitude: 31.2304,
  longitude: 121.4737,
  targetTime: Date.now(),
  isRealTime: true,
  timeSpeed: 1,
  fov: 90,
  showConstellations: true,
  showLabels: true,
  lightPollution: 4,
  showAtmosphere: true,
  showHorizon: true,
  selectedObject: null,

  setLocation: (lat, lng) => set({ latitude: lat, longitude: lng }),
  setTargetTime: (time) => set({ targetTime: time }),
  setRealTime: (enabled) => set({ isRealTime: enabled }),
  setTimeSpeed: (speed) => set({ timeSpeed: speed }),
  setFov: (fov) => set({ fov: Math.max(5, Math.min(120, fov)) }),
  toggleConstellations: () =>
    set((s) => ({ showConstellations: !s.showConstellations })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  setLightPollution: (level) =>
    set({ lightPollution: Math.max(0, Math.min(9, level)) }),
  setShowAtmosphere: (show) => set({ showAtmosphere: show }),
  selectObject: (name) => set({ selectedObject: name }),
}));
