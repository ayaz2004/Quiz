import { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import {
  createCampusPlace,
  deleteCampusPlace,
  getAdminCampusPlaces,
  updateCampusPlace,
} from '../../utils/adminApi';
import { getCampusMap } from '../../utils/campusApi';

const CAMPUS = 'jmi';
const WIDTH = 1000;

const card = 'bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6';
const input = 'w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm';
const button = 'px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-lg text-sm disabled:opacity-50';
const errorText = (error) => error.response?.data?.message || error.message || 'Something went wrong';

const CATEGORY_COLORS = {
  academic: '#2563eb', library: '#7c3aed', office: '#475569', residence: '#ea580c', food: '#db2777',
  sports: '#16a34a', hall: '#0f766e', bank: '#ca8a04', prayer: '#1f5a45', gate: '#b91c1c',
  health: '#dc2626', transport: '#0891b2', other: '#6b7280',
};

const empty = { id: null, name: '', aliases: '', category: 'academic', lat: '', lng: '', note: '', isActive: true };

/** Flat projection of the campus onto a WIDTH-wide drawing. */
const useProjection = (map) =>
  useMemo(() => {
    if (!map) return null;
    const [s, w, n, e] = map.bounds;
    const k = Math.cos((map.center[0] * Math.PI) / 180);
    const height = Math.round((WIDTH * (n - s)) / ((e - w) * k));
    return {
      height,
      x: (lng) => ((lng - w) / (e - w)) * WIDTH,
      y: (lat) => ((n - lat) / (n - s)) * height,
      lng: (x) => w + (x / WIDTH) * (e - w),
      lat: (y) => n - (y / height) * (n - s),
    };
  }, [map]);

const points = (pts, pr) => pts.map(([lat, lng]) => `${pr.x(lng).toFixed(1)},${pr.y(lat).toFixed(1)}`).join(' ');

/**
 * Add and fix the places students can search on the campus map: click the
 * map to set where a place is. Outlines © OpenStreetMap contributors.
 */
const CampusPlaces = ({ onSuccess, onError }) => {
  const [map, setMap] = useState(null);
  const [places, setPlaces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [filter, setFilter] = useState('');
  const [saving, setSaving] = useState(false);
  const svgRef = useRef(null);
  const pr = useProjection(map);

  const load = async () => {
    try {
      const [m, p] = await Promise.all([getCampusMap(CAMPUS), getAdminCampusPlaces(CAMPUS)]);
      setMap(m.data);
      setPlaces(p.data.places);
      setCategories(p.data.categories);
    } catch (error) {
      onError(errorText(error));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const pick = (event) => {
    if (!pr || !svgRef.current) return;
    const box = svgRef.current.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * WIDTH;
    const y = ((event.clientY - box.top) / box.height) * pr.height;
    setForm((f) => ({ ...f, lat: pr.lat(y).toFixed(6), lng: pr.lng(x).toFixed(6) }));
  };

  const edit = (p) =>
    setForm({ ...p, aliases: p.aliases.join(', '), note: p.note ?? '', lat: String(p.lat), lng: String(p.lng) });

  const save = async (event) => {
    event.preventDefault();
    const body = {
      name: form.name,
      category: form.category,
      lat: Number(form.lat),
      lng: Number(form.lng),
      aliases: form.aliases.split(',').map((a) => a.trim()).filter(Boolean),
      note: form.note,
      isActive: form.isActive,
    };
    try {
      setSaving(true);
      if (form.id) await updateCampusPlace(form.id, body);
      else await createCampusPlace(CAMPUS, body);
      onSuccess(`${form.name}: saved`);
      setForm(empty);
      load();
    } catch (error) {
      onError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? Hiding it instead keeps it for later.`)) return;
    try {
      await deleteCampusPlace(p.id);
      onSuccess(`${p.name}: deleted`);
      if (form.id === p.id) setForm(empty);
      load();
    } catch (error) {
      onError(errorText(error));
    }
  };

  const shown = places.filter((p) =>
    `${p.name} ${p.aliases.join(' ')} ${p.category}`.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Campus places</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Places students can search on the Jamia Millia Islamia campus map in the app. Click the map to set a location.
        </p>
      </div>

      <div className="grid xl:grid-cols-5 gap-6">
        <div className={`${card} xl:col-span-3 !p-3`}>
          {pr ? (
            <svg
              ref={svgRef}
              viewBox={`0 0 ${WIDTH} ${pr.height}`}
              className="w-full h-auto cursor-crosshair rounded-xl"
              onClick={pick}
              role="img"
              aria-label="Campus map. Click to set the place's location."
            >
              <rect width={WIDTH} height={pr.height} fill="#f7f1e3" />
              {map.boundary.map((r, i) => (
                <polygon key={`b${i}`} points={points(r, pr)} fill="#eef3ea" stroke="#1f5a45" strokeWidth="2" />
              ))}
              {map.green.map((g, i) => (
                <polygon key={`g${i}`} points={points(g.p, pr)} fill={g.k === 'sports' ? '#cfe3c3' : '#dcebd3'} />
              ))}
              {map.paths.map((p, i) => (
                <polyline key={`p${i}`} points={points(p.p, pr)} fill="none"
                  stroke={p.k === 'road' ? '#ffffff' : '#d9cfb8'} strokeWidth={p.k === 'road' ? 5 : 2} />
              ))}
              {map.buildings.map((b, i) => (
                <polygon key={`h${i}`} points={points(b.p, pr)} fill="#c9bfa8" stroke="#8a7d62" strokeWidth="0.8">
                  {b.n && <title>{b.n}</title>}
                </polygon>
              ))}
              {places.map((p) => (
                <circle key={p.id} cx={pr.x(p.lng)} cy={pr.y(p.lat)} r={form.id === p.id ? 9 : 6}
                  fill={CATEGORY_COLORS[p.category] ?? '#6b7280'} opacity={p.isActive ? 1 : 0.35}
                  stroke="#fff" strokeWidth="2"
                  onClick={(e) => { e.stopPropagation(); edit(p); }} className="cursor-pointer">
                  <title>{p.name}</title>
                </circle>
              ))}
              {form.lat !== '' && form.lng !== '' && (
                <g transform={`translate(${pr.x(Number(form.lng))},${pr.y(Number(form.lat))})`} pointerEvents="none">
                  <circle r="14" fill="none" stroke="#d6ad5c" strokeWidth="4" />
                  <circle r="4" fill="#d6ad5c" />
                </g>
              )}
            </svg>
          ) : (
            <div className="py-24 text-center text-gray-500">Loading map…</div>
          )}
          <p className="text-xs text-gray-500 mt-2">Map data © OpenStreetMap contributors</p>
        </div>

        <form onSubmit={save} className={`${card} xl:col-span-2 space-y-3`}>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{form.id ? 'Edit place' : 'Add a place'}</h3>
          <input className={input} placeholder="Name, e.g. Gate No. 7" value={form.name} maxLength={120}
            onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={input} placeholder="Other names, separated by commas" value={form.aliases}
            onChange={(e) => setForm({ ...form, aliases: e.target.value })} />
          <select className={input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input className={input} placeholder="Latitude" value={form.lat} required
              onChange={(e) => setForm({ ...form, lat: e.target.value })} />
            <input className={input} placeholder="Longitude" value={form.lng} required
              onChange={(e) => setForm({ ...form, lng: e.target.value })} />
          </div>
          <textarea className={input} rows={2} placeholder="Note for students (optional)" value={form.note} maxLength={300}
            onChange={(e) => setForm({ ...form, note: e.target.value })} />
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Shown in the app
          </label>
          <div className="flex gap-3">
            <button type="submit" className={button} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            {(form.id || form.name || form.lat) && (
              <button type="button" className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300" onClick={() => setForm(empty)}>
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      <div className={card}>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex-1">{places.length} places</h3>
          <input className={`${input} !w-64`} placeholder="Filter" value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-600 dark:text-gray-300">
                <th className="px-3 py-2">Name</th><th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Other names</th><th className="px-3 py-2">Shown</th><th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id} className="border-t border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200">
                  <td className="px-3 py-2 font-medium">{p.name}</td>
                  <td className="px-3 py-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ background: CATEGORY_COLORS[p.category] }} />
                    {p.category}
                  </td>
                  <td className="px-3 py-2 text-gray-500">{p.aliases.join(', ')}</td>
                  <td className="px-3 py-2">{p.isActive ? 'Yes' : 'Hidden'}</td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    <button type="button" className="text-emerald-700 dark:text-emerald-400 font-semibold mr-4" onClick={() => edit(p)}>Edit</button>
                    <button type="button" className="text-red-600 font-semibold" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

CampusPlaces.propTypes = {
  onSuccess: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default CampusPlaces;
