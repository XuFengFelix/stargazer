import { useEffect, useState } from 'react';

const VISITS_KEY = 'stargazer_visit_count';
const VISITED_KEY = 'stargazer_visited';

function getCounts(): { total: number; unique: number } {
  try {
    const total = parseInt(localStorage.getItem(VISITS_KEY) || '0', 10);
    const unique = parseInt(localStorage.getItem(VISITED_KEY) || '0', 10);
    return { total, unique };
  } catch {
    return { total: 0, unique: 0 };
  }
}

export function VisitorCounter() {
  const [counts, setCounts] = useState({ total: 0, unique: 0 });

  useEffect(() => {
    try {
      let { total, unique } = getCounts();

      // Increment total visits
      total += 1;
      localStorage.setItem(VISITS_KEY, String(total));

      // Increment unique visitors (first visit in this browser)
      if (!localStorage.getItem('stargazer_unique')) {
        unique += 1;
        localStorage.setItem(VISITED_KEY, String(unique));
        localStorage.setItem('stargazer_unique', '1');
      }

      setCounts({ total, unique });
    } catch { /* localStorage unavailable */ }
  }, []);

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        Visitors
      </label>
      <div className="flex gap-4 text-xs text-gray-500">
        <span>Total: <span className="text-gray-300">{counts.total}</span></span>
        <span>Unique: <span className="text-gray-300">{counts.unique}</span></span>
      </div>
    </div>
  );
}
