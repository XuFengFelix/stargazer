import { useState, useCallback, useRef, useEffect } from 'react';
import { useSkyStore } from '../../providers/skyStore';
import { animTimeRef } from '../../lib/starState';

function fmtLocal(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function parseLocal(s: string): number {
  const ts = new Date(s).getTime();
  return isNaN(ts) ? 0 : ts;
}

const JUMPS: { label: string; offset: number }[] = [
  { label: '-1000 yr', offset: -1000 * 365.25 * 86400000 },
  { label: '-100 yr', offset: -100 * 365.25 * 86400000 },
  { label: '-10 yr', offset: -10 * 365.25 * 86400000 },
  { label: '-1 yr', offset: -365 * 86400000 },
  { label: 'Now', offset: 0 },
  { label: '+1 yr', offset: 365 * 86400000 },
  { label: '+10 yr', offset: 10 * 365.25 * 86400000 },
  { label: '+100 yr', offset: 100 * 365.25 * 86400000 },
  { label: '+1000 yr', offset: 1000 * 365.25 * 86400000 },
];

export function TimeScrubber() {
  const { targetTime, setTargetTime, isRealTime, setRealTime, timeSpeed, setTimeSpeed } =
    useSkyStore();
  // Local display value — NOT synced back from store to avoid overwriting user input
  const [displayTime, setDisplayTime] = useState(() => fmtLocal(targetTime));
  const userEditing = useRef(false);
  const animRaf = useRef(0);

  // When store changes externally (jump buttons, live tick), sync display if user isn't editing
  useEffect(() => {
    if (!userEditing.current) {
      setDisplayTime(fmtLocal(targetTime));
    }
  }, [targetTime]);

  // Sync animTimeRef
  useEffect(() => { animTimeRef.current = targetTime; }, [targetTime]);

  // Live tick or fast-forward animation
  useEffect(() => {
    if (isRealTime) {
      const iv = setInterval(() => {
        const now = Date.now();
        animTimeRef.current = now;
        setTargetTime(now);
      }, 1000);
      return () => clearInterval(iv);
    }
    if (timeSpeed > 1) {
      let last = performance.now();
      let lastStore = performance.now();
      const tick = () => {
        const now = performance.now();
        const dt = (now - last) * timeSpeed;
        last = now;
        animTimeRef.current += dt;
        if (now - lastStore > 250) {
          lastStore = now;
          setTargetTime(Math.round(animTimeRef.current));
        }
        animRaf.current = requestAnimationFrame(tick);
      };
      animRaf.current = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(animRaf.current);
    }
  }, [isRealTime, timeSpeed, setTargetTime]);

  // User picks a date from the picker
  const handlePickerChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      if (!val) return;
      userEditing.current = true;
      setDisplayTime(val);
      const ts = parseLocal(val);
      if (ts > 0) {
        setRealTime(false);
        setTimeSpeed(1);
        setTargetTime(ts);
        animTimeRef.current = ts;
      }
      // Allow sync again after a short delay
      setTimeout(() => { userEditing.current = false; }, 500);
    },
    [setTargetTime, setRealTime, setTimeSpeed]
  );

  // Nudge time by +/- minutes/hours/days
  const nudge = useCallback(
    (ms: number) => {
      userEditing.current = true;
      setRealTime(false);
      setTimeSpeed(1);
      const ts = targetTime + ms;
      setTargetTime(ts);
      animTimeRef.current = ts;
      setDisplayTime(fmtLocal(ts));
      setTimeout(() => { userEditing.current = false; }, 500);
    },
    [targetTime, setTargetTime, setRealTime, setTimeSpeed]
  );

  const toggleLive = useCallback(() => {
    if (isRealTime) {
      setRealTime(false);
      setTimeSpeed(1);
    } else {
      setRealTime(true);
      setTargetTime(Date.now());
      animTimeRef.current = Date.now();
    }
  }, [isRealTime, setRealTime, setTargetTime, setTimeSpeed]);

  const jumpTo = useCallback(
    (offset: number) => {
      const ts = Date.now() + offset;
      animTimeRef.current = ts;
      setTargetTime(ts);
      if (offset === 0) {
        setRealTime(true);
      } else {
        setRealTime(false);
        setTimeSpeed(1);
      }
    },
    [setRealTime, setTargetTime, setTimeSpeed]
  );

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Time</label>

      {/* Datetime picker */}
      <input
        type="datetime-local"
        value={displayTime}
        onChange={handlePickerChange}
        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200
                   focus:outline-none focus:border-blue-500 w-full"
      />

      {/* Nudge buttons: -1h -1m +1m +1h +1d */}
      <div className="flex gap-1">
        {[
          { label: '-1h', ms: -3600000 },
          { label: '-1m', ms: -60000 },
          { label: '+1m', ms: 60000 },
          { label: '+1h', ms: 3600000 },
          { label: '+1d', ms: 86400000 },
        ].map(b => (
          <button
            key={b.label}
            onClick={() => nudge(b.ms)}
            className="flex-1 px-1 py-0.5 rounded text-[10px] bg-gray-700 text-gray-400
                       hover:bg-gray-600 hover:text-gray-200 transition-colors"
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Live toggle + speed */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleLive}
          className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
            isRealTime ? 'bg-green-700 text-green-100' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          {isRealTime ? '● Live' : '▶ Play'}
        </button>
        <select
          value={timeSpeed}
          onChange={(e) => setTimeSpeed(Number(e.target.value))}
          className="bg-gray-800 border border-gray-600 rounded px-1 py-1 text-xs text-gray-300"
        >
          <option value={1}>1× pause</option>
          <option value={60}>1 min/s</option>
          <option value={600}>10 min/s</option>
          <option value={3600}>1 hr/s</option>
          <option value={86400}>1 day/s</option>
          <option value={864000}>10 day/s</option>
        </select>
      </div>

      {/* Jump presets */}
      <div className="flex flex-wrap gap-1">
        {JUMPS.map(p => (
          <button
            key={p.label}
            onClick={() => jumpTo(p.offset)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
              p.offset === 0 && isRealTime
                ? 'bg-green-700 text-green-100'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-gray-200'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
