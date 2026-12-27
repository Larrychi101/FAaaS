import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, Building2, CheckCircle2, ClipboardList, Download, Handshake, Leaf, LogOut, MapPinned, Menu, PanelLeftClose, PanelLeftOpen, Plus, RefreshCw, Search, Users, Wallet, X } from 'lucide-react';
import PlotAnalysisPanel from './PlotAnalysisPanel';
import PlotBoundaryEditor from './PlotBoundaryEditor';
import GreenScapeReview from './GreenScapeReview';
import HQEvidenceReview from './HQEvidenceReview';
import HQFACOperations from './HQFACOperations';

const API = ((import.meta.env.DEV ? 'http://127.0.0.1:8793' : (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || ''))).replace(/\/+$/, '');
const COOKIE_SESSION = '__cookie__';
function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const method = (init.method || 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) headers.set('X-FAaaS-CSRF', '1');
  return fetch(input, { ...init, headers, credentials: 'include' });
}
function authHeaders(token: string) { return token === COOKIE_SESSION ? {} : { authorization: `Bearer ${token}` }; }
type Row = { id: string; value: any };
type AgentForm = { name: string; phone: string; state: string; lga: string; community: string };
type FarmerForm = { name: string; phone: string; state: string; lga: string; community: string; crop: string; claimedAreaHa: string; agentId: string };
const emptyAgent: AgentForm = { name: '', phone: '', state: '', lga: '', community: '' };
const emptyFarmer: FarmerForm = { name: '', phone: '', state: '', lga: '', community: '', crop: '', claimedAreaHa: '', agentId: '' };
const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
const VEGETATION_CLASSES = [['Tall vegetation','#14532D'],['Grassland','#B7E26B'],['Cropland','#2F7D4F'],['Built-up','#C47A3A'],['Bare ground','#D7BFA0'],['Water','#83A9AC'],['Other','#899187']];
function polygonPaths(data: any) {
  const polygons: number[][][][] = [];
  const features = data?.type === 'FeatureCollection' ? data.features || [] : [{ geometry: data?.type === 'Feature' ? data.geometry : data, properties: {} }];
  for (const feature of features) {
    const geometry = feature?.geometry;
    const groups = geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.type === 'MultiPolygon' ? geometry.coordinates : [];
    for (const group of groups) polygons.push(group);
  }
  const points = polygons.flat(2).filter((point: any) => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1])) as number[][];
  if (!points.length) return [];
  const xs = points.map(point => point[0]), ys = points.map(point => point[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const dx = maxX - minX || 1, dy = maxY - minY || 1;
  const palette: Record<string, string> = { tall_vegetation: '#14532D', grassland: '#B7E26B', cropland: '#2F7D4F', built_up: '#C47A3A', bare_ground: '#D7BFA0', water: '#83A9AC', other: '#899187' };
  return polygons.map((rings, index) => {
    const ring = rings[0] || [];
    const d = ring.map((point: number[], pointIndex: number) => `${pointIndex ? 'L' : 'M'} ${16 + ((point[0] - minX) / dx) * 328} ${204 - ((point[1] - minY) / dy) * 188}`).join(' ') + ' Z';
    const feature = features[index];
    const kind = String(feature?.properties?.class ?? feature?.properties?.class_name ?? feature?.properties?.label ?? 'other').toLowerCase().replaceAll(' ', '_');
    return { d, color: palette[kind] || '#2F7D4F' };
  });
}
function boundaryPath(points: any[] = []) {
  const coords = points.map(point => [Number(point.lng), Number(point.lat)]).filter(pair => pair.every(Number.isFinite));
  if (coords.length < 2) return '';
  const xs = coords.map(pair => pair[0]), ys = coords.map(pair => pair[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  return coords.map((point, index) => `${index ? 'L' : 'M'} ${8 + ((point[0] - minX) / (maxX - minX || 1)) * 184} ${112 - ((point[1] - minY) / (maxY - minY || 1)) * 104}`).join(' ') + (coords.length > 2 ? ' Z' : '');
}

export default function HQDashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [accountEmail, setAccountEmail] = useState('');
  const [otherSessionRole, setOtherSessionRole] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [agents, setAgents] = useState<Row[]>([]);
  const [farmers, setFarmers] = useState<Row[]>([]);
  const [plots, setPlots] = useState<Row[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [agentApplications, setAgentApplications] = useState<any[]>([]);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [tasks, setTasks] = useState<Row[]>([]);
  const [lots, setLots] = useState<any[]>([]);

  const [aggregators, setAggregators] = useState<Row[]>([]);
  const [deliveries, setDeliveries] = useState<Row[]>([]);
  const [payments, setPayments] = useState<Row[]>([]);
  const [operations, setOperations] = useState<{ sync_events: any[]; webhook_events: any[]; audit_events: any[] }>({ sync_events: [], webhook_events: [], audit_events: [] });
  const [applicationSearch, setApplicationSearch] = useState('');
  const [plotSearch, setPlotSearch] = useState('');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [polygonPreviews, setPolygonPreviews] = useState<Record<string, any>>({});
  const [traceLotId, setTraceLotId] = useState('');
  const [boundaryEditor, setBoundaryEditor] = useState<{ id: string; pointsText: string } | null>(null);
  const [mapBoundary, setMapBoundary] = useState<{ id: string; points: { lng: number; lat: number }[] } | null>(null);
  const [reportFilter, setReportFilter] = useState('');
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [plotForm, setPlotForm] = useState({ farmerId: '', crop: '', claimedHa: '', pointsText: '' });
  const [taskForm, setTaskForm] = useState({ agentId: '', title: '', detail: '' });
  const [aggregatorForm, setAggregatorForm] = useState({ name: '', contactName: '', phone: '', state: '', lga: '', crop: '', demandKg: '', pricePerKg: '', email: '', password: '', confirm: '' });
  const [credentialAggregator, setCredentialAggregator] = useState<Row | null>(null);
  const [aggregatorCredentialForm, setAggregatorCredentialForm] = useState({ email: '', password: '', confirm: '' });
  const [lotForm, setLotForm] = useState({ plotId: '', season: '', quantityKg: '' });
  const [deliveryForm, setDeliveryForm] = useState({ lotId: '', aggregatorId: '', quantityKg: '', date: '' });
  const [paymentForm, setPaymentForm] = useState({ deliveryId: '', grossAmount: '' });
  const [credentialAgent, setCredentialAgent] = useState<Row | null>(null);
  const [credentialForm, setCredentialForm] = useState({ email: '', password: '', confirm: '' });
  const [editingAgentPhone, setEditingAgentPhone] = useState<Row | null>(null);
  const [agentPhoneForm, setAgentPhoneForm] = useState({ phone: '', reason: '' });
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');
  const [applicationAgent, setApplicationAgent] = useState<Record<string, string>>({});
  const [applicationChecks, setApplicationChecks] = useState<Record<string, Record<string, boolean>>>({});
  const [showAgentForm, setShowAgentForm] = useState(false);
  const [showFarmerForm, setShowFarmerForm] = useState(false);
  const [agentForm, setAgentForm] = useState<AgentForm>(emptyAgent);
  const [farmerForm, setFarmerForm] = useState<FarmerForm>(emptyFarmer);

  const load = useCallback(async (activeToken: string) => {
    setBusy(true); setError('');
    try {
      const auth = authHeaders(activeToken);
      const [a, f, p, fa, aa, an, t, l, ag, d, pay, op] = await Promise.all([
        apiFetch(`${API}/actions`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.list', args: { collection: 'agents' } }) }),
        apiFetch(`${API}/actions`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.list', args: { collection: 'farmers' } }) }),
        apiFetch(`${API}/actions`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.list', args: { collection: 'farmlands' } }) }),
        apiFetch(`${API}/v1/farmer-applications?status=all`, { headers: auth }),
        apiFetch(`${API}/v1/agent-applications?status=pending`, { headers: auth }),
        apiFetch(`${API}/v1/plot-analyses`, { headers: auth }),
        apiFetch(`${API}/actions`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.list', args: { collection: 'tasks' } }) }),
        apiFetch(`${API}/v1/lots`, { headers: auth }),
        apiFetch(`${API}/actions`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.list', args: { collection: 'aggregators' } }) }),
        apiFetch(`${API}/actions`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.list', args: { collection: 'deliveries' } }) }),
        apiFetch(`${API}/actions`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.list', args: { collection: 'payments' } }) }),
        apiFetch(`${API}/v1/hq/operations`, { headers: auth }),
      ]);
      const [ad, fd, pd, fad, aad, and, td, ld, agd, dd, payd, opd] = await Promise.all([a.json(), f.json(), p.json(), fa.json(), aa.json(), an.json(), t.json(), l.json(), ag.json(), d.json(), pay.json(), op.json()]);
      for (const [response, body] of [[a, ad], [f, fd], [p, pd], [fa, fad], [aa, aad], [an, and], [t, td], [l, ld], [ag, agd], [d, dd], [pay, payd], [op, opd]] as any) if (!response.ok) throw new Error(body.error || `Request failed (${response.status})`);
      setAgents(ad.data.records || []); setFarmers(fd.data.records || []); setPlots(pd.data.records || []); setApplications(fad.applications || []); setAgentApplications(aad.applications || []); setAnalyses(and.analyses || []); setTasks(td.data.records || []); setLots(ld.lots || []); setAggregators(agd.data.records || []); setDeliveries(dd.data.records || []); setPayments(payd.data.records || []);
      setOperations({ sync_events: opd.sync_events || [], webhook_events: opd.webhook_events || [], audit_events: opd.audit_events || [] });
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to load HQ records.'); }
    finally { setBusy(false); }
  }, []);

  useEffect(() => {
    apiFetch(`${API}/auth/me`).then(async response => {
      const body = await response.json().catch(() => ({}));
      if (response.ok && body.user?.role === 'hq') { setAccountEmail(body.user.email || ''); setToken(COOKIE_SESSION); await load(COOKIE_SESSION); }
      else if (response.ok && body.user?.role) {
        const roleLabel = body.user.role === 'agent' ? 'Agent' : body.user.role === 'aggregator' ? 'Bulk Buyer' : body.user.role === 'farmer' ? 'Farmer' : 'another portal';
        setOtherSessionRole(roleLabel);
        setError(`This browser currently has a ${roleLabel} session. Sign in below with your Main Office email and password to switch.`);
      }
      else if (response.status !== 401) setError(`Could not check Main Office sign-in (API responded ${response.status}). Retry or contact the administrator.`);
    }).catch(() => setError(`Could not connect to the Main Office API at ${API || 'the configured API address'}. Start the local API or check its configured URL, then retry.`)).finally(() => setChecking(false));
  }, [load]);

  async function signIn(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await apiFetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, session_mode: 'cookie' }) });
      const body = await response.json();
      if (!response.ok) throw new Error(response.status === 401 ? 'HQ email or password was not accepted.' : (body.message || body.error || 'Unable to sign in.'));
      if (body.user?.role !== 'hq') throw new Error('This account does not have Main Office access.');
      setOtherSessionRole(null); setToken(COOKIE_SESSION); setAccountEmail(body.user.email || email); setPassword(''); await load(COOKIE_SESSION);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to sign in.'); }
    finally { setBusy(false); }
  }

  async function clearOtherPortalSession() {
    setBusy(true); setError('');
    try {
      const response = await apiFetch(`${API}/auth/logout`, { method: 'POST' });
      if (!response.ok) throw new Error(`Could not clear the current session (${response.status}).`);
      setOtherSessionRole(null); setError('The other portal session was signed out. You can now sign in to Main Office.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not clear the current session.'); }
    finally { setBusy(false); }
  }

  async function createRecord(collection: 'agents' | 'farmers', value: Record<string, unknown>) {
    if (!token) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await apiFetch(`${API}/actions`, { method: 'POST', headers: { ...authHeaders(token), 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.create', args: { collection, value, idempotency_key: `${collection}-hq-${crypto.randomUUID()}` } }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || body.error || `Could not save ${collection.slice(0, -1)} (${response.status}).`);
      setNotice(collection === 'agents' ? 'Agent record added.' : 'Farmer record added.');
      if (collection === 'agents') { setAgentForm(emptyAgent); setShowAgentForm(false); }
      else { setFarmerForm(emptyFarmer); setShowFarmerForm(false); }
      await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save record.'); }
    finally { setBusy(false); }
  }

  function submitAgent(event: React.FormEvent) {
    event.preventDefault();
    const prefix = (agentForm.lga.replace(/[^a-z0-9]/gi, '').slice(0, 2) || agentForm.state.replace(/[^a-z0-9]/gi, '').slice(0, 2) || 'NG').toUpperCase();
    const used = new Set(agents.map(row => String(row.value.unique_agent_id || row.value.agentId || '').toUpperCase()));
    let code = '';
    for (let n = 1; n <= 999; n++) { const candidate = `FA-AG-${prefix}-${String(n).padStart(3, '0')}`; if (!used.has(candidate)) { code = candidate; break; } }
    if (!code) { setError('Could not generate an Agent ID for this area.'); return; }
    void createRecord('agents', { ...agentForm, agentId: code, unique_agent_id: code, status: 'New Agent' });
  }

  function submitFarmer(event: React.FormEvent) {
    event.preventDefault();
    const assigned = agents.find(row => row.id === farmerForm.agentId);
    void createRecord('farmers', { name: farmerForm.name.trim(), phone: farmerForm.phone.trim(), state: farmerForm.state, lga: farmerForm.lga.trim(), community: farmerForm.community.trim(), crop: farmerForm.crop, claimedAreaHa: Number(farmerForm.claimedAreaHa), ...(assigned ? { agentId: assigned.id, agentName: assigned.value.name, unique_agent_id: assigned.value.unique_agent_id || assigned.value.agentId } : {}) });
  }

  async function post(path: string, body: unknown) {
    if (!token) throw new Error('Your session has expired. Sign in again.');
    const response = await apiFetch(`${API}${path}`, { method: 'POST', headers: { ...authHeaders(token), 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || result.error || `Request failed (${response.status}).`);
    return result;
  }

  function setApplicationCheck(applicationId: string, key: string, checked: boolean) {
    setApplicationChecks(current => ({ ...current, [applicationId]: { ...(current[applicationId] || {}), [key]: checked } }));
  }
  function canApproveApplication(kind: 'agent' | 'farmer', applicationId: string) {
    const required = kind === 'agent' ? ['contact_reviewed','coverage_reviewed','agreement_confirmed'] : ['contact_reviewed','consent_confirmed','location_recorded'];
    return required.every(key => applicationChecks[applicationId]?.[key] === true);
  }
  async function reviewApplication(kind: 'agent' | 'farmer', application: any, decision: 'approve' | 'reject', selectedAgentId?: string) {
    setBusy(true); setError(''); setNotice('');
    try {
      const path = kind === 'agent' ? `/v1/agent-applications/${application.id}/review` : `/v1/farmer-applications/${application.id}/review`;
      const result = await post(path, { decision, ...(selectedAgentId ? { agent_id: selectedAgentId } : {}), ...(decision === 'approve' ? { checks: applicationChecks[application.id] || {} } : {}) });
      setNotice(kind === 'agent' ? (decision === 'approve' ? `Agent approved and assigned ID ${result.agent_code}.` : 'Agent application rejected.') : (decision === 'approve' ? 'Farmer application approved and added to farmer records.' : 'Farmer application rejected.'));
      if (token) await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not review this application.'); }
    finally { setBusy(false); }
  }

  function submitPlot(event: React.FormEvent) {
    event.preventDefault();
    const farmer = farmers.find(row => row.id === plotForm.farmerId);
    if (!farmer) { setError('Choose a farmer for this plot.'); return; }
    const points = plotForm.pointsText.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const [lng, lat] = line.split(/[\s,]+/).map(Number);
      return { lng, lat };
    });
    if (points.length < 3 || points.some(point => !Number.isFinite(point.lng) || !Number.isFinite(point.lat) || Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180)) {
      setError('Enter at least three valid boundary points, one longitude and latitude pair per line.'); return;
    }
    void createRecord('farmlands', { farmerId: farmer.id, farmer: farmer.value.name, crop: plotForm.crop, claimedHa: Number(plotForm.claimedHa), areaHa: Number(plotForm.claimedHa), points });
    setPlotForm({ farmerId: '', crop: '', claimedHa: '', pointsText: '' });
  }

  async function saveBoundary(row: Row) {
    if (!token || !boundaryEditor || boundaryEditor.id !== row.id) return;
    const points = boundaryEditor.pointsText.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const [lng, lat] = line.split(/[\s,]+/).map(Number); return { lng, lat };
    });
    if (points.length < 3 || points.some(point => !Number.isFinite(point.lng) || !Number.isFinite(point.lat) || Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180)) {
      setError('Enter at least three valid boundary points, one longitude and latitude pair per line.'); return;
    }
    setBusy(true); setError('');
    try {
      const response = await apiFetch(`${API}/actions`, { method: 'POST', headers: { ...authHeaders(token), 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.replace', args: { collection: 'farmlands', id: row.id, value: { ...row.value, points } } }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || body.error || `Could not save plot boundary (${response.status}).`);
      setBoundaryEditor(null); setNotice('Plot boundary updated.'); await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save plot boundary.'); }
    finally { setBusy(false); }
  }

  function useMapBoundary() {
    if (!mapBoundary) return;
    const text = mapBoundary.points.map(point => `${point.lng.toFixed(7)}, ${point.lat.toFixed(7)}`).join('\n');
    if (mapBoundary.id === 'draft') setPlotForm(current => ({ ...current, pointsText: text }));
    else setBoundaryEditor({ id: mapBoundary.id, pointsText: text });
    setMapBoundary(null);
  }

  async function submitTask(event: React.FormEvent) {
    event.preventDefault();
    const agent = agents.find(row => row.id === taskForm.agentId);
    if (!agent || !token) { setError('Choose an agent to assign this task to.'); return; }
    setBusy(true); setError('');
    try {
      await post('/actions', { action: 'records.create', args: { collection: 'tasks', idempotency_key: `hq-task-${crypto.randomUUID()}`, value: { title: taskForm.title.trim(), detail: taskForm.detail.trim(), time: 'Open', done: false, group: 'Today', agentId: agent.value.unique_agent_id || agent.value.agentId, agentName: agent.value.name, assignedAgent: agent.value.name } } });
      setTaskForm({ agentId: '', title: '', detail: '' }); setNotice('Task assigned.'); await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not assign task.'); }
    finally { setBusy(false); }
  }

  async function toggleTask(row: Row) {
    if (!token) return;
    setBusy(true); setError('');
    try {
      await apiFetch(`${API}/actions`, { method: 'POST', headers: { ...authHeaders(token), 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.replace', args: { collection: 'tasks', id: row.id, value: { ...row.value, done: !row.value.done } } }) }).then(async response => { const result = await response.json().catch(() => ({})); if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`); });
      await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update task.'); }
    finally { setBusy(false); }
  }

  async function assignFarmer(row: Row, agentId: string) {
    if (!token) return;
    const agent = agents.find(item => item.id === agentId);
    const value = { ...row.value, agentId: agent ? (agent.value.unique_agent_id || agent.value.agentId) : '', agentName: agent?.value.name || '', assignedAgent: agent?.value.name || '' };
    setBusy(true); setError('');
    try {
      const response = await apiFetch(`${API}/actions`, { method: 'POST', headers: { ...authHeaders(token), 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.replace', args: { collection: 'farmers', id: row.id, value } }) });
      const result = await response.json().catch(() => ({})); if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
      setNotice(agent ? `Farmer assigned to ${agent.value.name}.` : 'Farmer is now unassigned.'); await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update farmer assignment.'); }
    finally { setBusy(false); }
  }

  async function reviewAnalysis(jobId: string, decision: 'reviewed' | 'follow_up') {
    setBusy(true); setError('');
    try { await post(`/v1/plot-analyses/${jobId}/review`, { decision, note: reviewNotes[jobId] || '' }); setNotice(decision === 'reviewed' ? 'Evidence marked reviewed.' : 'Field follow-up requested.'); if (token) await load(token); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update evidence review.'); }
    finally { setBusy(false); }
  }

  async function downloadArtifact(jobId: string, name: string) {
    if (!token) return;
    setError('');
    try {
      const response = await apiFetch(`${API}/v1/plot-analyses/${jobId}/artifacts/${name}`, { headers: { ...authHeaders(token) } });
      if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || `Download failed (${response.status}).`); }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a'); link.href = url; link.download = `${name}-${jobId}`; link.click(); URL.revokeObjectURL(url);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not download evidence artifact.'); }
  }

  async function previewPolygons(jobId: string) {
    if (polygonPreviews[jobId]) { setPolygonPreviews(current => { const next = { ...current }; delete next[jobId]; return next; }); return; }
    if (!token) return;
    setBusy(true); setError('');
    try {
      const response = await apiFetch(`${API}/v1/plot-analyses/${jobId}/artifacts/polygons_geojson`, { headers: { ...authHeaders(token) } });
      if (!response.ok) throw new Error(`Polygon preview unavailable (${response.status}).`);
      const geometry = await response.json();
      setPolygonPreviews(current => ({ ...current, [jobId]: geometry }));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not load polygon preview.'); }
    finally { setBusy(false); }
  }

  function submitAggregator(event: React.FormEvent) {
    event.preventDefault();
    if (aggregatorForm.password !== aggregatorForm.confirm) { setError('Aggregator passwords do not match.'); return; }
    if (!token) return;
    setBusy(true); setError(''); setNotice('');
    void (async () => {
      try {
        const response = await apiFetch(`${API}/actions`, { method: 'POST', headers: { ...authHeaders(token), 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.create', args: { collection: 'aggregators', idempotency_key: `aggregator-hq-${crypto.randomUUID()}`, value: { name: aggregatorForm.name.trim(), contactName: aggregatorForm.contactName.trim(), phone: aggregatorForm.phone.trim(), state: aggregatorForm.state, lga: aggregatorForm.lga.trim(), crop: aggregatorForm.crop.trim(), demandKg: Number(aggregatorForm.demandKg), ...(aggregatorForm.pricePerKg ? { pricePerKg: Number(aggregatorForm.pricePerKg) } : {}), status: 'Active' } } }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.data?.id) throw new Error(result.message || result.error || 'Could not save aggregator.');
        await post(`/v1/aggregators/${result.data.id}/credentials`, { email: aggregatorForm.email, password: aggregatorForm.password });
        setAggregatorForm({ name: '', contactName: '', phone: '', state: '', lga: '', crop: '', demandKg: '', pricePerKg: '', email: '', password: '', confirm: '' });
        setNotice('Aggregator and secure portal sign-in created. Share the temporary password privately.');
        await load(token);
      } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not create aggregator portal access.'); }
      finally { setBusy(false); }
    })();
  }

  async function provisionAggregatorCredentials(event: React.FormEvent) {
    event.preventDefault();
    if (!credentialAggregator || !token) return;
    if (aggregatorCredentialForm.password !== aggregatorCredentialForm.confirm) { setError('Passwords do not match.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      await post(`/v1/aggregators/${credentialAggregator.id}/credentials`, { email: aggregatorCredentialForm.email, password: aggregatorCredentialForm.password });
      setNotice('Aggregator portal credentials saved. Share the temporary password privately.');
      setCredentialAggregator(null); setAggregatorCredentialForm({ email: '', password: '', confirm: '' });
      await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not provision aggregator access.'); }
    finally { setBusy(false); }
  }

  async function submitLot(event: React.FormEvent) {
    event.preventDefault();
    const plot = plots.find(row => row.id === lotForm.plotId);
    const farmer = plot && farmers.find(row => row.id === plot.value.farmerId || row.value.name === plot.value.farmer);
    if (!plot || !farmer) { setError('Choose a saved plot that is linked to a farmer.'); return; }
    setBusy(true); setError('');
    try { await post('/v1/lots', { farmer_id: farmer.id, plot_id: plot.id, crop: plot.value.crop || farmer.value.crop, season: lotForm.season, quantity_kg: lotForm.quantityKg || null }); setLotForm({ plotId: '', season: '', quantityKg: '' }); setNotice('Harvest lot created.'); if (token) await load(token); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not create harvest lot.'); }
    finally { setBusy(false); }
  }

  async function updateLot(lot: any, status: string, quantity?: number) {
    setBusy(true); setError('');
    try { await apiFetch(`${API}/v1/lots/${lot.id}`, { method: 'PATCH', headers: { ...authHeaders(token), 'content-type': 'application/json' }, body: JSON.stringify({ status, ...(quantity ? { quantity_kg: quantity } : {}) }) }).then(async response => { const body = await response.json().catch(() => ({})); if (!response.ok) throw new Error(body.message || body.error || `Request failed (${response.status}).`); }); if (token) await load(token); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update harvest lot.'); }
    finally { setBusy(false); }
  }

  async function submitDelivery(event: React.FormEvent) {
    event.preventDefault();
    const lot = lots.find(row => row.id === deliveryForm.lotId);
    const aggregator = aggregators.find(row => row.id === deliveryForm.aggregatorId);
    if (!lot || !aggregator) { setError('Choose a harvest lot and aggregator.'); return; }
    setBusy(true); setError('');
    try {
      await post('/actions', { action: 'records.create', args: { collection: 'deliveries', idempotency_key: `delivery-${lot.id}-${deliveryForm.date}`, value: { lotId: lot.id, farmerId: lot.farmer_id, farmerName: lot.farmer_name, aggregatorId: aggregator.id, aggregatorName: aggregator.value.name, crop: lot.crop, quantityKg: Number(deliveryForm.quantityKg), deliveryDate: deliveryForm.date, status: 'Received' } } });
      await updateLot(lot, 'delivered', Number(deliveryForm.quantityKg));
      setDeliveryForm({ lotId: '', aggregatorId: '', quantityKg: '', date: '' }); setNotice('Delivery recorded against the harvest lot.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not record delivery.'); }
    finally { setBusy(false); }
  }

  async function submitPayment(event: React.FormEvent) {
    event.preventDefault();
    const delivery = deliveries.find(row => row.id === paymentForm.deliveryId);
    if (!delivery || !Number(paymentForm.grossAmount)) { setError('Choose a delivery and enter a valid gross amount.'); return; }
    const grossAmount = Number(paymentForm.grossAmount);
    setBusy(true); setError('');
    try {
      await post('/actions', { action: 'records.create', args: { collection: 'payments', idempotency_key: `payment-${delivery.id}`, value: { deliveryId: delivery.id, aggregatorId: delivery.value.aggregatorId, lotId: delivery.value.lotId, farmerId: delivery.value.farmerId, farmerName: delivery.value.farmerName, aggregatorName: delivery.value.aggregatorName, grossAmount, farmerShare: Math.round(grossAmount * 0.95 * 100) / 100, faaasCommission: Math.round(grossAmount * 0.05 * 100) / 100, status: 'Pending' } } });
      setPaymentForm({ deliveryId: '', grossAmount: '' }); setNotice('Payment split recorded: 95% farmer share and 5% FAaaS commission.'); if (token) await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not record payment.'); }
    finally { setBusy(false); }
  }

  async function markPaymentPaid(row: Row) {
    if (!token) return;
    setBusy(true); setError('');
    try {
      const response = await apiFetch(`${API}/actions`, { method: 'POST', headers: { ...authHeaders(token), 'content-type': 'application/json' }, body: JSON.stringify({ action: 'records.replace', args: { collection: 'payments', id: row.id, value: { ...row.value, status: 'Paid', paidAt: new Date().toISOString() } } }) });
      const body = await response.json().catch(() => ({})); if (!response.ok) throw new Error(body.error || `Request failed (${response.status}).`);
      const lot = lots.find(item => item.id === row.value.lotId); if (lot?.status === 'delivered') await updateLot(lot, 'paid'); else if (token) await load(token);
      setNotice('Payment marked paid and reconciliation updated.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not mark payment as paid.'); }
    finally { setBusy(false); }
  }

  async function provisionAgentCredentials(event: React.FormEvent) {
    event.preventDefault();
    if (!credentialAgent) return;
    if (credentialForm.password !== credentialForm.confirm) { setError('The passwords do not match.'); return; }
    setBusy(true); setError('');
    try {
      const result = await post(`/v1/agents/${credentialAgent.id}/credentials`, { email: credentialForm.email, password: credentialForm.password });
      setNotice(result.status === 'credentials_reset' ? 'Agent sign-in credentials were reset.' : 'Agent sign-in credentials were created.');
      setCredentialAgent(null); setCredentialForm({ email: '', password: '', confirm: '' });
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not provision agent sign-in.'); }
    finally { setBusy(false); }
  }

  async function updateAgentPhone(event: React.FormEvent) {
    event.preventDefault();
    if (!editingAgentPhone) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await post(`/v1/hq/agents/${encodeURIComponent(editingAgentPhone.id)}/phone`, agentPhoneForm);
      setNotice(`Updated the contact and WhatsApp-link phone for ${editingAgentPhone.value.name}.${result.whatsapp_unlinked ? ' The previous WhatsApp link was cleared; the agent must link again from the updated number.' : ''}`);
      setEditingAgentPhone(null); setAgentPhoneForm({ phone: '', reason: '' });
      if (token) await load(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update the agent phone.'); }
    finally { setBusy(false); }
  }

  async function logout() { await apiFetch(`${API}/auth/logout`, { method: 'POST' }).catch(() => {}); setToken(null); setAgents([]); setFarmers([]); setPlots([]); setApplications([]); }
  const field = 'mt-1 box-border w-full min-w-0 max-w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3 text-sm';
  const navItems = [
    { id: 'overview', label: 'Home', icon: Building2 },
    { id: 'tasks', label: 'Urgent Work', icon: ClipboardList },
    { id: 'people', label: 'Farmers', icon: Users },
    { id: 'people', label: 'Agents', icon: Users },
    { id: 'applications', label: 'Applications', icon: ClipboardList },
    { id: 'field-evidence', label: 'Agent Field Evidence', icon: CheckCircle2 },
    { id: 'tasks', label: 'Work Proof', icon: CheckCircle2 },
    { id: 'greenscape', label: 'Farm Picture Check', icon: Leaf },
    { id: 'plots', label: 'Farm Records', icon: MapPinned },
    { id: 'harvest', label: 'Harvest Batches', icon: Wallet },
    { id: 'harvest', label: 'Sale and Payment', icon: Wallet },
    { id: 'reports', label: 'Summary Numbers', icon: Download },
    { id: 'aggregators', label: 'Bulk Buyers', icon: Handshake },
    { id: 'traceability', label: 'Traceability', icon: ArrowRight },
    { id: 'integrations', label: 'Operations', icon: CheckCircle2 },
    { id: 'fac-operations', label: 'FAC Operations', icon: Building2 },
    { id: 'profile', label: 'Profile', icon: Building2 },
  ];
  function goToSection(id: string) {
    setActiveSection(id); setMobileNavOpen(false);
  }

  const pendingFarmerApps = applications.filter(item => item.status === 'pending');
  const pendingAgentApps = agentApplications.length;
  const waitingAnalyses = analyses.filter(job => ['queued', 'running', 'processing'].includes(job.status)).length;
  const failedAnalyses = analyses.filter(job => job.status === 'failed').length;
  const reviewAnalyses = analyses.filter(job => job.status === 'quarantined' || ['waiting_main_office','sent_back_to_agent'].includes(job.review_state)).length;
  const openTasks = tasks.filter(row => !row.value.done).length;
  const harvestWaiting = lots.filter(lot => ['planned', 'harvest_ready', 'collected'].includes(lot.status)).length;
  const deliveryWaiting = deliveries.filter(row => !payments.some(payment => payment.value.deliveryId === row.id && payment.value.status === 'Paid')).length;
  const selectedLot = lots.find(lot => lot.id === traceLotId) || lots[0];
  const traceFarmer = selectedLot && farmers.find(row => row.id === selectedLot.farmer_id);
  const tracePlot = selectedLot && plots.find(row => row.id === selectedLot.plot_id);
  const traceJob = selectedLot && analyses.find(job => job.id === selectedLot.evidence_job_id);
  const traceDelivery = selectedLot && deliveries.find(row => row.value.lotId === selectedLot.id);
  const tracePayment = traceDelivery && payments.find(row => row.value.deliveryId === traceDelivery.id);
  const traceAggregator = traceDelivery && aggregators.find(row => row.id === traceDelivery.value.aggregatorId);
  const query = applicationSearch.trim().toLowerCase();
  const filteredAgentApplications = agentApplications.filter(app => `${app.profile.name} ${app.profile.state} ${app.profile.lga} ${app.profile.village}`.toLowerCase().includes(query));
  const filteredFarmerApplications = applications.filter(app => `${app.profile.name} ${app.profile.state} ${app.profile.lga} ${app.profile.village} ${app.profile.crop}`.toLowerCase().includes(query));
  const filteredPlots = plots.filter(row => `${row.value.farmer} ${row.value.crop} ${row.value.community}`.toLowerCase().includes(plotSearch.trim().toLowerCase()));
  function exportCsv(filename: string, rows: Record<string, unknown>[]) {
    const term = reportFilter.trim().toLowerCase();
    const filteredRows = rows.filter(row => !term || JSON.stringify(row).toLowerCase().includes(term));
    const keys = [...new Set(filteredRows.flatMap(row => Object.keys(row)))];
    const quote = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const contents = [keys.map(quote).join(','), ...filteredRows.map(row => keys.map(key => quote(row[key])).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([contents], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
  }

  if (checking) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5]">Checking HQ access…</main>;
  if (!token) return <main className="grid min-h-screen place-items-center overflow-x-hidden bg-[#F7F8F5] px-4"><form onSubmit={signIn} className="box-border w-full min-w-0 max-w-[calc(100vw-2rem)] rounded-3xl bg-white p-7 shadow-xl"><a href="/" className="font-display text-3xl font-extrabold">FAaaS<span className="text-[#1A7A4A]">.</span></a><h1 className="mt-5 text-xl font-extrabold">HQ sign in</h1><p className="mt-2 text-sm text-[#5A6E63]">Sign in with your Main Office email and password. For account recovery, <a href="/contact/" className="font-bold text-[#1A7A4A] underline">contact FAaaS Main Office</a>.</p><label className="mt-5 block text-sm font-bold">Email<input required type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className={field} /></label><label className="mt-3 block text-sm font-bold">Password<input required type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className={field} /></label>{otherSessionRole && <button type="button" disabled={busy} onClick={clearOtherPortalSession} className="mt-3 block w-full rounded-xl border border-[#DCE9DF] p-3 text-sm font-bold text-[#53675A] disabled:opacity-60">{busy ? 'Signing out?' : `Sign out ${otherSessionRole} session`}</button>}{error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}<button disabled={busy} aria-busy={busy} className="mt-4 w-full rounded-xl bg-[#1A7A4A] p-3 font-extrabold text-white">{busy ? 'Please wait?' : 'Sign in'}</button></form></main>;

  return <main className="min-h-screen bg-[var(--cream,#f7f8f3)] text-[#10251B]"><header className="sticky top-0 z-40 border-b border-[#0E2E1F]/10 bg-[var(--cream,#f7f8f3)]/95 backdrop-blur"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6"><div className="flex items-center gap-3"><a href="/" className="font-display text-2xl font-extrabold">FAaaS<span className="text-[#1A7A4A]">.</span><span className="ml-2 text-xs text-[#748477]">Main Office</span></a></div><div className="flex gap-2"><button onClick={() => token && load(token)} aria-label="Refresh dashboard" className="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-bold sm:px-4"><RefreshCw size={15} /><span className="hidden sm:inline">Refresh</span></button><button onClick={logout} className="inline-flex items-center gap-2 rounded-full bg-[#0E2E1F] px-3 py-2 text-sm font-bold text-white sm:px-4"><LogOut size={15} /><span className="hidden sm:inline">Sign out</span></button></div></div></header>
    <nav aria-label="Main Office dashboard sections" className="sticky top-[58px] z-30 border-b border-[#0E2E1F]/10 bg-[var(--cream,#f7f8f3)]/95 backdrop-blur"><div className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">{navItems.map(item=><button key={item.label} onClick={()=>goToSection(item.id)} className={`min-h-12 shrink-0 rounded-full px-4 text-sm font-bold ${activeSection===item.id?'bg-[#1A7A4A] text-white shadow':'border border-[#DCE9DF] bg-white text-[#53675A]'}`}>{item.label}</button>)}</div></nav>
    <div className="mx-auto min-h-[calc(100vh-58px)] max-w-6xl">
    <div className="min-w-0 px-4 py-6 sm:px-6"><div id="overview" style={activeSection !== 'overview' ? { display: 'none' } : undefined} className="scroll-mt-24 rounded-[2rem] bg-[#1A7A4A] p-6 text-white"><p className="font-bold text-[#F2C94C]">Hello, Main Office</p><h1 className="font-display mt-2 text-2xl font-black sm:text-3xl">Your field work overview</h1><p className="mt-2 text-white/85">Manage farmer and agent work across your operating areas.</p><a href="/hq/agent-applications/" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#F2C94C] px-4 text-sm font-extrabold text-[#3A2A00]">Review agent applications</a></div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}{notice && <p role="status" className="mt-4 rounded-xl bg-[#E8F2EB] p-4 text-sm font-bold text-[#1A7A4A]">{notice}</p>}
      <section style={activeSection !== 'overview' ? { display: 'none' } : undefined} className="mt-6 grid scroll-mt-24 gap-3 sm:grid-cols-2 lg:grid-cols-4">{[[Users, 'Agents', agents.length], [Users, 'Farmers', farmers.length], [MapPinned, 'Registered plots', plots.length], [ClipboardList, 'Farmer applications', applications.length]].map(([Icon, label, value]: any) => <article key={label} className="rounded-3xl bg-white p-5 shadow-sm"><Icon size={19} className="text-[#1A7A4A}" /><p className="mt-3 text-sm font-bold text-[#617267]">{label}</p><p className="mt-1 text-3xl font-extrabold">{value}</p></article>)}</section>
      <section style={activeSection !== 'overview' ? { display: 'none' } : undefined} className="mt-5 grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <article className="rounded-3xl bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">WORK QUEUE</p><h2 className="mt-1 text-lg font-extrabold">What needs attention</h2></div><button onClick={() => token && load(token)} className="rounded-full border px-3 py-2 text-xs font-extrabold">Refresh queue</button></div>
          <div className="mt-4 divide-y">{[
            { label: 'Applications awaiting review', count: pendingFarmerApps.length + pendingAgentApps, section: 'applications', detail: `${pendingAgentApps} agent ? ${pendingFarmerApps.length} farmer` },
            { label: 'Evidence awaiting review', count: reviewAnalyses, section: 'greenscape', detail: `${waitingAnalyses} jobs processing ? ${failedAnalyses} failed` },
            { label: 'Open field tasks', count: openTasks, section: 'tasks', detail: 'Assigned and not marked complete' },
            { label: 'Lots before payment', count: harvestWaiting + deliveryWaiting, section: 'harvest', detail: `${harvestWaiting} harvest lots ? ${deliveryWaiting} deliveries without paid record` },
          ].map(item => <button key={item.label} onClick={() => goToSection(item.section)} className="flex w-full items-center justify-between gap-3 py-3 text-left"><span><b className="block text-sm">{item.label}</b><small className="text-[#65766B]">{item.detail}</small></span><span className="flex items-center gap-2 rounded-full bg-[#F7FAF8] px-3 py-1.5 text-sm font-extrabold">{item.count}<ArrowRight size={14} /></span></button>)}</div>
        </article>
        <article className="rounded-2xl bg-[#0E2E1F] p-5 text-white"><p className="text-xs font-extrabold tracking-widest text-[#B7E26B]">PROGRAM SNAPSHOT</p><h2 className="mt-1 text-lg font-extrabold">Pilot coverage</h2><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/10 p-3"><small className="text-white/70">Communities recorded</small><b className="mt-1 block text-2xl">{new Set([...farmers.map(row => row.value.community), ...plots.map(row => row.value.community)].filter(Boolean)).size}</b></div><div className="rounded-xl bg-white/10 p-3"><small className="text-white/70">Evidence reviewed</small><b className="mt-1 block text-2xl">{analyses.filter(job => job.review_status === 'reviewed').length}</b></div></div><button onClick={() => goToSection('reports')} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-extrabold text-[#0E2E1F]">Open reports <ArrowRight size={15} /></button></article>
      </section>
      <section id="field-evidence" style={activeSection !== 'field-evidence' ? { display: 'none' } : undefined} className="mt-7 scroll-mt-24"><HQEvidenceReview /></section>
      <section id="fac-operations" style={activeSection !== 'fac-operations' ? { display: 'none' } : undefined} className="mt-7 scroll-mt-24"><HQFACOperations /></section>
      <section id="people" style={activeSection !== 'people' ? { display: 'none' } : undefined} className="mt-7 grid scroll-mt-24 gap-4 md:grid-cols-2"><article className="rounded-3xl bg-white p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold">Agents</h2><p className="mt-1 text-sm text-[#65766B]">Add an agent record and assign a unique Agent ID.</p></div><button onClick={() => { setShowAgentForm(v => !v); setShowFarmerForm(false); setError(''); }} className="inline-flex items-center gap-1 rounded-full bg-[#1A7A4A] px-4 py-2 text-sm font-extrabold text-white">{showAgentForm ? <X size={15} /> : <Plus size={15} />}{showAgentForm ? 'Close' : 'Add agent'}</button></div>
        {showAgentForm && <form onSubmit={submitAgent} className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold sm:col-span-2">Full name<input required value={agentForm.name} onChange={e => setAgentForm({ ...agentForm, name: e.target.value })} className={field} /></label><label className="text-sm font-bold">Phone used for WhatsApp linking<input required type="tel" value={agentForm.phone} onChange={e => setAgentForm({ ...agentForm, phone: e.target.value })} placeholder="+2348012345678" className={field} /><span className="mt-1 block text-xs font-normal text-[#65766B]">Enter the number the agent will message from. The WhatsApp link only works from this number.</span></label><label className="text-sm font-bold">State / FCT<select required value={agentForm.state} onChange={e => setAgentForm({ ...agentForm, state: e.target.value })} className={field}><option value="">Choose state</option>{STATES.map(state => <option key={state}>{state}</option>)}</select></label><label className="text-sm font-bold">LGA<input required value={agentForm.lga} onChange={e => setAgentForm({ ...agentForm, lga: e.target.value })} className={field} /></label><label className="text-sm font-bold">Community<input value={agentForm.community} onChange={e => setAgentForm({ ...agentForm, community: e.target.value })} className={field} /></label><button disabled={busy} className="rounded-full bg-[#0E2E1F] px-4 py-3 text-sm font-extrabold text-white disabled:opacity-60 sm:col-span-2">{busy ? 'Saving...' : 'Save agent'}</button><p className="text-xs text-[#65766B] sm:col-span-2">This creates the agent record and Agent ID. Portal sign-in credentials are provisioned separately from the API command.</p></form>}
        {agents.length ? <div className="mt-4 divide-y">{agents.map(row => <article key={row.id} className="py-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><strong>{row.value.name || 'Unnamed agent'}</strong><p className="mt-1 text-xs text-[#6A7B70]">{row.value.unique_agent_id || row.value.agentId || ''} | {[row.value.community, row.value.lga, row.value.state].filter(Boolean).join(', ')}</p><p className="mt-1 text-xs"><strong>Contact / WhatsApp sender phone:</strong> {row.value.phone || <span className="font-bold text-red-700">Not recorded</span>}</p><p className="mt-1 text-xs font-bold text-[#1A7A4A]">{farmers.filter(farmer => farmer.value.agentId === row.id || farmer.value.agentId === row.value.unique_agent_id || farmer.value.unique_agent_id === row.value.unique_agent_id || farmer.value.agentName === row.value.name).length} linked farmers | {tasks.filter(task => !task.value.done && (task.value.agentId === row.id || task.value.agentId === row.value.unique_agent_id || task.value.agentName === row.value.name)).length} open tasks</p></div><div className="flex flex-wrap gap-2"><button onClick={() => { setEditingAgentPhone(row); setAgentPhoneForm({ phone: row.value.phone || '', reason: '' }); setError(''); setNotice(''); }} className="rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold">Edit phone</button><button onClick={() => { setCredentialAgent(row); setError(''); }} className="rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold">Set up sign-in</button></div></div>
          {editingAgentPhone?.id === row.id && <form onSubmit={updateAgentPhone} className="mt-3 grid gap-3 rounded-2xl bg-[#F7FAF8] p-4 sm:grid-cols-2"><label className="text-sm font-bold">Agent phone number<input required type="tel" value={agentPhoneForm.phone} onChange={event => setAgentPhoneForm({ ...agentPhoneForm, phone: event.target.value })} placeholder="+2348012345678" className={field} /></label><label className="text-sm font-bold">Reason for change<textarea required minLength={10} maxLength={500} value={agentPhoneForm.reason} onChange={event => setAgentPhoneForm({ ...agentPhoneForm, reason: event.target.value })} placeholder="Explain why the contact number is changing." className={field} /></label><p className="text-xs leading-relaxed text-[#65766B] sm:col-span-2">Use the number the agent will send the WhatsApp link from. Saving a different number clears any existing WhatsApp link and pending link code.</p><div className="flex gap-2 sm:col-span-2"><button disabled={busy} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-xs font-extrabold text-white">{busy ? 'Saving...' : 'Save phone'}</button><button type="button" onClick={() => { setEditingAgentPhone(null); setAgentPhoneForm({ phone: '', reason: '' }); }} className="rounded-full border px-4 py-2.5 text-xs font-bold">Cancel</button></div></form>}
        </article>)}</div> : <p className="mt-4 rounded-xl border border-dashed p-4 text-sm text-[#65766B]">No agents in the database yet.</p>}</article>
        <article className="rounded-3xl bg-white p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold">Farmers</h2><p className="mt-1 text-sm text-[#65766B]">Create a farmer record and optionally assign an agent.</p></div><button onClick={() => { setShowFarmerForm(v => !v); setShowAgentForm(false); setError(''); }} className="inline-flex items-center gap-1 rounded-full bg-[#1A7A4A] px-4 py-2 text-sm font-extrabold text-white">{showFarmerForm ? <X size={15} /> : <Plus size={15} />}{showFarmerForm ? 'Close' : 'Add farmer'}</button></div>
        {showFarmerForm && <form onSubmit={submitFarmer} className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold sm:col-span-2">Full name<input required value={farmerForm.name} onChange={e => setFarmerForm({ ...farmerForm, name: e.target.value })} className={field} /></label><label className="text-sm font-bold">Phone<input required type="tel" value={farmerForm.phone} onChange={e => setFarmerForm({ ...farmerForm, phone: e.target.value })} className={field} /></label><label className="text-sm font-bold">Crop<input required value={farmerForm.crop} onChange={e => setFarmerForm({ ...farmerForm, crop: e.target.value })} placeholder="e.g. cassava" className={field} /></label><label className="text-sm font-bold">State / FCT<select required value={farmerForm.state} onChange={e => setFarmerForm({ ...farmerForm, state: e.target.value })} className={field}><option value="">Choose state</option>{STATES.map(state => <option key={state}>{state}</option>)}</select></label><label className="text-sm font-bold">LGA<input required value={farmerForm.lga} onChange={e => setFarmerForm({ ...farmerForm, lga: e.target.value })} className={field} /></label><label className="text-sm font-bold">Community<input value={farmerForm.community} onChange={e => setFarmerForm({ ...farmerForm, community: e.target.value })} className={field} /></label><label className="text-sm font-bold">Claimed farm area (ha)<input required type="number" min="0.01" step="0.01" value={farmerForm.claimedAreaHa} onChange={e => setFarmerForm({ ...farmerForm, claimedAreaHa: e.target.value })} className={field} /></label><label className="text-sm font-bold sm:col-span-2">Assigned agent (optional)<select value={farmerForm.agentId} onChange={e => setFarmerForm({ ...farmerForm, agentId: e.target.value })} className={field}><option value="">HQ / Unassigned</option>{agents.map(row => <option key={row.id} value={row.id}>{row.value.name} Â· {row.value.unique_agent_id || row.value.agentId || 'no Agent ID'}</option>)}</select></label><button disabled={busy} className="rounded-full bg-[#0E2E1F] px-4 py-3 text-sm font-extrabold text-white disabled:opacity-60 sm:col-span-2">{busy ? 'Savingâ€¦' : 'Save farmer'}</button></form>}
        {farmers.length ? <div className="mt-4 divide-y">{farmers.map(row => <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div><strong>{row.value.name || 'Unnamed farmer'}</strong><p className="mt-1 text-xs text-[#6A7B70]">{row.value.phone || ''} Â· {[row.value.community, row.value.lga, row.value.state].filter(Boolean).join(', ')}</p></div><select aria-label={`Assigned agent for ${row.value.name}`} disabled={busy} value={agents.find(agent => agent.id === row.value.agentId || (agent.value.unique_agent_id || agent.value.agentId) === row.value.agentId)?.id || ''} onChange={event => void assignFarmer(row, event.target.value)} className="rounded-full border border-[#DCE9DF] bg-white px-3 py-2 text-xs font-bold"><option value="">Unassigned</option>{agents.map(agent => <option key={agent.id} value={agent.id}>{agent.value.name}</option>)}</select></article>)}</div> : <p className="mt-4 rounded-xl border border-dashed p-4 text-sm text-[#65766B]">No farmers in the database yet.</p>}</article></section>
      <section id="applications" style={activeSection !== 'applications' ? { display: 'none' } : undefined} className="mt-7 scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Agent applications</h2><p className="mt-1 text-sm text-[#65766B]">Review applicants before enabling their field account.</p><label className="mt-3 flex max-w-xl items-center gap-2 rounded-xl border border-[#DCE9DF] px-3"><Search size={16} className="text-[#748477]" /><input value={applicationSearch} onChange={event => setApplicationSearch(event.target.value)} placeholder="Search both application lists" className="w-full py-2.5 text-sm outline-none" /></label>{filteredAgentApplications.length ? <div className="mt-3 divide-y">{filteredAgentApplications.map(app => <article key={app.id} className="py-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-extrabold">{app.profile.name}</h3><p className="mt-1 text-sm text-[#5A6E63]">{app.profile.phone} Â· {app.profile.lga}, {app.profile.state} Â· {app.profile.village}</p><p className="mt-1 text-xs text-[#6A7B70]">Languages: {(app.profile.languages || []).join(', ')} Â· Applied {new Date(app.created_at).toLocaleDateString()}</p></div><fieldset className="grid w-full gap-2 rounded-xl bg-[#F7FAF8] p-3 text-xs sm:grid-cols-3"><legend className="px-1 font-extrabold text-[#53675A]">Approval checks</legend><label className="flex gap-2"><input type="checkbox" checked={applicationChecks[app.id]?.contact_reviewed || false} onChange={event => setApplicationCheck(app.id,'contact_reviewed',event.target.checked)} />Contact details reviewed</label><label className="flex gap-2"><input type="checkbox" checked={applicationChecks[app.id]?.coverage_reviewed || false} onChange={event => setApplicationCheck(app.id,'coverage_reviewed',event.target.checked)} />Work area and languages reviewed</label><label className="flex gap-2"><input type="checkbox" checked={applicationChecks[app.id]?.agreement_confirmed || false} onChange={event => setApplicationCheck(app.id,'agreement_confirmed',event.target.checked)} />Agreement acknowledgement recorded</label></fieldset><div className="flex gap-2"><button disabled={busy} onClick={() => void reviewApplication('agent', app, 'reject')} className="rounded-full border px-4 py-2 text-sm font-bold">Reject</button><button disabled={busy || !canApproveApplication('agent', app.id)} title={!canApproveApplication('agent', app.id) ? 'Complete all approval checks first' : undefined} onClick={() => void reviewApplication('agent', app, 'approve')} className="rounded-full bg-[#1A7A4A] px-4 py-2 text-sm font-extrabold text-white">Approve + assign</button></div></div></article>)}</div> : <p className="mt-3 rounded-xl border border-dashed p-4 text-sm text-[#65766B]">No agent applications awaiting review.</p>}</section>
      <section style={activeSection !== 'applications' ? { display: 'none' } : undefined} className="mt-5 rounded-3xl bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Farmer applications</h2><p className="mt-1 text-sm text-[#65766B]">Approve an application to create a farmer record. Assign an agent now or leave it unassigned.</p>{filteredFarmerApplications.length ? <div className="mt-3 divide-y">{filteredFarmerApplications.map(app => <article key={app.id} className="py-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-extrabold">{app.profile.name} <span className="ml-2 text-xs font-bold text-[#6A7B70]">{app.status}</span></h3><p className="mt-1 text-sm text-[#5A6E63]">{app.profile.phone} Â· {app.profile.crop === 'Other' ? app.profile.otherCrop : app.profile.crop} Â· {app.profile.claimedAreaHa} ha Â· {app.profile.village}, {app.profile.ward}</p><p className="mt-1 text-xs text-[#6A7B70]">{app.profile.state}, {app.profile.lga} Â· Postcode: {app.postcode || 'not provided'}{app.farmer_id ? ` Â· Farmer record ${app.farmer_id}` : ''}</p></div>{app.status === 'pending' && <fieldset className="grid w-full gap-2 rounded-xl bg-[#F7FAF8] p-3 text-xs sm:grid-cols-3"><legend className="px-1 font-extrabold text-[#53675A]">Approval checks</legend><label className="flex gap-2"><input type="checkbox" checked={applicationChecks[app.id]?.contact_reviewed || false} onChange={event => setApplicationCheck(app.id,'contact_reviewed',event.target.checked)} />Contact details reviewed</label><label className="flex gap-2"><input type="checkbox" checked={applicationChecks[app.id]?.consent_confirmed || false} onChange={event => setApplicationCheck(app.id,'consent_confirmed',event.target.checked)} />Submitted consent confirmed</label><label className="flex gap-2"><input type="checkbox" checked={applicationChecks[app.id]?.location_recorded || false} onChange={event => setApplicationCheck(app.id,'location_recorded',event.target.checked)} />Farm location recorded for visit</label></fieldset>}
{app.status === 'pending' && <div className="flex flex-wrap items-center gap-2"><select aria-label={`Assign agent for ${app.profile.name}`} value={applicationAgent[app.id] ?? app.agent_id ?? ''} onChange={event => setApplicationAgent({ ...applicationAgent, [app.id]: event.target.value })} className="rounded-full border border-[#DCE9DF] bg-white px-3 py-2 text-sm"><option value="">Unassigned</option>{agents.map(row => <option key={row.id} value={row.id}>{row.value.name} Â· {row.value.unique_agent_id || row.value.agentId}</option>)}</select><button disabled={busy} onClick={() => void reviewApplication('farmer', app, 'reject')} className="rounded-full border px-4 py-2 text-sm font-bold">Reject</button><button disabled={busy || !canApproveApplication('farmer', app.id)} title={!canApproveApplication('farmer', app.id) ? 'Complete all approval checks first' : undefined} onClick={() => void reviewApplication('farmer', app, 'approve', applicationAgent[app.id] ?? app.agent_id)} className="rounded-full bg-[#1A7A4A] px-4 py-2 text-sm font-extrabold text-white">Approve</button></div>}</div></article>)}</div> : <p className="mt-3 rounded-xl border border-dashed p-4 text-sm text-[#65766B]">No farmer applications have been submitted.</p>}</section>

      <section id="plots" style={activeSection !== 'plots' ? { display: 'none' } : undefined} className="mt-5 scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold">Verified plots</h2><p className="mt-1 text-sm text-[#65766B]">Record field checked boundaries here, or have an agent capture the plot.</p></div><label className="flex items-center gap-2 rounded-xl border border-[#DCE9DF] px-3"><Search size={16} className="text-[#748477]" /><input value={plotSearch} onChange={event => setPlotSearch(event.target.value)} placeholder="Filter plots" className="w-32 py-2 text-sm outline-none" /></label><button onClick={() => setAnalysisOpen(true)} disabled={!plots.length} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-40"><Leaf size={15} className="mr-2 inline" />Analyse plot</button></div>
        <form onSubmit={submitPlot} className="mt-4 grid gap-3 rounded-xl bg-[#F7FAF8] p-4 sm:grid-cols-2"><label className="text-sm font-bold">Farmer<select required value={plotForm.farmerId} onChange={event => setPlotForm({ ...plotForm, farmerId: event.target.value })} className={field}><option value="">Choose farmer</option>{farmers.map(row => <option key={row.id} value={row.id}>{row.value.name}</option>)}</select></label><label className="text-sm font-bold">Declared crop<input required value={plotForm.crop} onChange={event => setPlotForm({ ...plotForm, crop: event.target.value })} className={field} /></label><label className="text-sm font-bold">Claimed area (ha)<input required type="number" min="0.01" step="0.01" value={plotForm.claimedHa} onChange={event => setPlotForm({ ...plotForm, claimedHa: event.target.value })} className={field} /></label><label className="text-sm font-bold sm:col-span-2">Boundary points (longitude, latitude; one pair per line)<textarea required rows={3} value={plotForm.pointsText} onChange={event => setPlotForm({ ...plotForm, pointsText: event.target.value })} placeholder="7.51, 5.42&#10;7.52, 5.42&#10;7.52, 5.43" className={field} /></label>{plotForm.pointsText.trim() && <div className="rounded-xl border border-[#E4EBE5] bg-white p-3 sm:col-span-2"><p className="text-xs font-bold text-[#65766B]">Boundary shape preview ? coordinate shape only, not a basemap</p><svg viewBox="0 0 200 120" role="img" aria-label="Draft plot boundary shape" className="mt-2 h-28 w-full rounded-lg bg-[#E8F2EB] p-1"><path d={boundaryPath(plotForm.pointsText.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => { const [lng, lat] = line.split(/[\s,]+/).map(Number); return { lng, lat }; }))} fill="#2F7D4F" fillOpacity=".35" stroke="#14532D" strokeWidth="3" /></svg></div>}<button type="button" onClick={() => { const points = plotForm.pointsText.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => { const [lng, lat] = line.split(/[\s,]+/).map(Number); return { lng, lat }; }).filter(point => Number.isFinite(point.lng) && Number.isFinite(point.lat)); setMapBoundary({ id: 'draft', points }); }} className="inline-flex items-center justify-center rounded-full border border-[#DCE9DF] px-4 py-2.5 text-sm font-extrabold sm:col-span-2">Draw or adjust on map</button><button disabled={busy || !farmers.length} className="rounded-full bg-[#0E2E1F] px-4 py-3 text-sm font-extrabold text-white disabled:opacity-50 sm:col-span-2">Save verified plot</button></form>
        {filteredPlots.length ? <div className="mt-4 divide-y">{filteredPlots.map(row => <article key={row.id} className="grid gap-3 py-3 text-sm sm:grid-cols-[120px_1fr_auto] sm:items-center"><svg viewBox="0 0 200 120" role="img" aria-label={`Schematic boundary shape for ${row.value.farmer || 'plot'}`} className="h-20 w-28 rounded-lg bg-[#E8F2EB] p-1"><path d={boundaryPath(row.value.points || [])} fill="#2F7D4F" fillOpacity=".35" stroke="#14532D" strokeWidth="3" /></svg><div><strong>{row.value.farmer || farmers.find(f => f.id === row.value.farmerId)?.value.name || 'Farmer'}</strong><span className="ml-2 text-[#6A7B70]">{row.value.crop} ? {row.value.areaHa || row.value.claimedHa || '?'} ha</span><small className="mt-1 block text-xs text-[#748477]">Boundary shape preview ? not a basemap</small></div><div className="flex flex-col items-end gap-2"><span className="text-xs font-bold text-[#65766B]">{row.value.points?.length || 0} boundary points</span><button onClick={() => setBoundaryEditor({ id: row.id, pointsText: (row.value.points || []).map((point: any) => `${point.lng}, ${point.lat}`).join('\n') })} className="rounded-full border border-[#DCE9DF] px-3 py-1.5 text-xs font-extrabold">Edit boundary</button></div>{boundaryEditor?.id === row.id && <div className="rounded-xl border border-[#DCE9DF] bg-[#F7FAF8] p-3 sm:col-span-3"><label className="block text-xs font-bold">Longitude, latitude ? one boundary point per line<textarea rows={4} value={boundaryEditor.pointsText} onChange={event => setBoundaryEditor({ ...boundaryEditor, pointsText: event.target.value })} className="mt-2 w-full rounded-xl border border-[#DCE9DF] bg-white p-3 font-mono text-xs" /></label><button type="button" onClick={() => { const points = boundaryEditor.pointsText.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => { const [lng, lat] = line.split(/[\s,]+/).map(Number); return { lng, lat }; }).filter(point => Number.isFinite(point.lng) && Number.isFinite(point.lat)); setMapBoundary({ id: row.id, points }); }} className="mt-2 rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold">Adjust on map</button><svg viewBox="0 0 200 120" role="img" aria-label="Edited plot boundary shape" className="mt-2 h-24 w-full rounded-lg bg-[#E8F2EB] p-1"><path d={boundaryPath(boundaryEditor.pointsText.split(/\r?\n/).map(line => { const [lng, lat] = line.split(/[\s,]+/).map(Number); return { lng, lat }; }))} fill="#2F7D4F" fillOpacity=".35" stroke="#14532D" strokeWidth="3" /></svg><div className="mt-3 flex gap-2"><button disabled={busy} onClick={() => void saveBoundary(row)} className="rounded-full bg-[#1A7A4A] px-4 py-2 text-xs font-extrabold text-white">Save boundary</button><button onClick={() => setBoundaryEditor(null)} className="rounded-full border px-4 py-2 text-xs font-bold">Cancel</button></div></div>}</article>)}</div> : <p className="mt-3 rounded-xl border border-dashed p-4 text-sm text-[#65766B]">No plots recorded yet.</p>}</section>

      <section id="tasks" style={activeSection !== 'tasks' ? { display: 'none' } : undefined} className="mt-5 scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><ClipboardList size={18} className="text-[#1A7A4A]" /><h2 className="text-lg font-extrabold">Field tasks</h2></div><p className="mt-1 text-sm text-[#65766B]">Assign work to an agent and track completion from the agent portal.</p><form onSubmit={submitTask} className="mt-4 grid gap-3 rounded-xl bg-[#F7FAF8] p-4 sm:grid-cols-3"><label className="text-sm font-bold">Agent<select required value={taskForm.agentId} onChange={event => setTaskForm({ ...taskForm, agentId: event.target.value })} className={field}><option value="">Choose agent</option>{agents.map(row => <option key={row.id} value={row.id}>{row.value.name}</option>)}</select></label><label className="text-sm font-bold sm:col-span-2">Task title<input required value={taskForm.title} onChange={event => setTaskForm({ ...taskForm, title: event.target.value })} className={field} /></label><label className="text-sm font-bold sm:col-span-3">Instructions<textarea rows={2} value={taskForm.detail} onChange={event => setTaskForm({ ...taskForm, detail: event.target.value })} className={field} /></label><button disabled={busy || !agents.length} className="rounded-full bg-[#0E2E1F] px-4 py-3 text-sm font-extrabold text-white disabled:opacity-50 sm:col-span-3">Assign task</button></form>{tasks.length ? <div className="mt-3 divide-y">{tasks.map(row => <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-extrabold">{row.value.title || 'Task'}</p><p className="mt-1 text-xs text-[#65766B]">{row.value.agentName || row.value.assignedAgent || 'Unassigned'} Â· {row.value.detail || ''}</p></div><button onClick={() => void toggleTask(row)} disabled={busy} className={`rounded-full px-3 py-2 text-xs font-extrabold ${row.value.done ? 'bg-[#E8F2EB] text-[#1A7A4A]' : 'bg-[#FFF3C4] text-[#745900]'}`}>{row.value.done ? 'Mark open' : 'Mark complete'}</button></article>)}</div> : <p className="mt-3 text-sm text-[#65766B]">No tasks assigned yet.</p>}</section>

      <section id="greenscape" style={activeSection !== 'greenscape' ? { display: 'none' } : undefined} className="mt-5 scroll-mt-24"><GreenScapeReview token={token} onChanged={() => token && void load(token)} /></section>
      <section id="greenscape-legacy" style={{ display: 'none' }} className="mt-5 scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Leaf size={18} className="text-[#1A7A4A]" /><h2 className="text-lg font-extrabold">GreenScape analyses</h2></div><p className="mt-1 text-sm text-[#65766B]">Review vegetation evidence, confidence flags, and jobs needing follow-up.</p>{analyses.length ? <div className="mt-3 divide-y">{analyses.map(job => <article key={job.id} className="py-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-extrabold">{job.farmer_name} Â· {job.declared_crop} Â· {job.claimed_area_ha} ha</h3><p className="mt-1 text-xs text-[#65766B]">Job {job.id} Â· {job.status} Â· {job.model_version} Â· {job.completed_at ? new Date(job.completed_at).toLocaleString() : 'Not completed'}</p>{job.error && <p className="mt-1 text-sm text-red-700">{job.error}</p>}{job.evidence && <><p className="mt-2 text-sm">Analysed: {job.analysed_area_ha ?? 'â€”'} ha Â· Variance: {job.area_variance_pct ?? 'â€”'}% Â· Review: {job.review_status || (job.flags.length ? 'Needed' : 'Not reviewed')}</p>{job.flags.length > 0 && <ul className="mt-1 list-inside list-disc text-xs text-[#745900]">{job.flags.map((flag: any, index: number) => <li key={index}>{typeof flag === 'string' ? flag : JSON.stringify(flag)}</li>)}</ul>}<button onClick={() => void previewPolygons(job.id)} className="mt-3 rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold">{polygonPreviews[job.id] ? 'Hide polygon preview' : 'View polygon preview'}</button>{polygonPreviews[job.id] && <div className="mt-2 rounded-xl border border-[#E4EBE5] bg-[#F7FAF8] p-3"><p className="text-xs font-bold text-[#65766B]">Mapped vegetation polygons ? schematic extent, no imagery background</p><svg viewBox="0 0 360 220" role="img" aria-label="GreenScape polygon geometry preview" className="mt-2 h-52 w-full rounded-lg bg-[#E8E7D8]">{polygonPaths(polygonPreviews[job.id]).map((shape, index) => <path key={index} d={shape.d} fill={shape.color} fillOpacity=".64" stroke="#fff" strokeWidth="1.4" />)}</svg><div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">{VEGETATION_CLASSES.map(([label,color]) => <span key={label} className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#53675A]"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />{label}</span>)}</div></div>}<details className="mt-2"><summary className="cursor-pointer text-xs font-extrabold text-[#1A7A4A]">Class summary and R2 artifact keys</summary><pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-[#F7FAF8] p-3 text-[11px]">{JSON.stringify({ class_summary: job.class_summary, artifacts: job.artifacts }, null, 2)}</pre><div className="mt-2 flex flex-wrap gap-2">{Object.keys(job.artifacts || {}).filter(name => ['pred_mask','confidence','polygons_geojson','evidence_json'].includes(name)).map(name => <button key={name} onClick={() => void downloadArtifact(job.id, name)} className="rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-bold">Download {name.replace('_', ' ')}</button>)}</div></details></>}</div>{job.evidence && <div className="mt-3 grid gap-2"><label className="text-xs font-bold text-[#65766B]">Review note (optional)<textarea rows={2} value={reviewNotes[job.id] || ''} onChange={event => setReviewNotes({ ...reviewNotes, [job.id]: event.target.value })} maxLength={500} placeholder="Record what was checked or what the agent should revisit" className="mt-1 w-full rounded-xl border border-[#DCE9DF] p-3 text-sm" /></label><div className="flex flex-wrap gap-2"><button disabled={busy} onClick={() => void reviewAnalysis(job.id, 'follow_up')} className="rounded-full border px-3 py-2 text-xs font-bold">Request field follow-up</button><button disabled={busy} onClick={() => void reviewAnalysis(job.id, 'reviewed')} className="rounded-full bg-[#1A7A4A] px-3 py-2 text-xs font-extrabold text-white">Mark reviewed</button></div></div>}</div></article>)}</div> : <p className="mt-3 rounded-xl border border-dashed p-4 text-sm text-[#65766B]">No GreenScape jobs yet. Add a verified plot, provide an RGB GeoTIFF, then start analysis.</p>}</section>

      <section id="aggregators" style={activeSection !== 'aggregators' ? { display: 'none' } : undefined} className="mt-5 scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">Aggregator and buyer network</h2><p className="mt-1 text-sm text-[#65766B]">Create aggregator accounts with a secure portal login and manage offtake demand.</p>
        <form onSubmit={submitAggregator} className="mt-4 grid gap-3 rounded-xl bg-[#F7FAF8] p-4 sm:grid-cols-3">
          <label className="text-sm font-bold">Business name<input required value={aggregatorForm.name} onChange={event => setAggregatorForm({ ...aggregatorForm, name: event.target.value })} className={field} /></label><label className="text-sm font-bold">Contact person<input value={aggregatorForm.contactName} onChange={event => setAggregatorForm({ ...aggregatorForm, contactName: event.target.value })} className={field} /></label><label className="text-sm font-bold">Phone<input required type="tel" value={aggregatorForm.phone} onChange={event => setAggregatorForm({ ...aggregatorForm, phone: event.target.value })} className={field} /></label>
          <label className="text-sm font-bold">State / FCT<select required value={aggregatorForm.state} onChange={event => setAggregatorForm({ ...aggregatorForm, state: event.target.value })} className={field}><option value="">Choose state</option>{STATES.map(state => <option key={state}>{state}</option>)}</select></label><label className="text-sm font-bold">LGA<input required value={aggregatorForm.lga} onChange={event => setAggregatorForm({ ...aggregatorForm, lga: event.target.value })} className={field} /></label><label className="text-sm font-bold">Crop<input required value={aggregatorForm.crop} onChange={event => setAggregatorForm({ ...aggregatorForm, crop: event.target.value })} className={field} /></label><label className="text-sm font-bold">Demand (kg)<input required type="number" min="1" step="1" value={aggregatorForm.demandKg} onChange={event => setAggregatorForm({ ...aggregatorForm, demandKg: event.target.value })} className={field} /></label><label className="text-sm font-bold">Indicative price per kg (â‚¦)<input type="number" min="0" step="0.01" value={aggregatorForm.pricePerKg} onChange={event => setAggregatorForm({ ...aggregatorForm, pricePerKg: event.target.value })} className={field} /></label>
          <label className="text-sm font-bold">Portal email<input required type="email" autoComplete="off" value={aggregatorForm.email} onChange={event => setAggregatorForm({ ...aggregatorForm, email: event.target.value })} className={field} /></label><label className="text-sm font-bold">Temporary password (14+ characters)<input required minLength={14} type="password" autoComplete="new-password" value={aggregatorForm.password} onChange={event => setAggregatorForm({ ...aggregatorForm, password: event.target.value })} className={field} /></label><label className="text-sm font-bold">Confirm password<input required minLength={14} type="password" autoComplete="new-password" value={aggregatorForm.confirm} onChange={event => setAggregatorForm({ ...aggregatorForm, confirm: event.target.value })} className={field} /></label>
          <button disabled={busy} className="rounded-full bg-[#0E2E1F] px-4 py-3 text-sm font-extrabold text-white disabled:opacity-50 sm:col-span-3">{busy ? 'Saving aggregatorâ€¦' : 'Add aggregator and create sign-in'}</button>
        </form>
        {aggregators.length ? <div className="mt-3 grid gap-3 sm:grid-cols-2">{aggregators.map(row => <article key={row.id} className="rounded-xl border border-[#E4EBE5] p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-extrabold">{row.value.name}</h3><p className="mt-1 text-sm text-[#65766B]">{row.value.crop} Â· {row.value.demandKg} kg demand Â· {row.value.lga}, {row.value.state}</p><p className="mt-1 text-xs text-[#65766B]">{row.value.contactName} Â· {row.value.phone}</p><p className="mt-1 text-xs text-[#65766B]">Portal: {row.value.loginEmail || 'Not provisioned'}</p></div><button onClick={() => { setCredentialAggregator(row); setAggregatorCredentialForm({ email: row.value.loginEmail || '', password: '', confirm: '' }); }} className="rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold">{row.value.loginEmail ? 'Reset login' : 'Create login'}</button></div></article>)}</div> : <p className="mt-3 text-sm text-[#65766B]">No buyers or aggregators recorded.</p>}
      </section>
      <section id="harvest" style={activeSection !== 'harvest' ? { display: 'none' } : undefined} className="mt-5 scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Harvest, delivery and payment</h2><p className="mt-1 text-sm text-[#65766B]">Track each lot from expected harvest through delivery and farmer payment.</p><form onSubmit={submitLot} className="mt-4 grid gap-3 rounded-xl bg-[#F7FAF8] p-4 sm:grid-cols-3"><label className="text-sm font-bold">Plot<select required value={lotForm.plotId} onChange={event => setLotForm({ ...lotForm, plotId: event.target.value })} className={field}><option value="">Choose plot</option>{plots.map(row => <option key={row.id} value={row.id}>{row.value.farmer} Â· {row.value.crop} Â· {row.value.areaHa || row.value.claimedHa} ha</option>)}</select></label><label className="text-sm font-bold">Season<input required value={lotForm.season} onChange={event => setLotForm({ ...lotForm, season: event.target.value })} placeholder="e.g. 2026 wet season" className={field} /></label><label className="text-sm font-bold">Expected quantity (kg)<input type="number" min="1" step="1" value={lotForm.quantityKg} onChange={event => setLotForm({ ...lotForm, quantityKg: event.target.value })} className={field} /></label><button disabled={busy || !plots.length} className="rounded-full bg-[#0E2E1F] px-4 py-3 text-sm font-extrabold text-white disabled:opacity-50 sm:col-span-3">Create harvest lot</button></form>
        {lots.length ? <div className="mt-4 divide-y">{lots.map(lot => { const next: Record<string, string> = { planned: 'harvest_ready', harvest_ready: 'collected', collected: 'delivered', delivered: 'paid' }; const label: Record<string, string> = { harvest_ready: 'Mark harvest ready', collected: 'Record collection', delivered: 'Mark delivered', paid: 'Mark paid' }; return <article key={lot.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-extrabold">{lot.farmer_name} Â· {lot.crop} Â· {lot.season}</p><p className="mt-1 text-xs text-[#65766B]">{lot.quantity_kg ?? 'Quantity not set'} kg Â· {lot.status.replace('_', ' ')}{lot.evidence_status ? ` Â· GreenScape ${lot.evidence_status}` : ''}</p></div>{next[lot.status] && <button disabled={busy} onClick={() => void updateLot(lot, next[lot.status])} className="rounded-full border px-3 py-2 text-xs font-extrabold">{label[next[lot.status]]}</button>}</article>; })}</div> : <p className="mt-3 text-sm text-[#65766B]">No harvest lots yet.</p>}
        <div className="mt-5 grid gap-4 lg:grid-cols-2"><form onSubmit={submitDelivery} className="rounded-xl border border-[#E4EBE5] p-4"><h3 className="font-extrabold">Record aggregator delivery</h3><label className="mt-3 block text-sm font-bold">Collected lot<select required value={deliveryForm.lotId} onChange={event => setDeliveryForm({ ...deliveryForm, lotId: event.target.value })} className={field}><option value="">Choose collected lot</option>{lots.filter(lot => lot.status === 'collected').map(lot => <option key={lot.id} value={lot.id}>{lot.farmer_name} Â· {lot.crop} Â· {lot.quantity_kg || '?'} kg</option>)}</select></label><label className="mt-3 block text-sm font-bold">Aggregator<select required value={deliveryForm.aggregatorId} onChange={event => setDeliveryForm({ ...deliveryForm, aggregatorId: event.target.value })} className={field}><option value="">Choose aggregator</option>{aggregators.map(row => <option key={row.id} value={row.id}>{row.value.name}</option>)}</select></label><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold">Delivered weight (kg)<input required type="number" min="0.01" step="0.01" value={deliveryForm.quantityKg} onChange={event => setDeliveryForm({ ...deliveryForm, quantityKg: event.target.value })} className={field} /></label><label className="text-sm font-bold">Delivery date<input required type="date" value={deliveryForm.date} onChange={event => setDeliveryForm({ ...deliveryForm, date: event.target.value })} className={field} /></label></div><button disabled={busy} className="mt-3 w-full rounded-full bg-[#1A7A4A] px-4 py-3 text-sm font-extrabold text-white">Save delivery</button></form>
          <form onSubmit={submitPayment} className="rounded-xl border border-[#E4EBE5] p-4"><h3 className="font-extrabold">Record payment due</h3><label className="mt-3 block text-sm font-bold">Delivery<select required value={paymentForm.deliveryId} onChange={event => setPaymentForm({ ...paymentForm, deliveryId: event.target.value })} className={field}><option value="">Choose delivery</option>{deliveries.map(row => <option key={row.id} value={row.id}>{row.value.farmerName} Â· {row.value.aggregatorName} Â· {row.value.quantityKg} kg</option>)}</select></label><label className="mt-3 block text-sm font-bold">Gross sale amount (â‚¦)<input required type="number" min="0.01" step="0.01" value={paymentForm.grossAmount} onChange={event => setPaymentForm({ ...paymentForm, grossAmount: event.target.value })} className={field} /></label><button disabled={busy || !deliveries.length} className="mt-3 w-full rounded-full bg-[#0E2E1F] px-4 py-3 text-sm font-extrabold text-white">Calculate and record 95/5 split</button></form></div>
        {payments.length > 0 && <div className="mt-4 divide-y">{payments.map(row => <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-extrabold">{row.value.farmerName} Â· â‚¦{Number(row.value.grossAmount).toLocaleString()}</p><p className="mt-1 text-xs text-[#65766B]">Farmer â‚¦{Number(row.value.farmerShare).toLocaleString()} Â· FAaaS â‚¦{Number(row.value.faaasCommission).toLocaleString()} Â· {row.value.status}</p></div>{row.value.status !== 'Paid' && <button disabled={busy} onClick={() => void markPaymentPaid(row)} className="rounded-full border px-3 py-2 text-xs font-extrabold">Mark paid</button>}</article>)}</div>}
      </section>
      <section id="traceability" style={activeSection !== 'traceability' ? { display: 'none' } : undefined} className="mt-5 rounded-3xl bg-white p-5 shadow-sm"><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">FIELD-TO-MARKET CHAIN</p><h2 className="mt-1 text-lg font-extrabold">Trace a harvest lot to its origin</h2><label className="mt-4 block max-w-xl text-sm font-bold">Harvest lot<select value={selectedLot?.id || ''} onChange={event => setTraceLotId(event.target.value)} className={field}><option value="">Choose a lot</option>{lots.map(lot => <option key={lot.id} value={lot.id}>{lot.id.slice(0,8)} ? {lot.farmer_name} ? {lot.crop} ? {lot.season}</option>)}</select></label>
        {selectedLot ? <><div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{[
          ['Farmer', traceFarmer?.value.name || selectedLot.farmer_name || 'Record unavailable', traceFarmer?.id || selectedLot.farmer_id],
          ['Agent', tracePlot?.value.agentName || traceFarmer?.value.agentName || 'Assignment not recorded', tracePlot?.value.unique_agent_id || traceFarmer?.value.unique_agent_id || ''],
          ['Plot', tracePlot?.value.community || selectedLot.community || 'Plot record', selectedLot.plot_id],
          ['Imagery job', traceJob ? `${traceJob.status} ? ${traceJob.model_version}` : 'No linked evidence job', selectedLot.evidence_job_id || ''],
          ['Evidence', traceJob?.review_status || (traceJob?.evidence ? 'Awaiting HQ review' : 'Not available'), traceJob?.id || ''],
          ['Harvest lot', `${selectedLot.crop} ? ${selectedLot.quantity_kg ?? 'quantity pending'} kg`, selectedLot.status],
          ['Aggregator handoff', traceDelivery ? traceDelivery.value.aggregatorName : 'No delivery recorded', traceDelivery?.value.deliveryDate || ''],
          ['Buyer payment', tracePayment ? tracePayment.value.status : traceAggregator ? 'Aggregator linked; payment not recorded' : 'No payment record', tracePayment ? `${tracePayment.value.grossAmount} total` : ''],
        ].map(([label,value,ref]) => <article key={label} className="rounded-xl border border-[#E4EBE5] p-3"><small className="font-extrabold uppercase tracking-wide text-[#748477]">{label}</small><b className="mt-1 block text-sm">{value}</b><span className="mt-1 block break-all text-[11px] text-[#748477]">{ref || 'Not linked'}</span></article>)}</div><p className="mt-4 rounded-xl bg-[#F7FAF8] p-3 text-xs text-[#65766B]">This view follows saved references between records. Missing links are shown as unavailable; they are not inferred.</p></> : <p className="mt-4 text-sm text-[#65766B]">Create a harvest lot to inspect its linked records.</p>}</section>
      <section id="reports" style={activeSection !== 'reports' ? { display: 'none' } : undefined} className="mt-5 rounded-3xl bg-white p-5 shadow-sm"><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">PILOT REPORTING</p><h2 className="mt-1 text-lg font-extrabold">Download current operational records</h2><p className="mt-1 text-sm text-[#65766B]">Exports reflect records currently loaded by this HQ account and honor the search filter below. They contain personal data where the source record includes it.</p><label className="mt-3 flex max-w-xl items-center gap-2 rounded-xl border border-[#DCE9DF] px-3"><Search size={16} className="text-[#748477]" /><input value={reportFilter} onChange={event => setReportFilter(event.target.value)} placeholder="Filter exports by farmer, agent, LGA, crop, or status" className="w-full py-2.5 text-sm outline-none" /></label><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[
        ['Farmers', farmers.map(row => ({ id: row.id, ...row.value }))], ['Agents', agents.map(row => ({ id: row.id, ...row.value }))], ['Plots', plots.map(row => ({ id: row.id, ...row.value }))], ['Analyses', analyses.map(job => ({ job_id: job.id, plot_id: job.plot_id, farmer: job.farmer_name, crop: job.declared_crop, status: job.status, review_status: job.review_status, model_version: job.model_version, area_ha: job.analysed_area_ha, flags: (job.flags || []).length }))], ['Harvest lots', lots], ['Deliveries', deliveries.map(row => ({ id: row.id, ...row.value }))], ['Payments', payments.map(row => ({ id: row.id, ...row.value }))], ['Field tasks', tasks.map(row => ({ id: row.id, ...row.value }))], ['Applications', [...applications.map(app => ({ id: app.id, kind: 'farmer', status: app.status, state: app.profile.state, lga: app.profile.lga, crop: app.profile.crop })), ...agentApplications.map(app => ({ id: app.id, kind: 'agent', status: app.status, state: app.profile.state, lga: app.profile.lga }))]],
      ].map(([label, rows]: any) => <button key={label} onClick={() => exportCsv(`faaas-${String(label).toLowerCase().replaceAll(' ', '-')}.csv`, rows)} className="flex items-center justify-between rounded-xl border border-[#DCE9DF] p-4 text-left text-sm font-extrabold hover:bg-[#F7FAF8]"><span>{label}<small className="mt-1 block font-semibold text-[#65766B]">{rows.length} records</small></span><Download size={17} className="text-[#1A7A4A]" /></button>)}</div></section>
      <section style={activeSection !== 'profile' ? { display: 'none' } : undefined} className="mt-5 max-w-2xl rounded-3xl bg-white p-5 shadow-sm"><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">MAIN OFFICE</p><h2 className="mt-2 text-xl font-extrabold">Profile</h2><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-[#65766B]">Signed-in account</dt><dd className="mt-1 font-bold">{accountEmail || 'HQ account'}</dd></div><div><dt className="text-[#65766B]">Access</dt><dd className="mt-1 font-bold">Main Office</dd></div></dl><p className="mt-4 text-sm text-[#65766B]">Account access is managed by FAaaS administration. Contact the administrator to change protected account details.</p></section>
      <section id="integrations" style={activeSection !== 'integrations' ? { display: 'none' } : undefined} className="mt-5 grid gap-4 xl:grid-cols-2"><article className="rounded-3xl bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Integration and webhook activity</h2><p className="mt-1 text-sm text-[#65766B]">Latest sync events and inbound webhook receipts recorded in D1.</p>{operations.sync_events.length ? <div className="mt-3 divide-y">{operations.sync_events.map(event => <div key={event.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span><b>{event.target} ? {event.entity_type}</b><small className="mt-1 block break-all text-xs text-[#65766B]">{event.entity_id} ? {new Date(event.created_at).toLocaleString()}</small>{event.error && <small className="mt-1 block text-red-700">{event.error}</small>}</span><span className={`h-fit rounded-full px-2.5 py-1 text-xs font-extrabold ${event.status === 'completed' ? 'bg-[#E8F2EB] text-[#1A7A4A]' : event.status === 'failed' ? 'bg-red-50 text-red-700' : 'bg-[#FFF3C4] text-[#745900]'}`}>{event.status}</span></div>)}</div> : <p className="mt-3 text-sm text-[#65766B]">No integration sync events have been recorded yet.</p>}<h3 className="mt-5 font-extrabold">WhatsApp webhook receipts</h3>{operations.webhook_events.length ? <p className="mt-2 text-sm">{operations.webhook_events.length} recent event(s); latest {new Date(operations.webhook_events[0].created_at).toLocaleString()}.</p> : <p className="mt-2 text-sm text-[#65766B]">No webhook events recorded.</p>}</article>
        <article className="rounded-3xl bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">HQ activity log</h2><p className="mt-1 text-sm text-[#65766B]">Record creates, updates, application decisions, evidence reviews, and lot status changes.</p>{operations.audit_events.length ? <div className="mt-3 max-h-[34rem] divide-y overflow-y-auto">{operations.audit_events.map(event => <article key={event.id} className="py-3 text-sm"><div className="flex justify-between gap-3"><b>{event.action.replaceAll('.', ' ')}</b><small className="shrink-0 text-[#748477]">{new Date(event.created_at).toLocaleString()}</small></div><p className="mt-1 break-all text-xs text-[#65766B]">{event.entity_type} ? {event.entity_id} ? {event.actor_email}</p>{event.summary?.note && <p className="mt-1 text-xs">Review note: {event.summary.note}</p>}</article>)}</div> : <p className="mt-3 text-sm text-[#65766B]">No audited HQ actions recorded yet.</p>}</article></section>
    </div></div>{mapBoundary && <PlotBoundaryEditor points={mapBoundary.points} onChange={points => setMapBoundary({ ...mapBoundary, points })} onClose={useMapBoundary} />}{analysisOpen && <PlotAnalysisPanel cookieAuth={token === COOKIE_SESSION} onClose={() => { setAnalysisOpen(false); if (token) void load(token); }} />}{credentialAggregator && <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4"><form onSubmit={provisionAggregatorCredentials} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">AGGREGATOR PORTAL ACCESS</p><h2 className="mt-1 text-xl font-extrabold">{credentialAggregator.value.name}</h2></div><button type="button" onClick={() => { setCredentialAggregator(null); setAggregatorCredentialForm({ email: '', password: '', confirm: '' }); }} aria-label="Close" className="rounded-full bg-[#EEF2EF] px-3 py-2 font-bold">Ã—</button></div><label className="mt-4 block text-sm font-bold">Aggregator email<input required type="email" autoComplete="off" value={aggregatorCredentialForm.email} onChange={event => setAggregatorCredentialForm({ ...aggregatorCredentialForm, email: event.target.value })} className={field} /></label><label className="mt-3 block text-sm font-bold">Temporary password (14+ characters)<input required minLength={14} type="password" autoComplete="new-password" value={aggregatorCredentialForm.password} onChange={event => setAggregatorCredentialForm({ ...aggregatorCredentialForm, password: event.target.value })} className={field} /></label><label className="mt-3 block text-sm font-bold">Confirm password<input required minLength={14} type="password" autoComplete="new-password" value={aggregatorCredentialForm.confirm} onChange={event => setAggregatorCredentialForm({ ...aggregatorCredentialForm, confirm: event.target.value })} className={field} /></label>{error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}<button disabled={busy} className="mt-4 w-full rounded-full bg-[#1A7A4A] px-4 py-3 font-extrabold text-white">{busy ? 'Savingâ€¦' : 'Save aggregator sign-in'}</button><p className="mt-3 text-xs leading-relaxed text-[#65766B]">The password is saved as a one-way hash. Share the temporary password privately.</p></form></div>}{credentialAgent && <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4"><form onSubmit={provisionAgentCredentials} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">AGENT PORTAL ACCESS</p><h2 className="mt-1 text-xl font-extrabold">{credentialAgent.value.name}</h2><p className="mt-1 text-xs text-[#65766B]">{credentialAgent.value.unique_agent_id || credentialAgent.value.agentId}</p></div><button type="button" onClick={() => { setCredentialAgent(null); setCredentialForm({ email: '', password: '', confirm: '' }); }} aria-label="Close" className="rounded-full bg-[#EEF2EF] px-3 py-2 font-bold">Ã—</button></div><label className="mt-4 block text-sm font-bold">Agent email<input required type="email" autoComplete="off" value={credentialForm.email} onChange={event => setCredentialForm({ ...credentialForm, email: event.target.value })} className={field} /></label><label className="mt-3 block text-sm font-bold">Temporary password (at least 14 characters)<input required minLength={14} type="password" autoComplete="new-password" value={credentialForm.password} onChange={event => setCredentialForm({ ...credentialForm, password: event.target.value })} className={field} /></label><label className="mt-3 block text-sm font-bold">Confirm password<input required minLength={14} type="password" autoComplete="new-password" value={credentialForm.confirm} onChange={event => setCredentialForm({ ...credentialForm, confirm: event.target.value })} className={field} /></label>{error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}<button disabled={busy} className="mt-4 w-full rounded-full bg-[#1A7A4A] px-4 py-3 font-extrabold text-white">{busy ? 'Savingâ€¦' : 'Create agent sign-in'}</button><p className="mt-3 text-xs leading-relaxed text-[#65766B]">The password is stored as a one-way hash. The authenticator setup key is shown once after saving. Share both with the agent through a private channel.</p></form></div>}</main>;
}
