import React, { useEffect, useState } from 'react';

const API = (import.meta.env.DEV ? 'http://127.0.0.1:8793' : (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || '')).replace(/\/+$/, '');
const card = 'rounded-3xl border border-[#DCE9DF] bg-white p-5 shadow-sm';
const field = 'mt-1 box-border w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-2.5 text-sm';
type Pin = { id: string; longitude: number; latitude: number; label: string; label_source: string; captured_at: string };
type FileRecord = { id: string; category: string; byte_size: number; content_type: string; status: string };
type EvidencePackage = { id: string; visit_id: string; farmer_id: string; farmer_name: string; farmer_community: string; plot_id: string; plot_community: string; declared_crop: string; agent_name: string; unique_agent_id: string; version: number; status: string; note: string; submission_exception: string | null; polygon_status: string; area_estimate_ha: number | null; walked_area_ha?: number | null; area_method: string | null; class_percentages_json: string | null; overlap_area_m2?: number | null; overlap_ratio?: number | null; spatial_warning?: string | null; pins: Pin[]; files: FileRecord[] };
type WorkOptions = { agents: Array<{ id: string; name: string; unique_agent_id: string; community: string }>; farmers: Array<{ id: string; agent_id: string; name: string; community: string }>; plots: Array<{ id: string; farmer_id: string; agent_id: string; declared_crop: string; community: string }> };
type QuarantinedMessage = { id: string; message_type: string; status: string; retry_count: number; error_code: string | null; received_at: string; package_id: string | null; agent_name: string | null; unique_agent_id: string | null };

function EvidencePhoto({ item, packageId }: { item: FileRecord; packageId: string }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true, objectUrl = '';
    fetch(`${API}/v1/hq/evidence-packages/${encodeURIComponent(packageId)}/files/${encodeURIComponent(item.id)}`, { credentials: 'include' })
      .then(async response => { if (!response.ok) throw new Error(`Photo unavailable (${response.status}).`); objectUrl = URL.createObjectURL(await response.blob()); if (active) setUrl(objectUrl); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'Photo unavailable.'); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [item.id, packageId]);
  return <figure className="rounded-2xl bg-[#F3F7F3] p-2">{url ? <img src={url} alt={`${item.category} field evidence`} className="max-h-64 w-full rounded-xl object-contain" /> : <div className="grid h-32 place-items-center text-xs text-[#65766B]">{error || 'Loading protected photo…'}</div>}<figcaption className="px-1 py-2 text-xs font-bold">{item.category.toUpperCase()} · {(item.byte_size / 1024 / 1024).toFixed(1)} MB</figcaption></figure>;
}

