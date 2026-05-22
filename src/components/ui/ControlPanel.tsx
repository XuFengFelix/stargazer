import { useState } from 'react';
import { useSkyStore } from '../../providers/skyStore';
import { TimeScrubber } from './TimeScrubber';
import { LocationPicker } from './LocationPicker';
import { EarthGlobe } from './EarthGlobe';
import { VisitorCounter } from './VisitorCounter';
import { CommentForm } from './CommentForm';

export function ControlPanel() {
  const [collapsed, setCollapsed] = useState(window.innerWidth < 768);
  const {
    showConstellations, toggleConstellations,
    showLabels, toggleLabels,
    lightPollution, setLightPollution,
    showAtmosphere, setShowAtmosphere,
  } = useSkyStore();

  const panelContent = (
    <div className="p-3 pt-2 flex flex-col gap-3">
      <div className="text-sm font-bold text-gray-200">StarGazer</div>

      <TimeScrubber />
      <LocationPicker />

      <div className="w-full max-w-[180px] mx-auto">
        <EarthGlobe />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-400 uppercase tracking-wider">Display</label>
        <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
          <input type="checkbox" checked={showConstellations} onChange={toggleConstellations} className="accent-blue-500" />
          Constellations
        </label>
        <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
          <input type="checkbox" checked={showLabels} onChange={toggleLabels} className="accent-blue-500" />
          Star labels
        </label>
        <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
          <input type="checkbox" checked={showAtmosphere} onChange={(e) => setShowAtmosphere(e.target.checked)} className="accent-blue-500" />
          Atmosphere
        </label>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-400 uppercase tracking-wider">
          Light Pollution (Bortle {lightPollution})
        </label>
        <input type="range" min={0} max={9} value={lightPollution} onChange={(e) => setLightPollution(Number(e.target.value))} className="w-full accent-blue-500" />
        <div className="flex justify-between text-[10px] text-gray-500">
          <span>Dark</span><span>City</span>
        </div>
      </div>

      <hr className="border-gray-700" />
      <VisitorCounter />
      <hr className="border-gray-700" />
      <CommentForm />
    </div>
  );

  return (
    <>
      {/* Desktop: right sidebar */}
      <div className="hidden md:block absolute top-2 right-2 bg-gray-900/90 backdrop-blur-sm border border-gray-700
                      rounded-xl shadow-xl w-72 max-h-[95vh] overflow-y-auto z-40">
        {panelContent}
      </div>

      {/* Mobile: bottom drawer */}
      <div className={`md:hidden fixed bottom-8 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700
                       shadow-xl transition-all duration-300 z-40 rounded-t-xl
                       ${collapsed ? 'h-10' : 'max-h-[70vh] overflow-y-auto'}`}>
        {/* Handle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full h-8 flex items-center justify-center text-gray-400 hover:text-gray-200 select-none sticky top-0 bg-gray-900/95 rounded-t-xl"
        >
          <div className={`w-10 h-1 rounded-full bg-gray-600 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          <span className="text-[10px] ml-2">{collapsed ? 'Controls ▲' : 'Hide ▼'}</span>
        </button>
        {!collapsed && panelContent}
      </div>
    </>
  );
}
