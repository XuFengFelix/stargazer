import { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { loadStarCatalog } from './lib/starCatalog';

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStarCatalog()
      .then(() => setReady(true))
      .catch((err) => setError(`Failed to load star catalog: ${err.message}`));
  }, []);

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black text-red-400">
        <p>{error}</p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black text-gray-400">
        <p className="text-lg">Loading star catalog...</p>
      </div>
    );
  }

  return <AppShell />;
}