export default function HQEvidenceReview() {
  const [packages, setPackages] = useState<EvidencePackage[]>([]);
  const [jobs, setJobs] = useState<Array<{ id: string; plot_id: string; status: string; analysed_area_ha?: number; model_version?: string }>>([]);
  const [selectedJobs, setSelectedJobs] = useState<Record<string,string>>({});
  const [options, setOptions] = useState<WorkOptions>({ agents: [], farmers: [], plots: [] });
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [quarantine, setQuarantine] = useState<QuarantinedMessage[]>([]);
  const [taskForm, setTaskForm] = useState({ agent_id: '', farmer_id: '', plot_id: '', task_type: 'farm_walk', due_date: new Date(Date.now() + 86400000).toISOString().slice(0,10), detail: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [pinReasons, setPinReasons] = useState<Record<string, string>>({});
  const [nextTypes, setNextTypes] = useState<Record<string, string>>({});
  const [dueDates, setDueDates] = useState<Record<string, string>>({});

  async function request(url: string, method = 'GET', body?: unknown) {
    const response = await fetch(`${API}${url}`, { method, credentials: 'include', headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(method !== 'GET' ? { 'X-FAaaS-CSRF': '1' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || result.error || (result.spatial_warning ? `${result.spatial_warning} (${Math.round(Number(result.overlap_ratio) * 100)}% overlap).` : `Request failed (${response.status}).`));
    return result;
  }

  async function refresh() {
    setBusy(true); setError('');
    try { const [result,analysis,workOptions,flagResult,quarantineResult] = await Promise.all([request('/v1/hq/evidence-packages'),request('/v1/plot-analyses'),request('/v1/hq/field-work-options'),request('/v1/hq/feature-flags'),request('/v1/hq/whatsapp-quarantine')]); setPackages(result.packages || []); setJobs(analysis.analyses || []); setOptions(workOptions); setFlags(flagResult.flags || {}); setQuarantine(quarantineResult.messages || []); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not load submitted field evidence.'); }
    finally { setBusy(false); }
  }
  useEffect(() => { void refresh(); }, []);

  async function relabel(pkg: EvidencePackage, pin: Pin, label: string) {
    setError(''); setNotice('');
    const reason = pinReasons[pin.id]?.trim() || '';
    if (reason.length < 10) { setError('Enter a Main Office correction reason of at least 10 characters.'); return; }
    try { await request(`/v1/field-visits/${encodeURIComponent(pkg.visit_id)}/location-pins/${encodeURIComponent(pin.id)}/label`, 'PATCH', { label, reason }); setNotice('Location label saved and audited.'); await refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update the location label.'); }
  }
  async function review(pkg: EvidencePackage, decision: 'accept' | 'send_back') {
    setError(''); setNotice('');
    try {
      const body = decision === 'accept' ? { decision, next_task_type: nextTypes[pkg.id] || 'growth_check', next_task_due: dueDates[pkg.id] || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) } : { decision, reason: reasons[pkg.id] || '' };
      const result = await request(`/v1/hq/evidence-packages/${encodeURIComponent(pkg.id)}/review`, 'POST', body);
      const delivery = result.notification === 'queued' ? 'Agent WhatsApp notice queued.' : result.notification === 'sent' ? 'Agent WhatsApp notice sent.' : result.notification === 'template_required' ? 'WhatsApp notice is pending an approved outside-window template.' : result.notification === 'disabled' ? 'WhatsApp notice was not sent; notification is disabled or the agent is not linked.' : 'WhatsApp notice delivery failed; check Operations.';
      setNotice(decision === 'accept' ? `Evidence accepted. Farm Record Card updated and next task ${result.next_task_ref} assigned. ${delivery}` : `Evidence sent back with a correction task. ${delivery}`);
      await refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save the Main Office decision.'); }
  }
  async function manualEstimate(pkg: EvidencePackage) {
    setError(''); setNotice('');
    const area = window.prompt('Reviewed plot area estimate in hectares');
    if (!area) return;
    const method = window.prompt('Area method (for example: field tape estimate)');
    const reason = window.prompt('Reason for recording this manual estimate');
    if (!method || !reason) return;
    try { await request(`/v1/hq/evidence-packages/${encodeURIComponent(pkg.id)}/manual-estimate`, 'POST', { area_estimate_ha: Number(area), area_method: method, reason }); setNotice('Manual estimate recorded with its method and reason.'); await refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save the manual estimate.'); }
  }
  async function linkModel(pkg: EvidencePackage) {
    const jobId = selectedJobs[pkg.id];
    if (!jobId) return;
    setError(''); setNotice('');
    try { const result = await request(`/v1/hq/evidence-packages/${encodeURIComponent(pkg.id)}/link-model-job`, 'POST', { job_id: jobId, package_version: pkg.version }); setNotice(result.spatial_warning ? `GreenScape result linked with warning: ${result.spatial_warning} (${Math.round(Number(result.overlap_ratio) * 100)}% overlap).` : `GreenScape result linked as ${result.polygon_status}.`); await refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not link the GreenScape result.'); await refresh(); }
  }
  async function assignTask(event: React.FormEvent) {
    event.preventDefault(); setError(''); setNotice('');
    try { const result = await request('/v1/hq/field-tasks','POST',taskForm); setNotice(`Field task assigned: ${result.task.title}. The agent can now see it in WhatsApp MENU.`); setTaskForm(current => ({ ...current, farmer_id: '', plot_id: '', detail: '' })); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not assign the field task.'); }
  }
  async function toggleFlag(name: string) {
    setError(''); setNotice('');
    try { const result = await request(`/v1/hq/feature-flags/${encodeURIComponent(name)}`,'PATCH',{ enabled: !flags[name] }); setFlags(current => ({ ...current, [name]: result.enabled })); setNotice(`${name.replaceAll('_',' ')} ${result.enabled ? 'enabled' : 'paused'}.`); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update the feature flag.'); }
  }
  async function resolveQuarantine(item: QuarantinedMessage, action: 'retry' | 'discard') {
    const reason = window.prompt(action === 'retry' ? 'Reason for retrying this WhatsApp message' : 'Reason for discarding this WhatsApp message');
    if (!reason) return;
    setError(''); setNotice('');
    try { await request(`/v1/hq/whatsapp-quarantine/${encodeURIComponent(item.id)}/${action}`,'POST',{ reason }); setNotice(action === 'retry' ? 'Message queued for a controlled retry.' : 'Message discarded and audit recorded.'); await refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update the quarantined message.'); }
  }
  const eligibleFarmers = options.farmers.filter(farmer => farmer.agent_id === taskForm.agent_id);
  const eligiblePlots = options.plots.filter(plot => plot.agent_id === taskForm.agent_id && plot.farmer_id === taskForm.farmer_id);

  return <section className="space-y-4" aria-labelledby="hq-evidence-heading">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="hq-evidence-heading" className="font-display text-2xl font-black">Agent field evidence</h2><p className="mt-1 text-sm text-[#65766B]">Review private photos and location pins. Only accepted evidence updates the Farm Record Card.</p></div><button disabled={busy} onClick={() => void refresh()} className="rounded-full border border-[#DCE9DF] bg-white px-4 py-2.5 text-sm font-bold">{busy ? 'Refreshing…' : 'Refresh queue'}</button></div>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}{notice && <p role="status" className="rounded-xl bg-[#E8F2EB] p-3 text-sm font-bold text-[#1A7A4A]">{notice}</p>}
    <article className={card}><h3 className="font-display text-lg font-extrabold">Intake controls</h3><p className="mt-1 text-sm text-[#65766B]">These controls are checked by the API. Pausing intake leaves the homepage and already saved evidence available.</p><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[['PUBLIC_FARMER_APPLICATIONS_ENABLED','Public farmer applications'],['PUBLIC_AGENT_APPLICATIONS_ENABLED','Public agent applications'],['WAITLIST_ENABLED','Waitlist'],['AGENT_WHATSAPP_INTAKE_ENABLED','Agent WhatsApp'],['EVIDENCE_SUBMISSION_ENABLED','Evidence submission'],['GREENSCAPE_JOBS_ENABLED','GreenScape jobs'],['BUYER_BATCH_RELEASE_ENABLED','Bulk buyer release'],['FAC_OPERATIONS_ENABLED','FAC onboarding and portal'],['BOA_PAYMENTS_ENABLED','FAC payment records'],['PERFORMANCE_REVIEW_ENABLED','Performance reviews'],['ZOHO_SYNC_ENABLED','Zoho sync'],['NOTIFICATIONS_ENABLED','Notifications']].map(([name,label]) => <button key={name} onClick={() => void toggleFlag(name)} className={`rounded-xl border px-3 py-3 text-left text-sm font-extrabold ${flags[name] ? 'border-[#1A7A4A] bg-[#E8F2EB] text-[#1A7A4A]' : 'border-[#E2E8E2] bg-[#F7F8F5] text-[#65766B]'}`}><span className="block text-[10px] uppercase tracking-wider">{flags[name] ? 'Enabled' : 'Paused'}</span>{label}</button>)}</div><p className="mt-2 text-xs text-[#65766B]">Payment records use manual entry or CSV until an official BOA API contract is provided. Performance and payment workflows have separate switches. Enabling payment records does not move money or connect to BOA.</p></article>
    <article className={card}><h3 className="font-display text-lg font-extrabold">WhatsApp quarantine</h3><p className="mt-1 text-sm text-[#65766B]">Failed or invalid media stays out of farmer records until Main Office retries or discards it.</p>{quarantine.length ? <div className="mt-3 divide-y">{quarantine.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-bold">{item.agent_name || 'Unmatched number'} {item.unique_agent_id ? `· ${item.unique_agent_id}` : ''} · {item.message_type}</p><p className="mt-1 text-xs text-[#65766B]">{item.error_code || item.status} · attempts {item.retry_count} · {new Date(item.received_at).toLocaleString()}</p></div>{item.error_code !== 'discarded_by_hq' && <div className="flex gap-2"><button onClick={() => void resolveQuarantine(item,'retry')} className="rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-bold">Retry</button><button onClick={() => void resolveQuarantine(item,'discard')} className="rounded-full border border-red-200 px-3 py-2 text-xs font-bold text-red-800">Discard</button></div>}</div>)}</div> : <p className="mt-3 text-sm text-[#65766B]">No quarantined WhatsApp messages.</p>}</article>
    <form onSubmit={assignTask} className={card}><h3 className="font-display text-lg font-extrabold">Assign a scoped field task</h3><p className="mt-1 text-sm text-[#65766B]">WhatsApp only lists tasks bound to an active farmer and plot assigned to that agent.</p><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><label className="text-xs font-extrabold">Agent<select required value={taskForm.agent_id} onChange={event => setTaskForm(current => ({ ...current, agent_id: event.target.value, farmer_id: '', plot_id: '' }))} className={field}><option value="">Choose agent</option>{options.agents.map(agent => <option value={agent.id} key={agent.id}>{agent.name} · {agent.unique_agent_id}</option>)}</select></label><label className="text-xs font-extrabold">Assigned farmer<select required value={taskForm.farmer_id} onChange={event => setTaskForm(current => ({ ...current, farmer_id: event.target.value, plot_id: '' }))} className={field}><option value="">Choose farmer</option>{eligibleFarmers.map(farmer => <option value={farmer.id} key={farmer.id}>{farmer.name} · {farmer.community || 'Community not recorded'}</option>)}</select></label><label className="text-xs font-extrabold">Plot<select required value={taskForm.plot_id} onChange={event => setTaskForm(current => ({ ...current, plot_id: event.target.value }))} className={field}><option value="">Choose plot</option>{eligiblePlots.map(plot => <option value={plot.id} key={plot.id}>{plot.declared_crop} · {plot.community || 'Community not recorded'}</option>)}</select></label><label className="text-xs font-extrabold">Task type<select value={taskForm.task_type} onChange={event => setTaskForm(current => ({ ...current, task_type: event.target.value }))} className={field}><option value="farm_walk">Farm walk</option><option value="planting_check">Planting check</option><option value="growth_check">Growth check</option><option value="harvest_readiness">Harvest readiness</option><option value="support_follow_up">Support follow-up</option><option value="payment_explanation">Payment explanation</option></select></label><label className="text-xs font-extrabold">Due date<input required type="date" value={taskForm.due_date} onChange={event => setTaskForm(current => ({ ...current, due_date: event.target.value }))} className={field} /></label><label className="text-xs font-extrabold">Task note<input value={taskForm.detail} onChange={event => setTaskForm(current => ({ ...current, detail: event.target.value }))} className={field} maxLength={500} /></label></div><button disabled={busy} className="mt-3 rounded-full bg-[#1A7A4A] px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-50">Assign task</button></form>
    {!busy && !error && packages.length === 0 && <p className={`${card} border-dashed text-sm text-[#65766B]`}>No submitted field evidence is waiting for review.</p>}
    {packages.map(pkg => <article className={card} key={pkg.id}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-extrabold tracking-wider text-[#1A7A4A]">{pkg.id} · VERSION {pkg.version} · {pkg.status.replaceAll('_',' ')}</p><h3 className="mt-1 font-display text-xl font-extrabold">{pkg.farmer_name} · {pkg.declared_crop}</h3><p className="mt-1 text-sm text-[#65766B]">{pkg.plot_community || pkg.farmer_community} · Agent {pkg.agent_name} ({pkg.unique_agent_id})</p></div><span className="rounded-full bg-[#F2F7F3] px-3 py-1 text-xs font-bold">{pkg.polygon_status.replaceAll('_',' ')}</span></div>
      <p className="mt-4 whitespace-pre-wrap text-sm">{pkg.note || 'No field note recorded.'}</p>{pkg.submission_exception && <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm">Agent requested review: {pkg.submission_exception}</p>}
      {pkg.status === 'submitted' || pkg.status === 'in_review' ? <div className="mt-3 flex flex-wrap items-end gap-2"><label className="min-w-64 flex-1 text-xs font-extrabold">Link completed GeoTIFF analysis for this plot<select value={selectedJobs[pkg.id] || ''} onChange={event => setSelectedJobs(current => ({ ...current, [pkg.id]: event.target.value }))} className={field}><option value="">Choose completed GreenScape job</option>{jobs.filter(job => job.plot_id === pkg.plot_id && job.status === 'completed').map(job => <option key={job.id} value={job.id}>{job.id} · {job.model_version || 'GreenScape'} · {job.analysed_area_ha ?? 'area pending'} ha</option>)}</select></label><button disabled={!selectedJobs[pkg.id]} onClick={() => void linkModel(pkg)} className="rounded-full border border-[#DCE9DF] px-4 py-2.5 text-sm font-bold disabled:opacity-50">Link GreenScape output</button></div> : null}
      {pkg.area_estimate_ha !== null && <p className="mt-2 text-sm font-bold">Reviewed plot area estimate: {Number(pkg.area_estimate_ha).toFixed(3)} ha · {pkg.area_method || pkg.polygon_status}</p>}
      {pkg.spatial_warning && <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm font-bold">Spatial mismatch: {Math.round(Number(pkg.overlap_ratio || 0) * 100)}% overlap. The model polygon remains separate from the walked boundary.</p>}
      {pkg.walked_area_ha !== null && pkg.walked_area_ha !== undefined && pkg.polygon_status === 'combined_reviewed' && <p className="mt-1 text-sm">Walked boundary estimate: {Number(pkg.walked_area_ha).toFixed(3)} ha. GreenScape class percentages come from the GeoTIFF model run; the walked track remains field context.</p>}
      {pkg.class_percentages_json && <details className="mt-3"><summary className="cursor-pointer text-sm font-bold">Class percentages</summary><pre className="mt-2 overflow-auto rounded-xl bg-[#F3F7F3] p-3 text-xs">{JSON.stringify(JSON.parse(pkg.class_percentages_json), null, 2)}</pre></details>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{pkg.files.map(file => <EvidencePhoto key={file.id} item={file} packageId={pkg.id} />)}</div>
      {!!pkg.pins.length && <div className="mt-4"><h4 className="text-sm font-extrabold">Saved location pins</h4><div className="mt-2 grid gap-2 sm:grid-cols-2">{pkg.pins.map(pin => <div className="rounded-xl bg-[#F3F7F3] p-3" key={pin.id}><p className="text-xs font-bold">{Number(pin.latitude).toFixed(5)}, {Number(pin.longitude).toFixed(5)} · {pin.label_source}</p><label className="mt-2 block text-xs font-bold">Pin label<select value={pin.label} onChange={event => void relabel(pkg,pin,event.target.value)} className={field}><option value="centre">CENTRE</option><option value="boundary">BOUNDARY</option><option value="issue">ISSUE</option></select></label><label className="mt-2 block text-xs font-bold">Correction reason<textarea value={pinReasons[pin.id] || ''} onChange={event => setPinReasons(current => ({ ...current, [pin.id]: event.target.value }))} className={field} rows={2} maxLength={500} /></label></div>)}</div></div>}
      {pkg.status === 'submitted' || pkg.status === 'in_review' ? <div className="mt-5 grid gap-4 border-t border-[#E5ECE6] pt-4 lg:grid-cols-2"><div><label className="block text-xs font-extrabold">Correction reason<textarea value={reasons[pkg.id] || ''} onChange={event => setReasons(current => ({ ...current, [pkg.id]: event.target.value }))} className={field} rows={3} /></label><button onClick={() => void review(pkg,'send_back')} className="mt-2 rounded-full border border-amber-300 px-4 py-2.5 text-sm font-extrabold text-amber-900">Send back for correction</button></div><div><div className="grid gap-2 sm:grid-cols-2"><label className="text-xs font-extrabold">Next task<select value={nextTypes[pkg.id] || 'growth_check'} onChange={event => setNextTypes(current => ({ ...current, [pkg.id]: event.target.value }))} className={field}><option value="planting_check">Planting check</option><option value="growth_check">Growth check</option><option value="harvest_readiness">Harvest readiness</option><option value="support_follow_up">Support follow-up</option></select></label><label className="text-xs font-extrabold">Due date<input type="date" value={dueDates[pkg.id] || new Date(Date.now() + 7 * 86400000).toISOString().slice(0,10)} onChange={event => setDueDates(current => ({ ...current, [pkg.id]: event.target.value }))} className={field} /></label></div><div className="mt-2 flex flex-wrap gap-2"><button onClick={() => void review(pkg,'accept')} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-sm font-extrabold text-white">Accept and update Farm Record Card</button>{pkg.polygon_status === 'not_measured' && <button onClick={() => void manualEstimate(pkg)} className="rounded-full border border-[#DCE9DF] px-4 py-2.5 text-sm font-bold">Record manual estimate</button>}</div></div></div> : null}
    </article>)}
  </section>;
}
