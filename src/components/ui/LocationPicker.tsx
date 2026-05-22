import { useState, useCallback } from 'react';
import { useSkyStore } from '../../providers/skyStore';

const POPULAR_LOCATIONS: { name: string; lat: number; lng: number }[] = [
  { name: 'New York', lat: 40.7128, lng: -74.006 },
  { name: 'London', lat: 51.5074, lng: -0.1278 },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503 },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093 },
  { name: 'Cape Town', lat: -33.9249, lng: 18.4241 },
  { name: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729 },
  { name: 'Moscow', lat: 55.7558, lng: 37.6173 },
  { name: 'Beijing', lat: 39.9042, lng: 116.4074 },
  { name: 'Nairobi', lat: -1.2921, lng: 36.8219 },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Paris', lat: 48.8566, lng: 2.3522 },
  { name: 'Los Angeles', lat: 34.0522, lng: -118.2437 },
  { name: 'Shanghai', lat: 31.2304, lng: 121.4737 },
  { name: 'Guangzhou', lat: 23.1291, lng: 113.2644 },
  { name: 'Lhasa', lat: 29.6500, lng: 91.1000 },
  { name: 'North Pole', lat: 90.0, lng: 0 },
  { name: 'South Pole', lat: -90.0, lng: 0 },
  { name: 'Quito', lat: -0.1807, lng: -78.4678 },
  { name: 'Manaus', lat: -3.1190, lng: -60.0217 },
  { name: 'Jakarta', lat: -6.2088, lng: 106.8456 },
  { name: 'Mogadishu', lat: 2.0469, lng: 45.3182 },
];

export function LocationPicker() {
  const { latitude, longitude, setLocation } = useSkyStore();
  const [latInput, setLatInput] = useState(String(latitude));
  const [lngInput, setLngInput] = useState(String(longitude));

  const applyCoords = useCallback(() => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      setLocation(lat, lng);
    }
  }, [latInput, lngInput, setLocation]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') applyCoords();
    },
    [applyCoords]
  );

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        Location
      </label>

      <div className="flex gap-1">
        <input
          type="text"
          value={latInput}
          onChange={(e) => setLatInput(e.target.value)}
          onBlur={applyCoords}
          onKeyDown={handleKeyDown}
          placeholder="Lat"
          className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200
                     placeholder-gray-500 focus:outline-none focus:border-blue-500 w-1/2"
        />
        <input
          type="text"
          value={lngInput}
          onChange={(e) => setLngInput(e.target.value)}
          onBlur={applyCoords}
          onKeyDown={handleKeyDown}
          placeholder="Lng"
          className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200
                     placeholder-gray-500 focus:outline-none focus:border-blue-500 w-1/2"
        />
      </div>

      <div className="text-xs text-gray-500">
        {latitude.toFixed(2)}°, {longitude.toFixed(2)}°
      </div>

      <select
        onChange={(e) => {
          const loc = POPULAR_LOCATIONS.find((l) => l.name === e.target.value);
          if (loc) {
            setLocation(loc.lat, loc.lng);
            setLatInput(String(loc.lat));
            setLngInput(String(loc.lng));
          }
        }}
        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-gray-300"
        defaultValue=""
      >
        <option value="" disabled>
          Select city...
        </option>
        {POPULAR_LOCATIONS.map((loc) => (
          <option key={loc.name} value={loc.name}>
            {loc.name}
          </option>
        ))}
      </select>
    </div>
  );
}
