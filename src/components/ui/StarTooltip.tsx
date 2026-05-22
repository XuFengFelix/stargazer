import { useEffect, useState } from 'react';
import { type HoverState, hoverStateRef } from '../../lib/starState';

export function StarTooltip() {
  const [hover, setHover] = useState<HoverState | null>(null);

  useEffect(() => {
    let id: number;
    const poll = () => {
      const cur = hoverStateRef.current;
      setHover(prev => {
        // Only update if actually different to avoid React re-renders
        if (cur === null && prev === null) return prev;
        if (cur !== null && prev !== null &&
            cur.name === prev.name &&
            Math.abs(cur.screenX - prev.screenX) < 2 &&
            Math.abs(cur.screenY - prev.screenY) < 2) return prev;
        return cur;
      });
      id = requestAnimationFrame(poll);
    };
    id = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(id);
  }, []);

  if (!hover) return null;

  return (
    <div
      style={{
        position: 'fixed',
        left: hover.screenX + 16,
        top: hover.screenY - 10,
        background: 'rgba(0,0,0,0.85)',
        color: '#ccddff',
        padding: '3px 8px',
        borderRadius: 4,
        fontSize: 13,
        fontFamily: 'monospace',
        pointerEvents: 'none',
        zIndex: 9999,
        border: '1px solid rgba(100,150,220,0.35)',
        whiteSpace: 'nowrap',
      }}
    >
      {hover.name}
      {hover.mag != null && (
        <span style={{ color: '#8899aa', marginLeft: 6, fontSize: 11 }}>
          mag {hover.mag.toFixed(1)}
        </span>
      )}
    </div>
  );
}
