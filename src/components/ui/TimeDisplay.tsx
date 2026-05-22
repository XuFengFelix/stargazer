import { useSkyStore } from '../../providers/skyStore';

function fmtLocal(ts: number, lng: number): string {
  // Approximate local time: UTC + longitude/15 hours
  const offsetMs = (lng / 15) * 3600000;
  const local = new Date(ts + offsetMs);
  const y = local.getUTCFullYear();
  const mo = String(local.getUTCMonth() + 1).padStart(2, '0');
  const d = String(local.getUTCDate()).padStart(2, '0');
  const h = String(local.getUTCHours()).padStart(2, '0');
  const m = String(local.getUTCMinutes()).padStart(2, '0');
  const s = String(local.getUTCSeconds()).padStart(2, '0');

  const offsetH = lng / 15;
  const sign = offsetH >= 0 ? '+' : '';
  const oh = Math.floor(Math.abs(offsetH));
  const om = Math.round((Math.abs(offsetH) - oh) * 60);

  return `${y}-${mo}-${d} ${h}:${m}:${s} (UTC${sign}${oh}:${String(om).padStart(2, '0')})`;
}

export function TimeDisplay() {
  const { targetTime, isRealTime, latitude, longitude } = useSkyStore();

  return (
    <div
      className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-gray-900/80 backdrop-blur-sm
                 border border-gray-700 rounded-lg px-3 py-1 text-center pointer-events-none z-40
                 max-w-[95vw] truncate"
    >
      <div className="text-[10px] md:text-xs text-gray-400 whitespace-nowrap">
        {isRealTime ? '● Live · ' : ''}
        {fmtLocal(targetTime, longitude)}
      </div>
    </div>
  );
}
