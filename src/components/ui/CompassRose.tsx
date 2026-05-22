import { useEffect, useState } from 'react';
import { viewAzimuthRef } from '../../lib/starState';

export function CompassRose() {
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

  // The compass is fixed. "West" is at azimuth 270°.
  // We show which direction the user is looking relative to West.
  // Rotate the compass so that West (270°) stays pointing to a fixed direction.
  // Actually: we rotate so the "W" marker always points toward geographic West.
  // The user's view direction is shown as a moving indicator.
  const westDeg = 270;
  // Rotation needed to make the West marker point West relative to current view:
  // When looking North (0°), West is at 270° (left).
  // When looking East (90°), West is behind us.
  // Rotate marker to keep West pointing to actual West.
  const pointerRot = azimuth - westDeg;

  return (
    <div className="absolute bottom-10 md:bottom-12 right-2 md:right-4 z-50 select-none">
      <div className="relative w-10 h-10 md:w-14 md:h-14">
        {/* Compass circle */}
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-80">
          {/* Outer ring */}
          <circle cx="50" cy="50" r="48" fill="rgba(0,0,0,0.7)" stroke="rgba(100,130,170,0.4)" strokeWidth="2" />

          {/* Cardinal marks rotating with view */}
          <g transform={`rotate(${-azimuth} 50 50)`}>
            {/* N marker (red) */}
            <line x1="50" y1="6" x2="50" y2="16" stroke="#cc5555" strokeWidth="2.5" />
            <text x="50" y="26" textAnchor="middle" fill="#cc5555" fontSize="11" fontWeight="bold" fontFamily="monospace">N</text>

            {/* E marker */}
            <line x1="94" y1="50" x2="84" y2="50" stroke="#889999" strokeWidth="1.5" />
            <text x="80" y="54" textAnchor="middle" fill="#889999" fontSize="9" fontFamily="monospace">E</text>

            {/* S marker */}
            <line x1="50" y1="94" x2="50" y2="84" stroke="#889999" strokeWidth="1.5" />
            <text x="50" y="80" textAnchor="middle" fill="#889999" fontSize="9" fontFamily="monospace">S</text>

            {/* W marker (highlighted - always pointing West) */}
            <line x1="6" y1="50" x2="16" y2="50" stroke="#ffcc44" strokeWidth="2.5" />
            <text x="24" y="54" textAnchor="middle" fill="#ffcc44" fontSize="10" fontWeight="bold" fontFamily="monospace">W</text>
          </g>

          {/* Center dot */}
          <circle cx="50" cy="50" r="4" fill="#8899bb" />
        </svg>
      </div>
    </div>
  );
}
