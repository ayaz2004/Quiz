import { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, LocateFixed, MapPin, Navigation, Search } from 'lucide-react';
import usePageSeo from '../hooks/usePageSeo';
import { seoFor } from '../config/seoPages';
import api from '../utils/api';
import { getCampuses, getCampusMap, getCampusPlaces } from '../utils/campusApi';

const WIDTH = 1000;
const CATEGORY_COLORS = {
  academic: '#2563eb', library: '#7c3aed', office: '#475569', residence: '#ea580c', food: '#db2777',
  sports: '#16a34a', hall: '#0f766e', bank: '#ca8a04', prayer: '#1f5a45', gate: '#b91c1c',
  health: '#dc2626', transport: '#0891b2', other: '#6b7280',
};
const inputClass = 'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white';
const cardClass = 'rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800';

const errorMessage = (error) =>
  error.response?.data?.message || error.message || 'Unable to load the campus map. Please try again.';

const locationError = (error) => {
  if (error.code === 1) return 'Location access was denied. Allow location access in your browser settings, then try again.';
  if (error.code === 2) return 'Your location is unavailable right now. Check your device location settings and try again.';
  if (error.code === 3) return 'Finding your location took too long. Please try again.';
  return 'Your browser could not determine your location.';
};

const getProjection = (map) => {
  if (!map) return null;
  const [south, west, north, east] = map.bounds;
  const scale = Math.cos((map.center[0] * Math.PI) / 180);
  const height = Math.round((WIDTH * (north - south)) / ((east - west) * scale));
  return {
    height,
    x: (lng) => ((lng - west) / (east - west)) * WIDTH,
    y: (lat) => ((north - lat) / (north - south)) * height,
  };
};

const projectPoints = (points, projection) =>
  points.map(([lat, lng]) => `${projection.x(lng).toFixed(1)},${projection.y(lat).toFixed(1)}`).join(' ');

