import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, CircleAlert, LoaderCircle, MapPin, RefreshCw, RotateCcw, Send, X } from 'lucide-react';

const API = ((import.meta.env.DEV ? 'http://127.0.0.1:8793' : (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || ''))).replace(/\/+$/, '');
const classNames: Record<string, string> = { other: 'Other', tall_vegetation: 'Tall vegetation', grassland: 'Grassland', cropland: 'Cropland', built_up: 'Built-up area', bare_ground: 'Bare ground', water: 'Water' };
const classColors: Record<string, string> = { other: '#899187', tall_vegetation: '#14532D', grassland: '#B7E26B', cropland: '#2F7D4F', built_up: '#C47A3A', bare_ground: '#D7BFA0', water: '#83A9AC' };
const label = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
type Pin = { id: string; longitude: number; latitude: number; note: string; status: string; required: number };
type Analysis = { id: string; plot_id: string; farmer_name: string; farmer_phone: string | null; declared_crop: string; claimed_area_ha: number; community: string | null; clan: string | null; lga: string | null; agent_name: string | null; unique_agent_id: string | null; imagery_source: string | null; capture_date: string | null; status: string; review_state: string | null; quarantine_reason?: string | null; evidence: boolean; flags: any[] };

async function call(token: string, path: string, init: RequestInit = {}) {
  const headers = new Headers({ ...(token === '__cookie__' ? {} : { authorization: `Bearer ${token}` }), ...(init.body ? { 'content-type': 'application/json' } : {}), ...init.headers });
  if (token === '__cookie__' && ['POST','PUT','PATCH','DELETE'].includes((init.method || 'GET').toUpperCase())) headers.set('X-FAaaS-CSRF','1');
  const response = await fetch(`${API}${path}`, { ...init, ...(token === '__cookie__' ? { credentials: 'include' as const } : {}), headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || body.error || `Request failed (${response.status}).`);
  return body;
}

function coordinates(geometry: any): number[][] {
  const output: number[][] = [];
  const walk = (value: any) => { if (!Array.isArray(value)) return; if (value.length >= 2 && typeof value[0] === 'number' && typeof value[1] === 'number') output.push(value); else value.forEach(walk); };
  walk(geometry?.coordinates);
  return output;
}
function geometryParts(geometry: any): number[][][][] {
  if (geometry?.type === 'Polygon') return [geometry.coordinates || []];
  if (geometry?.type === 'MultiPolygon') return geometry.coordinates || [];
  return [];
}
function pathFor(parts: number[][][][], bounds: { minX: number; maxX: number; minY: number; maxY: number }) {
  const x = (lng: number) => 16 + ((lng - bounds.minX) / (bounds.maxX - bounds.minX || 1)) * 328;
  const y = (lat: number) => 204 - ((lat - bounds.minY) / (bounds.maxY - bounds.minY || 1)) * 188;
  return parts.flatMap(polygon => polygon.map(ring => ring.map((point, index) => `${index ? 'L' : 'M'} ${x(point[0])} ${y(point[1])}`).join(' ') + ' Z')).join(' ');
}

export default function GreenScapeReview({ token, onChanged }: { token: string; onChanged?: () => void }) {
  const [items, setItems] = useState<Analysis[]>([]);
  const [filters, setFilters] = useState({ status: '', review_state: '', clan: '', lga: '', agent_id: '', crop: '' });
  const [selectedId, setSelectedId] = useState('');
  const [detail, setDetail] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reason, setReason] = useState('');
  const [farmerSummary, setFarmerSummary] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [pinNote, setPinNote] = useState('');

  const loadList = useCallback(async () => {
    setBusy(true); setError('');
    try {
      const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => Boolean(value)));
      const result = await call(token, `/v1/plot-analyses${query.size ? `?${query}` : ''}`);
      setItems(result.analyses || []);
      if (selectedId && !(result.analyses || []).some((item: Analysis) => item.id === selectedId)) { setSelectedId(''); setDetail(null); }
    } catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not load farm picture checks.'); }
    finally { setBusy(false); }
  }, [token, filters, selectedId]);

  const loadDetail = useCallback(async (jobId: string) => {
    setBusy(true); setError('');
    try { const result = await call(token, `/v1/plot-analyses/${encodeURIComponent(jobId)}`); setDetail(result); setFarmerSummary(result.farmer_summary || ''); }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not load this farm picture check.'); }
    finally { setBusy(false); }
  }, [token]);

  useEffect(() => { void loadList(); }, [loadList]);
  useEffect(() => { if (selectedId) void loadDetail(selectedId); }, [selectedId, loadDetail]);

  const mapBounds = useMemo(() => {
    const points = [...coordinates(detail?.plot_geometry), ...coordinates(detail?.evidence?.polygons)];
    if (!points.length) return null;
    const xs = points.map(point => point[0]), ys = points.map(point => point[1]);
    const padX = Math.max((Math.max(...xs) - Math.min(...xs)) * 0.08, 0.00005), padY = Math.max((Math.max(...ys) - Math.min(...ys)) * 0.08, 0.00005);
    return { minX: Math.min(...xs) - padX, maxX: Math.max(...xs) + padX, minY: Math.min(...ys) - padY, maxY: Math.max(...ys) + padY };
  }, [detail]);
  const openPins = (detail?.pins || []).filter((pin: Pin) => pin.required && ['waiting','sent_back','checking'].includes(pin.status));

  async function decide(decision: 'accepted' | 'sent_back_to_agent') {
    if (!selectedId || !reason.trim()) { setError('Add a reason before saving the decision.'); return; }
    setBusy(true); setError('');
    try {
      await call(token, `/v1/plot-analyses/${selectedId}/review`, { method: 'POST', body: JSON.stringify({ decision, reason: reason.trim(), farmer_summary: farmerSummary.trim() || null }) });
      setReason(''); await Promise.all([loadList(), loadDetail(selectedId)]); onChanged?.();
    } catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not save the review decision.'); }
    finally { setBusy(false); }
  }
  async function addPin(event: React.MouseEvent<SVGSVGElement>) {
    if (!detail || detail.status !== 'completed' || !mapBounds) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 360;
    const y = (event.clientY - rect.top) / rect.height * 220;
    const longitude = mapBounds.minX + ((x - 16) / 328) * (mapBounds.maxX - mapBounds.minX);
    const latitude = mapBounds.minY + ((204 - y) / 188) * (mapBounds.maxY - mapBounds.minY);
    setBusy(true); setError('');
    try { await call(token, `/v1/plot-analyses/${selectedId}/pins`, { method: 'POST', body: JSON.stringify({ longitude, latitude, note: pinNote.trim() }) }); setPinNote(''); await Promise.all([loadDetail(selectedId), loadList()]); onChanged?.(); }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not add the correction pin.'); }
    finally { setBusy(false); }
  }
  async function updatePin(pin: Pin, status: string) {
    setBusy(true); setError('');
    try { await call(token, `/v1/plot-analyses/${selectedId}/pins/${pin.id}`, { method: 'PATCH', body: JSON.stringify({ status, note: pin.note }) }); await Promise.all([loadDetail(selectedId), loadList()]); onChanged?.(); }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not update the correction pin.'); }
    finally { setBusy(false); }
  }
  async function revealPhone() {
    setPhoneBusy(true); setError('');
    try { const result = await call(token, `/v1/plot-analyses/${selectedId}/farmer-contact`); setPhone(result.phone || 'No phone recorded'); }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not reveal the phone number.'); }
    finally { setPhoneBusy(false); }
  }
  async function retryQuarantined() {
    if (!reason.trim()) { setError('Add a reason before requesting a new run.'); return; }
    setBusy(true); setError('');
    try { const result = await call(token, `/v1/plot-analyses/${selectedId}/retry`, { method: 'POST', body: JSON.stringify({ reason: reason.trim() }) }); setReason(''); setSelectedId(result.job_id); await loadList(); onChanged?.(); }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not request a retry.'); }
    finally { setBusy(false); }
  }

  return <div className="grid gap-4 xl:grid-cols-[minmax(260px,.75fr)_minmax(0,1.6fr)]">
    <section className="min-w-0 rounded-2xl bg-white p-4 shadow-sm sm:p-5" aria-label="Farm picture check list">
      <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">LIVE FARM PICTURE CHECKS</p><h2 className="mt-1 text-xl font-extrabold">Main Office review</h2><p className="mt-1 text-sm text-[#65766B]">Model points. Agent confirms. Main Office decides.</p></div><button onClick={() => void loadList()} aria-label="Refresh farm picture checks" className="rounded-xl border border-[#DCE9DF] p-2.5"><RefreshCw size={17} /></button></div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-1"><label className="text-xs font-bold">Job status<select value={filters.status} onChange={event => setFilters({ ...filters, status: event.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-2.5 text-sm"><option value="">All jobs</option><option value="queued">Queued</option><option value="running">Running</option><option value="completed">Completed</option><option value="quarantined">Quarantined</option><option value="failed">Failed</option></select></label><label className="text-xs font-bold">Review state<select value={filters.review_state} onChange={event => setFilters({ ...filters, review_state: event.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-2.5 text-sm"><option value="">All states</option><option value="waiting_main_office">Waiting for Main Office</option><option value="sent_back_to_agent">Sent back to agent</option><option value="accepted">Accepted</option><option value="not_ready">Not ready</option></select></label><label className="text-xs font-bold">Clan<input value={filters.clan} onChange={event => setFilters({ ...filters, clan: event.target.value })} placeholder="Filter clan" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-2.5 text-sm" /></label><label className="text-xs font-bold">LGA<input value={filters.lga} onChange={event => setFilters({ ...filters, lga: event.target.value })} placeholder="Filter LGA" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-2.5 text-sm" /></label><label className="text-xs font-bold">Crop<input value={filters.crop} onChange={event => setFilters({ ...filters, crop: event.target.value })} placeholder="Filter crop" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-2.5 text-sm" /></label><label className="text-xs font-bold">Agent ID<input value={filters.agent_id} onChange={event => setFilters({ ...filters, agent_id: event.target.value })} placeholder="Filter agent ID" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-2.5 text-sm" /></label></div>
      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      <div className="mt-4 max-h-[70vh] space-y-2 overflow-y-auto pr-1">{busy && !items.length ? <p role="status" className="rounded-xl bg-[#F7FAF8] p-4 text-sm">Loading checks…</p> : items.length ? items.map(item => <button key={item.id} onClick={() => { setSelectedId(item.id); setPhone(''); }} className={`w-full rounded-xl border p-3 text-left ${selectedId === item.id ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#E4EBE5] hover:bg-[#F7FAF8]'}`}><span className="flex items-start justify-between gap-2"><b className="text-sm">{item.farmer_name}</b><small className="rounded-full bg-white px-2 py-1 text-[10px] font-extrabold">{item.status === 'running' ? 'checking' : item.review_state || item.status}</small></span><span className="mt-1 block text-xs text-[#65766B]">{item.declared_crop} · {item.claimed_area_ha} ha · {item.community || item.lga || 'Location not set'}</span><span className="mt-1 block text-[11px] text-[#65766B]">Agent {item.unique_agent_id || item.agent_name || 'not assigned'} · {item.imagery_source || 'imagery source not recorded'}</span>{item.status === 'quarantined' && <span className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-red-700"><CircleAlert size={13} /> Quarantined</span>}</button>) : <div className="rounded-xl border border-dashed border-[#B8CDBE] p-5 text-center text-sm text-[#65766B]">No farm picture checks match these filters.</div>}</div>
    </section>

    <section className="min-w-0 rounded-2xl bg-white p-4 shadow-sm sm:p-5" aria-label="Farm picture check detail">
      {!selectedId ? <div className="grid min-h-56 place-items-center text-center text-sm text-[#65766B]">Choose a farm picture check to review its evidence and history.</div> : !detail ? <div className="grid min-h-56 place-items-center"><LoaderCircle className="animate-spin text-[#1A7A4A]" /></div> : <>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">FARM PICTURE CHECK · LIVE</p><h2 className="mt-1 text-xl font-extrabold">{detail.farmer_name}</h2><p className="mt-1 text-sm text-[#65766B]">{detail.declared_crop} · {detail.claimed_area_ha} ha · {detail.community || detail.farmer_profile?.village || 'Location not set'}</p><p className="mt-1 text-xs text-[#65766B]">{detail.farmer_profile?.clan || ''} {detail.lga ? `· ${detail.lga}` : ''} · Agent {detail.unique_agent_id || detail.agent_name || 'not assigned'}</p></div><span className="rounded-full bg-[#E8F2EB] px-3 py-1.5 text-xs font-extrabold text-[#1A7A4A]">Job {detail.status} · Review {detail.review_state || 'not ready'}</span></div>
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-[#F7FAF8] p-3 text-xs"><span>Farmer phone: <b>{phone || detail.farmer_phone || 'Not recorded'}</b></span>{!phone && detail.farmer_phone && <button disabled={phoneBusy} onClick={() => void revealPhone()} className="rounded-full border border-[#DCE9DF] bg-white px-3 py-1.5 font-extrabold">{phoneBusy ? 'Loading…' : 'Show'}</button>}<span className="ml-auto">Imagery: <b>{detail.imagery_source || 'not recorded'}</b> · {detail.capture_date || detail.created_at?.slice(0,10)}</span></div>
        {detail.status === 'quarantined' ? <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4"><h3 className="font-extrabold text-red-900">Result quarantined</h3><p className="mt-1 text-sm text-red-800">The result did not pass identity or evidence checks. It is hidden from completed farm picture checks.</p><p className="mt-2 text-xs font-bold text-red-900">Reason code: {detail.quarantine_reason || 'result_validation_failed'}</p><label className="mt-3 block text-xs font-bold">Reason for a new run<textarea value={reason} onChange={event => setReason(event.target.value)} rows={2} maxLength={500} className="mt-1 w-full rounded-xl border border-red-200 bg-white p-3 text-sm" /></label><button disabled={busy || !reason.trim()} onClick={() => void retryQuarantined()} className="mt-2 inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2.5 text-sm font-extrabold text-white"><RotateCcw size={15} /> Request new run</button></div> : detail.status === 'completed' && detail.evidence ? <>
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(220px,.65fr)]"><div><div className="flex items-center justify-between gap-2"><h3 className="font-extrabold">Vegetation map</h3><span className="text-[11px] text-[#65766B]">Tap map to add a correction pin</span></div>{mapBounds ? <svg viewBox="0 0 360 220" role="img" aria-label="Plot boundary and GreenScape class polygons" onClick={event => void addPin(event)} className="mt-2 h-64 w-full cursor-crosshair rounded-xl border border-[#DCE9DF] bg-[#E8F2EB]"><path d={pathFor(geometryParts(detail.plot_geometry), mapBounds)} fill="none" stroke="#0E2E1F" strokeWidth="2.5" strokeDasharray="6 3" />{(detail.evidence.polygons?.features || []).map((feature: any, index: number) => { const kind = String(feature.properties?.class_name || feature.properties?.class || feature.properties?.label || 'other').toLowerCase().replaceAll(' ','_'); return <path key={index} d={pathFor(geometryParts(feature.geometry),mapBounds)} fill={classColors[kind] || classColors.other} fillOpacity=".68" stroke="white" strokeWidth=".8" />; })}{(detail.pins || []).map((pin: Pin) => { const x = 16 + ((pin.longitude - mapBounds.minX) / (mapBounds.maxX - mapBounds.minX || 1)) * 328; const y = 204 - ((pin.latitude - mapBounds.minY) / (mapBounds.maxY - mapBounds.minY || 1)) * 188; return <g key={pin.id}><circle cx={x} cy={y} r="6" fill="#D54A3A" stroke="white" strokeWidth="2" /><text x={x + 8} y={y - 7} fontSize="9" fontWeight="700" fill="#6B2119">{pin.status}</text></g>; })}</svg> : <p className="mt-2 rounded-xl bg-[#F7FAF8] p-4 text-sm">A valid plot boundary is not available for the map.</p>}
              <label className="mt-2 block text-xs font-bold">Pin note<input value={pinNote} onChange={event => setPinNote(event.target.value)} maxLength={500} placeholder="What should the agent check here?" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-2.5 text-sm" /></label><p className="mt-1 text-[11px] text-[#65766B]">Map is a schematic of stored GeoJSON coordinates; it does not establish a legal boundary.</p></div>
            <div><h3 className="font-extrabold">Class percentages</h3><div className="mt-2 space-y-2">{Object.entries(detail.evidence.class_summary || {}).map(([name, value]: [string, any]) => <div key={name} className="rounded-xl border border-[#E4EBE5] p-2.5"><div className="flex justify-between gap-2 text-xs"><span className="font-bold">{classNames[name] || label(name)}</span><b>{(Number(value.share) * 100).toFixed(1)}%</b></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EEF2EF]"><i className="block h-full" style={{ width: `${Math.max(0,Math.min(100,Number(value.share)*100))}%`, backgroundColor: classColors[name] || '#1A7A4A' }} /></div><small className="mt-1 block text-[10px] text-[#65766B]">Confidence {typeof value.mean_confidence === 'number' ? `${(value.mean_confidence * 100).toFixed(0)}%` : 'not available'}</small></div>)}</div><div className="mt-3 rounded-xl bg-[#F7FAF8] p-3 text-xs"><p>Analysed area <b>{detail.evidence.analysed_area_ha} ha</b></p><p className="mt-1">Difference from recorded area <b>{detail.evidence.area_variance_pct}%</b></p></div></div></div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2"><div><h3 className="font-extrabold">Correction pins</h3>{detail.pins?.length ? <div className="mt-2 space-y-2">{detail.pins.map((pin: Pin) => <article key={pin.id} className="rounded-xl border border-[#E4EBE5] p-3"><p className="text-sm font-bold">{pin.note || 'Spot to check'} <span className="ml-1 text-xs text-[#65766B]">· {pin.status}</span></p><p className="mt-1 text-[11px] text-[#65766B]">{pin.latitude.toFixed(5)}, {pin.longitude.toFixed(5)}</p>{pin.status !== 'resolved' && pin.status !== 'dismissed' && <div className="mt-2 flex gap-2"><button disabled={busy} onClick={() => void updatePin(pin,'resolved')} className="rounded-full border border-[#DCE9DF] px-3 py-1.5 text-xs font-bold">Resolve</button><button disabled={busy} onClick={() => void updatePin(pin,'dismissed')} className="rounded-full border border-[#DCE9DF] px-3 py-1.5 text-xs font-bold">Dismiss with reason</button></div>}</article>)}</div> : <p className="mt-2 text-sm text-[#65766B]">No correction pins. Tap the map to add a spot for an agent to check.</p>}</div><div><h3 className="font-extrabold">Decision history</h3>{detail.decisions?.length ? <ol className="mt-2 space-y-2">{detail.decisions.map((decision: any) => <li key={decision.id} className="rounded-xl bg-[#F7FAF8] p-3"><p className="text-sm font-bold">{label(decision.decision)} · {new Date(decision.created_at).toLocaleString()}</p><p className="mt-1 text-xs">{decision.reason}</p><p className="mt-1 text-[10px] text-[#65766B]">{decision.actor_role}</p></li>)}</ol> : <p className="mt-2 text-sm text-[#65766B]">No Main Office decision yet.</p>}</div></div>
          <details className="mt-4 rounded-xl border border-[#E4EBE5] p-3"><summary className="cursor-pointer text-sm font-extrabold">GreenScape technical detail</summary><p className="mt-2 break-all text-xs">Model {detail.model_version} · preprocessing {detail.preprocessing_version} · imagery hash {detail.imagery_hash}</p><p className="mt-1 text-xs">Flags: {(detail.evidence.flags || []).map((flag: any) => flag.code || label(String(flag))).join(', ') || 'none'}</p><div className="mt-2 flex flex-wrap gap-2">{Object.keys(detail.evidence.artifacts || {}).filter(name => ['pred_mask','confidence','polygons_geojson','evidence_json'].includes(name)).map(name => <a key={name} href={`${API}/v1/plot-analyses/${detail.id}/artifacts/${name}`} onClick={async event => { event.preventDefault(); try { const response = await fetch(`${API}/v1/plot-analyses/${detail.id}/artifacts/${name}`, { credentials: token === '__cookie__' ? 'include' : 'omit', headers: token === '__cookie__' ? {} : { authorization: `Bearer ${token}` } }); if (!response.ok) throw new Error('Download failed.'); const url = URL.createObjectURL(await response.blob()); const link = document.createElement('a'); link.href = url; link.download = `${name}-${detail.id}`; link.click(); URL.revokeObjectURL(url); } catch { setError('Could not download this artifact.'); } }} className="rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-bold">Download {label(name)}</a>)}</div></details>
          <label className="mt-4 block text-xs font-bold">Decision reason<textarea value={reason} onChange={event => setReason(event.target.value)} rows={2} maxLength={500} placeholder="Required for accept or send back" className="mt-1 w-full rounded-xl border border-[#DCE9DF] p-3 text-sm" /></label><label className="mt-2 block text-xs font-bold">Plain update for Main Office or assigned agent to relay<textarea value={farmerSummary} onChange={event => setFarmerSummary(event.target.value)} rows={2} maxLength={500} placeholder="Optional. This is stored for staff to relay; it is not sent automatically." className="mt-1 w-full rounded-xl border border-[#DCE9DF] p-3 text-sm" /></label><div className="mt-3 flex flex-wrap gap-2"><button disabled={busy || openPins.length > 0 || detail.review_state === 'accepted' || !reason.trim()} onClick={() => void decide('accepted')} className="inline-flex items-center gap-2 rounded-full bg-[#1A7A4A] px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-50"><Check size={15} /> Accept farm picture check</button><button disabled={busy || detail.review_state === 'accepted' || !reason.trim()} onClick={() => void decide('sent_back_to_agent')} className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-extrabold text-red-800 disabled:opacity-50"><Send size={15} /> Send back to agent</button><button onClick={() => { setSelectedId(''); setDetail(null); }} className="inline-flex items-center gap-2 rounded-full border border-[#DCE9DF] px-4 py-2.5 text-sm font-bold"><X size={15} /> Close detail</button></div>{openPins.length > 0 && <p className="mt-2 text-xs font-bold text-[#745900]">Resolve or dismiss all required correction pins before accepting.</p>}
        </> : <div className="mt-4 rounded-xl bg-[#F7FAF8] p-4 text-sm"><p className="font-bold">{detail.status === 'running' || detail.status === 'queued' ? 'GreenScape is checking this imagery.' : detail.status === 'failed' ? 'The model job failed. Review the technical status before retrying.' : 'Evidence is not ready for Main Office review.'}</p>{detail.error && <p className="mt-2 text-red-700">{detail.error}</p>}</div>}
      </>}
    </section>
  </div>;
}
