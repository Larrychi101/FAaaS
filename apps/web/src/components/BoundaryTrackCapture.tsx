import React, { useEffect, useRef, useState } from 'react';

const API = (import.meta.env.DEV ? 'http://127.0.0.1:8793' : (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || '')).replace(/\/+$/, '');

type Props = { plot: { id: string; farmer_id: string; farmer_name: string; crop: string; community?: string }; tasks: Array<{ id: string; title: string; done?: boolean; status?: string }> };

export default function BoundaryTrackCapture({ plot, tasks }: Props) {
  const [taskRef, setTaskRef] = useState('');
  const [visitId, setVisitId] = useState('');
  const [running, setRunning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pointCount, setPointCount] = useState(0);
  const [areaHa, setAreaHa] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const watchRef = useRef<number | null>(null);
  const lastRef = useRef<{ lat: number; lng: number } | null>(null);
  const availableTasks = tasks.filter(task => task.done !== true && task.status !== 'cancelled');

  useEffect(() => () => { if (watchRef.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchRef.current); }, []);

  async function request(path: string, method: string, body?: unknown) {
    const response = await fetch(`${API}${path}`, { method, credentials: 'include', headers: { ...(body ? { 'content-type': 'application/json' } : {}), 'X-FAaaS-CSRF': '1' }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || result.error || `Request failed (${response.status}).`);
    return result;
  }

  async function start() {
    if (!taskRef) { setError('Choose an assigned task first.'); return; }
    if (!navigator.geolocation) { setError('This browser does not provide GPS location.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const created = await request('/v1/agent/visits', 'POST', { task_ref: taskRef, farmer_id: plot.farmer_id, plot_id: plot.id });
      setVisitId(created.visit_id); setPointCount(0); setAreaHa(null); lastRef.current = null;
      setNotice('Farm visit started. Walk the plot edge with location permission on.');
      const watch = navigator.geolocation.watchPosition(async position => {
        const { latitude, longitude } = position.coords;
        const previous = lastRef.current;
        if (previous) {
          const dLat = (latitude - previous.lat) * 111_320;
          const dLng = (longitude - previous.lng) * 111_320 * Math.cos(latitude * Math.PI / 180);
          if (Math.hypot(dLat, dLng) < 5) return;
        }
        lastRef.current = { lat: latitude, lng: longitude };
        try {
          const result = await request(`/v1/agent/visits/${encodeURIComponent(created.visit_id)}/boundary-points`, 'POST', { latitude, longitude, captured_at: new Date(position.timestamp).toISOString() });
          setPointCount(Number(result.sequence)); setError('');
        } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save this GPS point.'); }
      }, reason => setError(reason.code === reason.PERMISSION_DENIED ? 'Allow location access to record the boundary walk.' : 'GPS is temporarily unavailable. Move to an open area and retry.'), { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 });
      watchRef.current = watch; setRunning(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not start the farm visit.'); }
    finally { setBusy(false); }
  }

  async function stop() {
    if (!visitId) return;
    if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
    watchRef.current = null; setRunning(false); setBusy(true); setError('');
    try {
      const result = await request(`/v1/agent/visits/${encodeURIComponent(visitId)}/boundary-track`, 'PUT', { finalize: true });
      setAreaHa(Number(result.area_estimate_ha));
      setNotice(`Walked boundary saved as an area estimate (${Number(result.area_estimate_ha).toFixed(3)} ha). It has no class percentages. Share photos and notes through the linked WhatsApp visit.`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not finalize the walked boundary.'); }
    finally { setBusy(false); }
  }

  return <div className="mt-4 rounded-2xl border border-[#DCE9DF] bg-[#F7FAF8] p-4">
    <h4 className="text-sm font-extrabold">Walked boundary track</h4>
    <p className="mt-1 text-xs leading-relaxed text-[#65766B]">GPS points save as you walk. A completed track gives a walked area estimate only; it does not create GreenScape class percentages.</p>
    {!visitId && <div className="mt-3 flex flex-wrap gap-2"><select aria-label={`Assigned task for ${plot.farmer_name}`} value={taskRef} onChange={event => setTaskRef(event.target.value)} className="min-h-10 min-w-0 flex-1 rounded-xl border border-[#DCE9DF] bg-white px-3 text-xs"><option value="">Choose assigned task</option>{availableTasks.map(task => <option value={task.id} key={task.id}>{task.title}</option>)}</select><button disabled={busy || !taskRef} onClick={() => void start()} className="rounded-full bg-[#1A7A4A] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50">{busy ? 'Starting…' : 'Start boundary walk'}</button></div>}
    {visitId && <div className="mt-3 flex flex-wrap items-center gap-3"><span role="status" className="text-xs font-bold">{running ? `Recording GPS · ${pointCount} points saved` : `${pointCount} GPS points saved`}</span>{running ? <button disabled={busy} onClick={() => void stop()} className="rounded-full bg-[#0E2E1F] px-4 py-2 text-xs font-extrabold text-white">Finish boundary walk</button> : <button disabled={busy || pointCount < 3} onClick={() => void stop()} className="rounded-full bg-[#0E2E1F] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50">Finalize track</button>}{areaHa !== null && <span className="text-xs font-bold">Estimate: {areaHa.toFixed(3)} ha</span>}</div>}
    {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-800">{error}</p>}
    {notice && <p role="status" className="mt-3 rounded-xl bg-[#E8F2EB] p-3 text-xs font-semibold text-[#1A7A4A]">{notice}</p>}
  </div>;
}
