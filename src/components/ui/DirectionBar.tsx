import { useEffect, useState } from 'react';
import { viewAzimuthRef } from '../../lib/starState';

const DIR_MARKS = [
  { az: 0, label: 'N' },
  { az: 45, label: 'NE' },
  { az: 90, label: 'E' },
  { az: 135, label: 'SE' },
  { az: 180, label: 'S' },
  { az: 225, label: 'SW' },
  { az: 270, label: 'W' },
  { az: 315, label: 'NW' },
  { az: 360, label: 'N' },
];

export function DirectionBar() {
  const [azimuth, setAzimuth] = useState(0);

  useEffect(() => {
    let id: number;
    const poll = () => {
      setAzimuth(viewAzimuthRef.current);
      id = requestAnimationFrame(poll);
    };
    id = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="absolute bottom-0 left-0 right-0 h-6 md:h-8 bg-gray-950/85 backdrop-blur-sm
                    border-t border-gray-700 flex items-center select-none z-50">
      <div className="w-full max-w-[600px] mx-auto relative h-full">
        {/* Compass marks */}
        {DIR_MARKS.map((m) => {
          // Position based on azimuth relative to view center
          let offset = ((m.az - azimuth) % 360 + 360) % 360;
          if (offset > 180) offset -= 360;
          const pct = 50 + (offset / 90) * 50; // 90° = full width
          if (pct < 0 || pct > 100) return null;

          return (
            <div
              key={m.label}
              className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
              style={{ left: `${pct}%` }}
            >
              <div className={`w-px ${m.az % 90 === 0 ? 'h-2 md:h-3 bg-gray-400' : 'h-1.5 md:h-2 bg-gray-600'}`} />
              <span
                className={`text-[8px] md:text-[10px] leading-tight ${
                  m.az % 90 === 0 ? 'text-gray-300 font-semibold' : 'text-gray-500'
                }`}
              >
                {m.label}
              </span>
            </div>
          );
        })}

        {/* Center marker (▼) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
          <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[7px]
                          border-l-transparent border-r-transparent border-t-blue-400" />
        </div>
      </div>
    </div>
  );
}