const distanceBetween = (from, to) => {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const lat1 = radians(from.lat);
  const lat2 = radians(to.lat);
  const dLat = lat2 - lat1;
  const dLng = radians(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const bearingBetween = (from, to) => {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const lat1 = radians(from.lat);
  const lat2 = radians(to.lat);
  const dLng = radians(to.lng - from.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
};

const CampusMap = () => {
  const searchInputRef = useRef(null);

  usePageSeo({
    ...seoFor('/campus-map'),
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Campus map', path: '/campus-map' },
    ],
  });

  const [featureEnabled, setFeatureEnabled] = useState(null);
  const [campuses, setCampuses] = useState([]);
  const [campusKey, setCampusKey] = useState('');
  const [map, setMap] = useState(null);
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [search, setSearch] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationMessage, setLocationMessage] = useState('');
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mapLoading, setMapLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    const loadCampuses = async () => {
      try {
        setError('');
        const configResponse = await api.get('/api/app/config');
        if (!active) return;
        const enabled = configResponse.data.data.features.campus_map;
        setFeatureEnabled(enabled);
        if (!enabled) return;

        const response = await getCampuses();
        if (!active) return;
        const availableCampuses = response.data.data.campuses;
        setCampuses(availableCampuses);
        setCampusKey(availableCampuses[0]?.key ?? '');
      } catch (loadError) {
        if (active) setError(errorMessage(loadError));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCampuses();
    return () => {
      active = false;
    };
  }, [retryKey]);

  useEffect(() => {
    if (!campusKey) return undefined;
    let active = true;
    const loadCampus = async () => {
      setMapLoading(true);
      setError('');
      setMap(null);
      setPlaces([]);
      setSelectedPlace(null);
      try {
        const [mapResponse, placesResponse] = await Promise.all([
          getCampusMap(campusKey),
          getCampusPlaces(campusKey),
        ]);
        if (!active) return;
        setMap(mapResponse.data);
        setPlaces(placesResponse.data.data.places);
      } catch (loadError) {
        if (active) setError(errorMessage(loadError));
      } finally {
        if (active) setMapLoading(false);
      }
    };
    loadCampus();
    return () => {
      active = false;
    };
  }, [campusKey, retryKey]);

  const projection = useMemo(() => getProjection(map), [map]);
  const filteredPlaces = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return places;
    return places.filter((place) =>
      `${place.name} ${place.aliases.join(' ')} ${place.category}`.toLocaleLowerCase().includes(query)
    );
  }, [places, search]);

  const selectPlace = (place, focusSearch = false) => {
    setSelectedPlace(place);
    setSearch(place.name);
    if (focusSearch) {
      requestAnimationFrame(() => {
        searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        searchInputRef.current?.focus({ preventScroll: true });
      });
    }
  };

  const direction = selectedPlace && currentLocation
    ? bearingBetween(currentLocation, selectedPlace)
    : null;
  const distance = selectedPlace && currentLocation
    ? distanceBetween(currentLocation, selectedPlace)
    : null;
  const locationIsOnMap = currentLocation && map?.bounds
    ? currentLocation.lat >= map.bounds[0] && currentLocation.lat <= map.bounds[2]
      && currentLocation.lng >= map.bounds[1] && currentLocation.lng <= map.bounds[3]
    : false;

  const findLocation = () => {
    setLocationMessage('');
    if (!navigator.geolocation) {
      setLocationMessage('Location is not supported by this browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCurrentLocation({ lat: coords.latitude, lng: coords.longitude });
        setLocationMessage('');
        setLocating(false);
      },
      (geoError) => {
        setLocationMessage(locationError(geoError));
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  };

  const directionsUrl = selectedPlace && currentLocation
    ? `https://www.google.com/maps/dir/?api=1&origin=${currentLocation.lat},${currentLocation.lng}&destination=${selectedPlace.lat},${selectedPlace.lng}&travelmode=walking`
    : '';

  if (loading) {
    return <div className="py-20 text-center text-gray-600 dark:text-gray-300">Loading campus map…</div>;
  }

  if (featureEnabled === false) {
    return (
      <section className={`${cardClass} mx-auto max-w-2xl text-center`}>
        <MapPin className="mx-auto mb-3 h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Campus map is unavailable</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">This feature is currently turned off.</p>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">Find your way</p>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">Campus map</h1>
        <p className="max-w-2xl text-gray-600 dark:text-gray-300">
          Search for a building or campus place, then get walking directions from where you are.
        </p>
      </header>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <span>{error}</span>
          <button type="button" className="font-semibold underline" onClick={() => setRetryKey((key) => key + 1)}>
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.8fr)]">
        <section className={`${cardClass} min-w-0 !p-3 sm:!p-5`} aria-label="Campus map">
          {campuses.length > 1 && (
            <label className="mb-3 block">
              <span className="mb-1 block text-sm font-semibold text-gray-700 dark:text-gray-200">Campus</span>
              <select className={inputClass} value={campusKey} onChange={(event) => setCampusKey(event.target.value)}>
                {campuses.map((campus) => <option key={campus.key} value={campus.key}>{campus.name}</option>)}
              </select>
            </label>
          )}
          {mapLoading ? (
            <div className="flex min-h-72 items-center justify-center text-gray-500">Loading map…</div>
          ) : !campuses.length ? (
            <div className="flex min-h-72 items-center justify-center text-center text-gray-500">
              No campus maps are available yet.
            </div>
          ) : !projection ? (
            <div className="flex min-h-72 items-center justify-center text-center text-gray-500">
              The campus map could not be displayed. Please retry.
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${WIDTH} ${projection.height}`}
              className="h-auto w-full rounded-xl"
              role="group"
              aria-label={`${campuses.find((campus) => campus.key === campusKey)?.name ?? 'Campus'} map`}
            >
              <rect width={WIDTH} height={projection.height} fill="#f7f1e3" />
              {map.boundary.map((ring, index) => (
                <polygon key={`boundary-${index}`} points={projectPoints(ring, projection)}
                  fill="#eef3ea" stroke="#1f5a45" strokeWidth="2" />
              ))}
              {map.green.map((area, index) => (
                <polygon key={`green-${index}`} points={projectPoints(area.p, projection)}
                  fill={area.k === 'sports' ? '#cfe3c3' : '#dcebd3'} />
              ))}
              {map.paths.map((path, index) => (
                <polyline key={`path-${index}`} points={projectPoints(path.p, projection)} fill="none"
                  stroke={path.k === 'road' ? '#fff' : '#d9cfb8'} strokeWidth={path.k === 'road' ? 5 : 2} />
              ))}
              {map.buildings.map((building, index) => (
                <polygon key={`building-${index}`} points={projectPoints(building.p, projection)}
                  fill="#c9bfa8" stroke="#8a7d62" strokeWidth="0.8">
                  {building.n && <title>{building.n}</title>}
                </polygon>
              ))}
              {locationIsOnMap && selectedPlace && (
                <line x1={projection.x(currentLocation.lng)} y1={projection.y(currentLocation.lat)}
                  x2={projection.x(selectedPlace.lng)} y2={projection.y(selectedPlace.lat)}
                  stroke="#059669" strokeWidth="4" strokeDasharray="9 7" />
              )}
              {locationIsOnMap && (
                <g transform={`translate(${projection.x(currentLocation.lng)},${projection.y(currentLocation.lat)})`}>
                  <circle r="13" fill="#2563eb" stroke="#fff" strokeWidth="4" />
                  <title>Your current location</title>
                </g>
              )}
              {places.map((place) => (
                <g key={place.id} role="button" tabIndex={0} aria-label={`Select ${place.name}`}
                  className="cursor-pointer"
                  onClick={() => selectPlace(place, true)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectPlace(place, true);
                    }
                  }}>
                  <circle cx={projection.x(place.lng)} cy={projection.y(place.lat)} r="14" fill="transparent" />
                  <circle cx={projection.x(place.lng)} cy={projection.y(place.lat)}
                    r={selectedPlace?.id === place.id ? 10 : 6}
                    fill={CATEGORY_COLORS[place.category] ?? '#6b7280'} stroke="#fff" strokeWidth="2" />
                  <title>{place.name}</title>
                </g>
              ))}
              {selectedPlace && (
                <g transform={`translate(${projection.x(selectedPlace.lng)},${projection.y(selectedPlace.lat)})`}>
                  <circle r="16" fill="none" stroke="#d6ad5c" strokeWidth="4" />
                  <circle r="4" fill="#d6ad5c" />
                  <title>{selectedPlace.name}</title>
                </g>
              )}
            </svg>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 pt-3 text-xs text-gray-600 dark:text-gray-400">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" />Your location</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Selected place</span>
            <span className="w-full">Dashed line shows straight-line direction, not a walking route. Map data © OpenStreetMap contributors.</span>
          </div>
        </section>

        <aside className="space-y-5">
          <section className={cardClass}>
            <label htmlFor="campus-place-search" className="mb-2 block font-semibold text-gray-900 dark:text-white">
              Search for a place
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <input id="campus-place-search" className={`${inputClass} pl-10`} type="search"
                ref={searchInputRef}
                placeholder="Building name or nickname" value={search}
                onChange={(event) => setSearch(event.target.value)} />
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Search matches place names and alternate names.
            </p>
            <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto" aria-label="Matching places">
              {filteredPlaces.map((place) => (
                <li key={place.id}>
                  <button type="button" onClick={() => selectPlace(place)}
                    aria-pressed={selectedPlace?.id === place.id}
                    className={`w-full rounded-xl px-3 py-2 text-left transition-colors ${
                      selectedPlace?.id === place.id
                        ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-100'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}>
                    <span className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                      <MapPin className="h-4 w-4 shrink-0" style={{ color: CATEGORY_COLORS[place.category] ?? '#6b7280' }} aria-hidden="true" />
                      {place.name}
                    </span>
                    <span className="ml-6 block text-xs capitalize text-gray-500 dark:text-gray-400">
                      {place.category}{place.aliases.length ? ` · ${place.aliases.join(', ')}` : ''}
                    </span>
                  </button>
                </li>
              ))}
              {filteredPlaces.length === 0 && (
                <li className="px-3 py-5 text-center text-sm text-gray-500">
                  {places.length ? 'No matching places. Try another name.' : 'No places have been added to this campus yet.'}
                </li>
              )}
            </ul>
          </section>

          <section className={cardClass}>
            <h2 className="font-bold text-gray-900 dark:text-white">Directions</h2>
            {!selectedPlace ? (
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Choose a place to see its direction and distance.</p>
            ) : (
              <>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Destination</p>
                <p className="font-semibold text-gray-900 dark:text-white">{selectedPlace.name}</p>
                {selectedPlace.note && <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{selectedPlace.note}</p>}
                <button type="button" onClick={findLocation} disabled={locating}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 px-4 py-2 font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-900/20">
                  <LocateFixed className="h-5 w-5" aria-hidden="true" />
                  {locating ? 'Finding your location…' : currentLocation ? 'Update my location' : 'Use my current location'}
                </button>
                {locationMessage && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{locationMessage}</p>}
                {currentLocation && direction !== null && (
                  <div className="mt-4 flex items-center gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-700/60">
                    <Navigation className="h-8 w-8 shrink-0 text-emerald-600 dark:text-emerald-400"
                      style={{ transform: `rotate(${direction}deg)` }} aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(direction / 45) % 8]} · {Math.round(direction)}°
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {distance < 1000 ? `${Math.round(distance)} m` : `${(distance / 1000).toFixed(1)} km`} straight-line distance
                      </p>
                    </div>
                  </div>
                )}
                {currentLocation && !locationIsOnMap && (
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                    You appear to be outside this campus map. Your direction and distance are still available below.
                  </p>
                )}
                {directionsUrl && (
                  <a href={directionsUrl} target="_blank" rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800">
                    Get directions <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Walking directions open in Google Maps. Your coordinates are shared with Google only when you open the link.
                </p>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};

export default CampusMap;
