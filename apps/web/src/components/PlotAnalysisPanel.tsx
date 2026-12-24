import { useEffect, useMemo, useState, type FormEvent } from 'react';

type Row<T> = { id: string; value: T };
type Farmer = { name: string; crop?: string; agentId?: string; agentName?: string; assignedAgent?: string };
type Plot = { farmer: string; farmerId?: string; crop?: string; areaHa?: number; claimedHa?: number };
type Agent = { name: string; agentId?: string };
const API = ((import.meta.env.DEV ? 'http://127.0.0.1:8793' : (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || ''))).replace(/\/+$/, '');

async function request(path: string, init: RequestInit = {}, cookieAuth = false) {
  const token = cookieAuth ? '' : (sessionStorage.getItem('faaas_session') ?? '');
  const headers = new Headers({ ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.body ? { 'content-type': 'application/json' } : {}), ...init.headers });
  if (cookieAuth && ['POST','PUT','PATCH','DELETE'].includes((init.method || 'GET').toUpperCase())) headers.set('X-FAaaS-CSRF','1');
  const response = await fetch(`${API}${path}`, { ...init, ...(cookieAuth ? { credentials: 'include' as const } : {}), headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || body.error || `Request failed (${response.status})`);
  return body;
}

export default function PlotAnalysisPanel({ onClose, agentMode = false, cookieAuth = false }: { onClose: () => void; agentMode?: boolean; cookieAuth?: boolean }) {
  const useCookieAuth = agentMode || cookieAuth;
  const [farmers, setFarmers] = useState<Row<Farmer>[]>([]);
  const [plots, setPlots] = useState<Row<Plot>[]>([]);
  const [agents, setAgents] = useState<Row<Agent>[]>([]);
  const [plotId, setPlotId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [tileId, setTileId] = useState('');
  const [sourceType, setSourceType] = useState('drone_geotiff');
  const [captureDate, setCaptureDate] = useState(new Date().toISOString().slice(0, 10));
  const [crs, setCrs] = useState('');
  const [gsd, setGsd] = useState('');
  const [nodata, setNodata] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [jobId, setJobId] = useState('');
  const [job, setJob] = useState<any>(null);

  useEffect(() => {
    if (agentMode) {
      request('/agent/dashboard', {}, true).then((dashboard:any)=>{
        setFarmers((dashboard.farmers||[]).map((farmer:any)=>({id:farmer.id,value:{name:farmer.name,agentId:dashboard.agent.unique_agent_id,agentName:dashboard.agent.name,...farmer}})));
        setPlots((dashboard.plots||[]).map((plot:any)=>({id:plot.id,value:{farmer:plot.farmer_name,crop:plot.crop,claimedHa:plot.claimed_area_ha,areaHa:plot.claimed_area_ha,points:plot.profile?.points||[]}})));
        setAgents([{id:dashboard.agent.id,value:{name:dashboard.agent.name,agentId:dashboard.agent.unique_agent_id}}]);
      }).catch(reason=>setError(reason instanceof Error?reason.message:'Unable to load your assigned plots.'));
      return;
    }
    Promise.all(['farmers', 'farmlands', 'agents'].map(collection => request('/actions', { method: 'POST', body: JSON.stringify({ action: 'records.list', args: { collection } }) })))
      .then(([f, p, a]) => { setFarmers(f.data.records); setPlots(p.data.records); setAgents(a.data.records); })
      .catch(reason => setError(reason instanceof Error ? reason.message : 'Unable to load plot records.'));
  }, [agentMode]);
  useEffect(() => {
    if (!jobId) return;
    let alive = true;
    const poll = async () => {
      try {
        const current = await request(`/v1/plot-analyses/${encodeURIComponent(jobId)}`, {}, useCookieAuth);
        if (!alive) return;
        setJob(current);
        setStatus(current.status === 'running' ? 'checking' : current.status);
        if (current.status === 'completed' || current.status === 'failed' || current.status === 'quarantined') setJob(current);
      } catch (reason) { if (alive) setError(reason instanceof Error ? reason.message : 'Unable to check job status.'); }
    };
    void poll();
    const timer = window.setInterval(() => { if (job?.status !== 'completed' && job?.status !== 'failed') void poll(); }, 4000);
    return () => { alive = false; window.clearInterval(timer); };
  }, [jobId, job?.status, useCookieAuth]);

  const selectedPlot = plots.find(plot => plot.id === plotId);
  const selectedFarmer = useMemo(() => selectedPlot ? farmers.find(f => f.id === selectedPlot.value.farmerId) ?? farmers.find(f => f.value.name === selectedPlot.value.farmer) : undefined, [farmers, selectedPlot]);
  const selectedAgent = selectedFarmer ? agents.find(a => a.value.agentId === selectedFarmer.value.agentId || a.value.name === (selectedFarmer.value.assignedAgent || selectedFarmer.value.agentName)) : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true); setStatus('Uploading GeoTIFF to R2…'); setJob(null); setJobId('');
    try {
      if (!selectedPlot || !selectedFarmer || !selectedAgent) throw new Error('This plot needs a saved farmer and assigned agent before analysis.');
      if (!file || !/\.tiff?$/i.test(file.name)) throw new Error('Choose an RGB GeoTIFF (.tif or .tiff).');
      const upload = await request('/v1/uploads/presign', { method: 'POST', body: JSON.stringify({ farmer_id: selectedFarmer.id, filename: file.name, size_bytes: file.size }) }, useCookieAuth);
      const put = await fetch(upload.upload_url, { method: 'PUT', body: file, headers: { 'content-type': 'application/octet-stream' } });
      if (!put.ok) throw new Error(`R2 upload failed (HTTP ${put.status}). Check the bucket CORS setup and try again.`);
      setStatus('Queueing GreenScape analysis…');
      const points = (selectedPlot.value as any).points ?? [];
      if (points.length < 3) throw new Error('The saved plot does not contain a valid GPS boundary. Record at least three GPS corners first.');
      const coords = points.map((point: any) => [Number(point.lng), Number(point.lat)]);
      if (coords[0][0] !== coords.at(-1)[0] || coords[0][1] !== coords.at(-1)[1]) coords.push(coords[0]);
      const area = Number(selectedPlot.value.areaHa || selectedPlot.value.claimedHa || 0);
      const body = {
        farmer_id: selectedFarmer.id, plot_id: selectedPlot.id, agent_id: selectedAgent.id,
        declared_crop: selectedPlot.value.crop || selectedFarmer.value.crop || 'unspecified', claimed_area_ha: area,
        imagery: { tile_id: tileId.trim(), r2_key: upload.key, source: sourceType, source_type: sourceType, capture_date: captureDate, crs: crs.trim(), gsd_m: Number(gsd), band_order: [1, 2, 3], nodata: nodata === '' ? null : Number(nodata) },
        plot_geometry: { type: 'Polygon', coordinates: [coords] }, plot_geometry_crs: 'EPSG:4326'
      };
      const result = await request('/v1/plot-analyses', { method: 'POST', headers: { 'Idempotency-Key': `web-${crypto.randomUUID()}` }, body: JSON.stringify(body) }, useCookieAuth);
      setJobId(result.job_id); setJob(result); setStatus(result.status);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to submit plot analysis.'); setStatus(''); }
    finally { setBusy(false); }
  }

  return <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/50 px-3 py-5 sm:grid sm:place-items-center"><section role="dialog" aria-modal="true" aria-labelledby="plot-analysis-title" className="mx-auto w-full max-w-2xl rounded-3xl bg-white p-5 shadow-2xl sm:p-7"><header className="flex items-start justify-between gap-4"><div><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">GREENSCAPE · LIVE MODEL</p><h2 id="plot-analysis-title" className="mt-1 text-xl font-extrabold">Start a farm picture check</h2><p className="mt-1 text-sm text-[#5A6E63]">Upload RGB GeoTIFF imagery for an authorized plot, then track the check.</p></div><button type="button" onClick={onClose} className="rounded-full bg-[#EEF2EF] px-4 py-2 font-bold">Close</button></header>
    <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-bold sm:col-span-2">Saved plot<select required value={plotId} onChange={e => setPlotId(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option value="">Choose a farmer plot</option>{plots.map(row => <option key={row.id} value={row.id}>{row.value.farmer} — {row.value.crop || 'crop not set'} — {row.value.areaHa || row.value.claimedHa || '?'} ha</option>)}</select></label>
      <label className="text-sm font-bold sm:col-span-2">RGB GeoTIFF<input required type="file" accept=".tif,.tiff,image/tiff" onChange={e => { const picked = e.target.files?.[0] ?? null; setFile(picked); if (picked && !tileId) setTileId(picked.name.replace(/\.tiff?$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_')); }} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
      <label className="text-sm font-bold">Imagery source<select value={sourceType} onChange={e => setSourceType(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option value="drone_geotiff">Drone GeoTIFF</option><option value="satellite_tile">Satellite tile</option><option value="manual_upload">Manual upload</option></select></label>
      <label className="text-sm font-bold">Tile ID<input required value={tileId} onChange={e => setTileId(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
      <label className="text-sm font-bold">Capture date<input required type="date" value={captureDate} onChange={e => setCaptureDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
      <label className="text-sm font-bold">Image CRS<input required placeholder="e.g. EPSG:32632" value={crs} onChange={e => setCrs(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
      <label className="text-sm font-bold">GSD in metres<input required type="number" min="0.001" step="0.001" value={gsd} onChange={e => setGsd(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
      <label className="text-sm font-bold">Nodata value<input type="number" value={nodata} onChange={e => setNodata(e.target.value)} placeholder="Optional" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
      <p className="rounded-xl bg-[#F7FAF8] p-3 text-xs leading-relaxed text-[#5A6E63] sm:col-span-2">The pipeline expects RGB bands 1, 2, 3. Confirm the CRS, GSD, and nodata against the GeoTIFF metadata. Large files upload directly to R2. The saved, field-verified boundary is used for analysis; postcode data is only a location reference.</p>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800 sm:col-span-2">{error}</p>}
      {status && <div role="status" className={`rounded-xl p-3 text-sm font-bold sm:col-span-2 ${status === 'quarantined' || status === 'failed' ? 'bg-red-50 text-red-900' : 'bg-[#E8F2EB] text-[#0E2E1F]'}`}><p>Farm picture check {status} {jobId ? `· Job ${jobId}` : ''}</p>{job?.error && <p className="mt-1">{job.error}</p>}{job?.quarantine_reason && <p className="mt-1">Quarantine reason: {job.quarantine_reason}</p>}{job?.evidence && <p className="mt-1 text-xs font-normal">Evidence is ready for Main Office review. The model result does not approve the farm record.</p>}</div>}
      <button disabled={busy || status === 'queued' || status === 'processing'} className="rounded-xl bg-[#1A7A4A] px-5 py-3.5 font-extrabold text-white disabled:opacity-60 sm:col-span-2">{busy ? 'Please wait…' : jobId ? 'Submit another analysis' : 'Upload and analyse plot'}</button>
    </form>
  </section></div>;
}
