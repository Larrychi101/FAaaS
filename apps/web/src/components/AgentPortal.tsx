import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Camera, Check, ClipboardList, Leaf, LogOut, MapPin, MessageCircle, Phone, RefreshCw, Sprout, Users } from 'lucide-react';
import PlotAnalysisPanel from './PlotAnalysisPanel';
import BoundaryTrackCapture from './BoundaryTrackCapture';

const API = ((import.meta.env.DEV ? 'http://127.0.0.1:8793' : (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || ''))).replace(/\/+$/, '');
type AgentDashboard = {
  agent: { id: string; name: string; phone?: string | null; unique_agent_id?: string; community?: string; lga?: string; state?: string };
  whatsapp?: { linked: boolean; status: string; phone: string | null; linked_at: string | null };
  summary: { farmers: number; plots: number; tasks: number; applications: number; claimed_area_ha: number };
  farmer_applications: Array<{ id: string; status: string; profile: { name: string; phone: string; crop: string; otherCrop?: string; claimedAreaHa: number; village: string; ward: string; clan: string; autonomousCommunity: string; language: string }; postcode?: string | null; postcode_result?: unknown; created_at: string }>;
  farmers: Array<{ id: string; name: string; phone?: string; community?: string; plot_count: number }>;
  plots: Array<{ id: string; farmer_id: string; farmer_name: string; crop: string; claimed_area_ha: number; community?: string; profile?: any; latest_job_id?: string; latest_job_status?: string; latest_review_state?: string; review_flags: unknown[] }>;
  tasks: Array<{ id: string; title: string; detail?: string; time?: string; done?: boolean; status?: string; taskType?: string; facId?: string }>;
  correction_tasks: Array<{ id: string; job_id: string; plot_id: string; farmer_id: string; farmer_name: string; title: string; reason: string; status: string; open_pins: number }>;
};
class AgentApiError extends Error { constructor(message: string, readonly status: number) { super(message); } }

const tabs = [
  { id: 'today', label: 'Today Work' },
  { id: 'farmers', label: 'My Farmers' },
  { id: 'photo', label: 'Send Photo or Report' },
  { id: 'messages', label: 'Messages Sent' },
  { id: 'profile', label: 'Profile' },
];
const card = 'rounded-3xl border border-[var(--line,#dfe7df)] bg-white p-5 shadow-sm';

async function getDashboard(): Promise<AgentDashboard> {
  const response = await fetch(`${API}/agent/dashboard`, { credentials: 'include' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new AgentApiError(data.error === 'unauthorized' ? 'This account does not have agent portal access.' : (data.error || `Request failed (${response.status})`), response.status);
  return data;
}
function messageForError(reason: unknown, fallback: string) {
  if (reason instanceof TypeError) return 'Cannot connect to the sign-in service. Check your internet connection and try again.';
  return reason instanceof Error ? reason.message : fallback;
}
function whatsappHref(phone?: string) {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `234${digits.slice(1)}`;
  return digits.length >= 10 ? `https://wa.me/${digits}` : null;
}

export default function AgentPortal() {
  const [token, setToken] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<AgentDashboard | null>(null);
  const [query, setQuery] = useState('');
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [correctionDetails, setCorrectionDetails] = useState<Record<string, any>>({});
  const [correctionBusy, setCorrectionBusy] = useState(false);
  const [activeSection, setActiveSection] = useState('today');
  const [whatsappLink, setWhatsappLink] = useState('');
  const [whatsappLinkBusy, setWhatsappLinkBusy] = useState(false);
  const [whatsappLinkError, setWhatsappLinkError] = useState('');
  const [taskBusy, setTaskBusy] = useState(false);

  function expireSession(message = 'Your session expired. Sign in again.') {
    setToken(null); setData(null); setCorrectionDetails({}); setError(message);
  }

  const refresh = useCallback(async (_activeToken: string) => {
    setBusy(true); setError('');
    try { setData(await getDashboard()); }
    catch (reason) {
      if (reason instanceof AgentApiError && reason.status === 401) expireSession();
      else setError(messageForError(reason, 'Unable to load your dashboard.'));
    }
    finally { setBusy(false); }
  }, []);

  async function openCorrection(taskId: string, jobId: string) {
    if (!token) return;
    setCorrectionBusy(true); setError('');
    try {
      const response = await fetch(`${API}/v1/plot-analyses/${encodeURIComponent(jobId)}`, { credentials: 'include' });
      const body = await response.json().catch(() => ({}));
      if (response.status === 401) { expireSession(); return; }
      if (!response.ok) throw new Error(body.error || `Request failed (${response.status}).`);
      setCorrectionDetails(current => ({ ...current, [taskId]: body }));
    } catch (reason) { setError(messageForError(reason, 'Could not load the correction check.')); }
    finally { setCorrectionBusy(false); }
  }

  async function updateCorrectionPin(taskId: string, jobId: string, pinId: string) {
    if (!token) return;
    setCorrectionBusy(true); setError('');
    try {
      const response = await fetch(`${API}/v1/plot-analyses/${encodeURIComponent(jobId)}/pins/${encodeURIComponent(pinId)}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json', 'X-FAaaS-CSRF': '1' }, body: JSON.stringify({ status: 'checked' }) });
      const body = await response.json().catch(() => ({}));
      if (response.status === 401) { expireSession(); return; }
      if (!response.ok) throw new Error(body.error || `Request failed (${response.status}).`);
      await openCorrection(taskId, jobId); await refresh(token);
    } catch (reason) { setError(messageForError(reason, 'Could not update the correction pin.')); }
    finally { setCorrectionBusy(false); }
  }

  async function updateCorrectionTask(taskId: string, status: 'in_progress' | 'completed') {
    if (!token) return;
    setCorrectionBusy(true); setError('');
    try {
      const response = await fetch(`${API}/v1/agent/correction-tasks/${encodeURIComponent(taskId)}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json', 'X-FAaaS-CSRF': '1' }, body: JSON.stringify({ status }) });
      const body = await response.json().catch(() => ({}));
      if (response.status === 401) { expireSession(); return; }
      if (!response.ok) throw new Error(body.error || `Request failed (${response.status}).`);
      await refresh(token);
    } catch (reason) { setError(messageForError(reason, 'Could not update the correction task.')); }
    finally { setCorrectionBusy(false); }
  }

  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: 'include' }).then(async response => {
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.user?.role === 'agent') { setToken('cookie'); await refresh('cookie'); }
      else if (response.status !== 401) setError('Could not check your sign-in. Please retry.');
    }).catch(reason => setError(messageForError(reason, 'Please sign in to the agent portal.'))).finally(() => setChecking(false));
  }, [refresh]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch(`${API}/auth/login`, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', 'X-FAaaS-CSRF': '1' }, body: JSON.stringify({ email, password }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.user?.role !== 'agent') {
        const message = response.status === 401 ? 'Email or password was not accepted.' : (result.message || result.error || 'Unable to sign in.');
        throw new Error(message);
      }
      setToken('cookie'); setPassword(''); await refresh('cookie');
    } catch (reason) { setError(messageForError(reason, 'Unable to sign in.')); }
    finally { setBusy(false); }
  }

  async function requestPasswordReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setResetNotice('');
    try {
      const response = await fetch(`${API}/auth/agent/password-reset/request`, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', 'X-FAaaS-CSRF': '1' }, body: JSON.stringify({ email: resetEmail }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not request a password reset.');
      setResetNotice(result.message || 'If an active agent account matches that email, reset instructions will be sent shortly.');
    } catch (reason) { setError(messageForError(reason, 'Could not request a password reset.')); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include', headers: { 'X-FAaaS-CSRF': '1' } }).catch(() => {});
    setToken(null); setData(null);
  }

  async function updateFieldTask(taskId: string, status: 'in_progress' | 'completed') {
    const completionNote = status === 'completed' ? window.prompt('Briefly note the field work completed (at least 10 characters).') || '' : '';
    if (status === 'completed' && completionNote.trim().length < 10) return;
    setTaskBusy(true); setError('');
    try {
      const response = await fetch(`${API}/v1/agent/tasks/${encodeURIComponent(taskId)}/status`, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', 'X-FAaaS-CSRF': '1' }, body: JSON.stringify({ status, completion_note: completionNote }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || result.error || `Request failed (${response.status}).`);
      if (token) await refresh(token);
    } catch (reason) { setError(messageForError(reason, 'Could not update the field task.')); }
    finally { setTaskBusy(false); }
  }

  async function createWhatsAppLink() {
    setWhatsappLinkBusy(true); setWhatsappLinkError(''); setWhatsappLink('');
    try {
      const response = await fetch(`${API}/v1/agent/whatsapp-link`, { method: 'POST', credentials: 'include', headers: { 'X-FAaaS-CSRF': '1' } });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.link !== 'string') throw new Error(result.message || (result.error === 'whatsapp_intake_paused' ? 'WhatsApp linking is paused by Main Office.' : 'Could not create a WhatsApp link.'));
      setWhatsappLink(result.link);
    } catch (reason) { setWhatsappLinkError(messageForError(reason, 'Could not create a WhatsApp link.')); }
    finally { setWhatsappLinkBusy(false); }
  }

  const filteredFarmers = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return data?.farmers ?? [];
    return (data?.farmers ?? []).filter(farmer => `${farmer.name} ${farmer.phone ?? ''} ${farmer.community ?? ''}`.toLowerCase().includes(needle));
  }, [data, query]);

  const pendingApplications = useMemo(() => (data?.farmer_applications ?? []).filter(application => application.status === 'pending'), [data]);
  const outstandingTasks = data ? data.tasks.filter(task => !task.done).length + data.correction_tasks.length : 0;
  const photoWaiting = data ? data.plots.filter(plot => plot.latest_review_state === 'waiting_main_office').length : 0;
  const photoAccepted = data ? data.plots.filter(plot => plot.latest_review_state === 'accepted').length : 0;

  if (checking) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] font-semibold text-[#10251B]" role="status" aria-live="polite">Checking agent access…</main>;
  if (!token) return <main className="grid min-h-screen place-items-center overflow-x-hidden bg-[#F7F8F5] px-4 py-10 text-[#10251B]"><section className="box-border w-full min-w-0 max-w-[calc(100vw-2rem)] rounded-[2rem] bg-white p-6 shadow-xl sm:p-8"><a href="/" className="font-display text-3xl font-semibold">FAaaS<span className="text-[#1A7A4A]">.</span></a><p className="mt-6 text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">AGENT PORTAL</p>{resetMode ? <><h1 className="mt-2 text-2xl font-extrabold">Reset your password</h1><p className="mt-2 text-sm leading-relaxed text-[#5A6E63]">Enter the email address on your agent account. If it matches an active account, we?ll send a secure reset link.</p><form onSubmit={requestPasswordReset} className="mt-6 space-y-4"><label className="block text-sm font-bold">Agent email<input required type="email" autoComplete="email" value={resetEmail} onChange={event => setResetEmail(event.target.value)} className="mt-1 box-border w-full min-w-0 rounded-xl border border-[#DCE9DF] px-4 py-3" /></label>{error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{error}</p>}{resetNotice && <p role="status" aria-live="polite" className="rounded-xl bg-[#E8F2EB] px-3 py-2 text-sm font-semibold text-[#0E2E1F]">{resetNotice}</p>}<button type="submit" disabled={busy} aria-busy={busy} className="w-full rounded-xl bg-[#1A7A4A] px-5 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? 'Sending?' : 'Send reset link'}</button><button type="button" onClick={() => { setResetMode(false); setError(''); setResetNotice(''); }} className="w-full rounded-xl border border-[#DCE9DF] px-5 py-3 font-bold">Back to sign in</button></form></> : <><h1 className="mt-2 text-2xl font-extrabold">Agent sign in</h1><p className="mt-2 text-sm leading-relaxed text-[#5A6E63]">Sign in with your agent email and password.</p><form onSubmit={signIn} className="mt-6 space-y-4"><label className="block text-sm font-bold">Email<input required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} className="mt-1 box-border w-full min-w-0 rounded-xl border border-[#DCE9DF] px-4 py-3" /></label><label className="block text-sm font-bold">Password<input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 box-border w-full min-w-0 rounded-xl border border-[#DCE9DF] px-4 py-3" /></label><button type="button" onClick={() => { setResetEmail(email); setResetMode(true); setError(''); setResetNotice(''); }} className="text-sm font-bold text-[#1A7A4A] underline underline-offset-2">Forgot password?</button>{error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{error}</p>}<button type="submit" disabled={busy} aria-busy={busy} className="w-full rounded-xl bg-[#1A7A4A] px-5 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? 'Please wait?' : 'Sign in'}</button></form></>}<div className="mt-5 text-center text-xs font-bold"><a href="/" className="text-[#1A7A4A]">Public home</a></div></section></main>;

  if (!data) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] px-4 text-[#10251B]" role="status" aria-live="polite"><div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-sm">{error ? <><p role="alert" className="font-semibold text-red-800">{error}</p><button onClick={() => void refresh(token)} disabled={busy} className="mt-4 rounded-full bg-[#1A7A4A] px-5 py-3 font-extrabold text-white disabled:opacity-60">{busy ? 'Retrying…' : 'Retry dashboard'}</button></> : <p className="font-semibold">Loading agent dashboard…</p>}</div></main>;

  return <main className="mx-auto min-h-screen max-w-6xl px-4 pb-20 text-[#10251B] sm:px-6">
    <header data-safe-area-sticky-top className="sticky top-0 z-40 bg-[var(--cream,#f7f8f3)]/95 backdrop-blur">
      <div className="flex h-16 items-center gap-3">
        <a href="/" aria-label="FAaaS home" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0E2E1F] text-[#F2C94C]"><Sprout size={20} /></a>
        <h1 className="truncate font-display text-lg font-black sm:text-2xl">Agent — Your Page</h1>
        {data?.agent.unique_agent_id && <span className="hidden rounded-full border border-[#DCE9DF] bg-white px-3 py-1 text-xs font-extrabold sm:inline">{data.agent.unique_agent_id}</span>}
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <button onClick={() => setActiveSection('messages')} aria-label="Messages sent" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white"><MessageCircle size={20} /></button>
          <button onClick={() => setActiveSection('profile')} aria-label="Agent profile" className="grid h-11 w-11 place-items-center rounded-full bg-[#1A7A4A] font-black text-white">{data?.agent.name.split(' ').map(part => part[0]).slice(0, 2).join('') || 'A'}</button>
          <button onClick={() => token && refresh(token)} disabled={busy} aria-label="Refresh dashboard" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white"><RefreshCw size={18} className={busy ? 'animate-spin' : ''} /></button>
          <button onClick={signOut} aria-label="Sign out" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white"><LogOut size={18} /></button>
        </div>
      </div>
      <nav aria-label="Agent dashboard sections" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3">
        {tabs.map(tab => <button key={tab.id} onClick={() => setActiveSection(tab.id)} className={`min-h-12 shrink-0 rounded-full px-4 text-sm font-bold ${activeSection === tab.id ? 'bg-[#1A7A4A] text-white shadow' : 'border border-[var(--line,#dfe7df)] bg-white text-[#596D60]'}`}>{tab.label}</button>)}
      </nav>
    </header>

    <div className="pt-4">
      {error && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800"><p role="alert">{error}</p><button onClick={() => token && refresh(token)} className="rounded-full border border-red-200 px-4 py-2 font-bold">Retry</button></div>}
      {!data && !error && <p role="status" className="rounded-2xl bg-white p-5 text-sm font-semibold">Loading assigned records…</p>}

      {data && <>
        <section hidden={activeSection !== 'today'} className="space-y-5">
          <div className="rounded-[2rem] bg-[#1A7A4A] p-6 text-white">
            <p className="font-bold text-[#F2C94C]">Hello, {data.agent.name}</p>
            <h2 className="mt-1 font-display text-2xl font-black sm:text-3xl">Your work today in {data.agent.community || 'your community'}</h2>
            <p className="mt-2 text-white/85">You see only the farmers and field work assigned to your agent account.</p>
          </div>
          <article className={card}>
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg font-extrabold">WhatsApp field work</h2><p className="mt-1 text-sm text-[#65766B]">{data.whatsapp?.linked ? `Linked ${data.whatsapp.phone ? `number ${data.whatsapp.phone}` : 'number'}. Send MENU to view assigned tasks.` : data.agent.phone ? `Send the link message from your account phone (${data.agent.phone}).` : 'Your account phone is not recorded. Ask Main Office to add or correct it before linking WhatsApp.'}</p></div>{!data.whatsapp?.linked && Boolean(data.agent.phone) && <button disabled={whatsappLinkBusy} onClick={() => void createWhatsAppLink()} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{whatsappLinkBusy ? 'Preparing link…' : 'Link WhatsApp'}</button>}</div>
            {whatsappLinkError && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{whatsappLinkError}</p>}
            {whatsappLink && <div className="mt-3 rounded-xl bg-[#F2F7F3] p-3"><p className="text-sm font-semibold">This one-time link expires in 10 minutes. Open WhatsApp and send the prefilled link message.</p><a href={whatsappLink} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-10 items-center rounded-full bg-[#1A7A4A] px-4 text-sm font-extrabold text-white">Open WhatsApp</a></div>}
          </article>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[[Users, 'Farmers given to you', data.summary.farmers], [ClipboardList, 'Work waiting today', outstandingTasks], [Camera, 'Photo proof waiting check', photoWaiting], [Check, 'Photo proof accepted', photoAccepted]].map(([Icon, label, value]: any) => <article key={label} className={card}><Icon size={19} className="text-[#1A7A4A]" /><p className="mt-3 text-sm font-bold text-[#65766B]">{label}</p><p className="mt-1 text-3xl font-extrabold">{value}</p></article>)}</div>
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl font-black">Spots to check</h2><button onClick={() => setActiveSection('photo')} className="rounded-full bg-[#F2C94C] px-4 py-2.5 text-sm font-extrabold text-[#3A2A00]">Send Photo or Report</button></div>
            <div className="grid gap-4 md:grid-cols-2">{data.correction_tasks.map(task => <article key={task.id} className={card}><div className="flex items-start justify-between gap-3"><h3 className="font-display text-lg font-bold">{task.farmer_name} farm</h3><span className="rounded-full bg-[#FFF3C4] px-3 py-1 text-xs font-extrabold text-[#745900]">{task.status === 'in_progress' ? 'Started' : 'Spot to check'}</span></div><p className="mt-2 font-semibold">Main Office marked a spot to check.</p><p className="mt-1 text-sm leading-relaxed text-[#5A6E63]">{task.reason}</p><div className="mt-4 flex flex-wrap gap-2"><button disabled={correctionBusy || task.status === 'in_progress'} onClick={() => void updateCorrectionTask(task.id, 'in_progress')} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-60">{task.status === 'in_progress' ? 'Work started' : 'Start Work'}</button><button disabled={correctionBusy} onClick={() => void openCorrection(task.id, task.job_id)} className="rounded-full border border-[#DCE9DF] px-4 py-2.5 text-xs font-extrabold">{correctionDetails[task.id] ? 'Refresh check' : 'Open check and pins'}</button><button onClick={() => setActiveSection('photo')} className="rounded-full border border-[#DCE9DF] px-4 py-2.5 text-xs font-extrabold">Send Photo or Report</button></div>{correctionDetails[task.id] && <div className="mt-4 space-y-2">{correctionDetails[task.id].pins?.map((pin: any) => <div key={pin.id} className="rounded-2xl bg-[#F2F7F3] p-3"><p className="text-sm font-bold">{pin.note || 'Marked spot to check'} · {pin.status}</p><p className="mt-1 text-xs text-[#65766B]">{Number(pin.latitude).toFixed(5)}, {Number(pin.longitude).toFixed(5)}</p>{['waiting', 'sent_back', 'checking'].includes(pin.status) && <button disabled={correctionBusy} onClick={() => void updateCorrectionPin(task.id, task.job_id, pin.id)} className="mt-2 rounded-full bg-[#1A7A4A] px-3 py-2 text-xs font-extrabold text-white">Mark spot checked</button>}</div>)}<button disabled={correctionBusy || Number(task.open_pins) > 0} onClick={() => void updateCorrectionTask(task.id, 'completed')} className="rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold disabled:opacity-50">Mark farm visit complete</button></div>}</article>)}{!data.correction_tasks.length && <article className={`${card} border-dashed text-sm text-[#6A7B70]`}>No spot to check now.</article>}</div>
          </div>
          <div><h2 className="mb-3 font-display text-2xl font-black">Today Work</h2><div className="grid gap-4 md:grid-cols-2">{data.tasks.map(task => <article key={task.id} className={card}><div className="flex items-start justify-between gap-3"><h3 className="font-display text-lg font-bold">{task.title}</h3><span className={`rounded-full px-3 py-1 text-xs font-extrabold ${task.done ? 'bg-[#E8F2EB] text-[#1A7A4A]' : 'bg-[#FFF3C4] text-[#745900]'}`}>{task.done ? 'Done' : task.status === 'in_progress' ? 'In progress' : task.time || 'Waiting'}</span></div>{task.detail && <p className="mt-2 text-sm leading-relaxed text-[#5A6E63]">{task.detail}</p>}<div className="mt-4 flex flex-wrap gap-2">{!task.done && task.status !== 'in_progress' && <button disabled={taskBusy} onClick={() => void updateFieldTask(task.id, 'in_progress')} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50">Start task</button>}{!task.done && <button disabled={taskBusy} onClick={() => void updateFieldTask(task.id, 'completed')} className="rounded-full border border-[#DCE9DF] px-4 py-2.5 text-xs font-extrabold disabled:opacity-50">Mark field work complete</button>}<button onClick={() => setActiveSection('farmers')} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-xs font-extrabold text-white">Open My Farmers</button><button onClick={() => setActiveSection('photo')} className="rounded-full border border-[#DCE9DF] px-4 py-2.5 text-xs font-extrabold">Send Photo or Report</button></div></article>)}{!data.tasks.length && !data.correction_tasks.length && <p className={`${card} border-dashed text-sm text-[#6A7B70]`}>No work waiting today.</p>}</div></div>
        </section>

        <section hidden={activeSection !== 'farmers'}>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="font-display text-2xl font-black">My Farmers</h2><p className="mt-1 text-sm text-[#65766B]">Only farmers assigned to your agent account appear here.</p></div><label className="text-xs font-bold text-[#53675A]">Find a farmer<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, phone or community" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-2.5 text-sm sm:w-72" /></label></div>
          {filteredFarmers.length ? <div className="grid gap-4 md:grid-cols-2">{filteredFarmers.map(farmer => <article key={farmer.id} className={card}><div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-xl font-bold">{farmer.name}</h3><p className="mt-1 flex items-center gap-1 text-sm text-[#65766B]"><MapPin size={14} />{farmer.community || 'Community not set'}</p></div><span className="rounded-full bg-[#E8F2EB] px-3 py-1 text-xs font-extrabold text-[#1A7A4A]">{farmer.plot_count} {farmer.plot_count === 1 ? 'plot' : 'plots'}</span></div>{farmer.phone && <div className="mt-4 flex flex-wrap gap-2"><a href={`tel:${farmer.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DCE9DF] px-4 text-sm font-bold"><Phone size={15} />Call farmer</a>{whatsappHref(farmer.phone) && <a href={whatsappHref(farmer.phone)!} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DCE9DF] px-4 text-sm font-bold">WhatsApp farmer</a>}<button onClick={() => setActiveSection('photo')} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#E8F2EB] px-4 text-sm font-bold text-[#1A7A4A]"><Camera size={15} />Send Photo or Report</button></div>}</article>)}</div> : <p className={`${card} border-dashed text-sm text-[#65766B]`}>{query ? 'No matching farmers.' : 'No farmers are assigned yet. Contact Main Office if an assignment is missing.'}</p>}
          <div className="mt-8"><h2 className="font-display text-2xl font-black">New farmer applications</h2><p className="mt-1 text-sm text-[#65766B]">Review the details and contact the farmer to arrange a farm visit.</p>{pendingApplications.length ? <div className="mt-4 grid gap-4 md:grid-cols-2">{pendingApplications.map(application => <article key={application.id} className={card}><h3 className="font-display text-lg font-bold">{application.profile.name}</h3><p className="mt-2 text-sm">{application.profile.phone} · {application.profile.crop === 'Other' ? application.profile.otherCrop : application.profile.crop} · {application.profile.claimedAreaHa} ha</p><p className="mt-1 text-sm text-[#65766B]">{[application.profile.village, application.profile.autonomousCommunity, application.profile.clan, application.profile.ward].filter(Boolean).join(', ')}</p><p className="mt-3 text-sm font-bold">Farm postcode: {application.postcode || 'Not supplied'}</p>{application.postcode_result && <details className="mt-2"><summary className="cursor-pointer text-xs font-extrabold text-[#1A7A4A]">View postcode lookup result</summary><pre className="mt-2 max-h-32 overflow-auto rounded-xl bg-[#F7FAF8] p-3 text-[10px]">{JSON.stringify(application.postcode_result, null, 2)}</pre></details>}<a href={`tel:${application.profile.phone}`} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1A7A4A] px-4 text-sm font-bold text-white"><Phone size={15} />Call to arrange verification</a></article>)}</div> : <p className="mt-4 rounded-2xl border border-dashed border-[#B8CDBE] bg-white p-5 text-sm text-[#6A7B70]">No new applications for your territory.</p>}</div>
        </section>

        <section hidden={activeSection !== 'photo'}><div className="rounded-[2rem] bg-[#1A7A4A] p-6 text-white"><p className="font-bold text-[#F2C94C]">FIELD VISIT</p><h2 className="mt-1 font-display text-2xl font-black">Send a farm photo or report</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">Start an assigned visit here to record a walked GPS boundary, then use linked WhatsApp for categorized photos, location pins, notes, and submission. GreenScape requires georeferenced GeoTIFF or orthomosaic imagery.</p><button onClick={() => setAnalysisOpen(true)} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#F2C94C] px-5 font-extrabold text-[#3A2A00]"><Camera size={17} />Upload GeoTIFF for GreenScape</button></div><div className="mt-5"><h3 className="font-display text-xl font-bold">Your assigned plots</h3><div className="mt-3 grid gap-3 md:grid-cols-2">{data.plots.map(plot => <article key={plot.id} className={card}><p className="font-bold">{plot.farmer_name} · {plot.crop}</p><p className="mt-1 text-sm text-[#65766B]">{plot.community || 'Community not recorded'} · {Number(plot.claimed_area_ha).toFixed(2)} ha</p><p className="mt-3 text-xs font-bold text-[#65766B]">Picture check: {plot.latest_job_status || 'No picture check submitted'}{plot.latest_review_state ? ` · Main Office ${plot.latest_review_state}` : ''}</p><button onClick={() => setAnalysisOpen(true)} className="mt-3 rounded-full border border-[#DCE9DF] px-4 py-2.5 text-xs font-extrabold">Upload GeoTIFF</button><BoundaryTrackCapture plot={plot} tasks={data.tasks} /></article>)}{!data.plots.length && <p className={`${card} border-dashed text-sm text-[#65766B]`}>No plots are assigned yet. Contact Main Office before submitting farm imagery.</p>}</div></div></section>

        <section hidden={activeSection !== 'messages'}><div className="rounded-[2rem] bg-[#1A7A4A] p-6 text-white"><p className="font-bold text-[#F2C94C]">MESSAGES SENT</p><h2 className="mt-1 font-display text-2xl font-black">Your farmer conversations</h2><p className="mt-2 text-sm text-white/85">Call or open WhatsApp from an assigned farmer record. The app does not provide a saved outgoing message history yet.</p></div><div className="mt-5 grid gap-4 sm:grid-cols-2">{data.farmers.filter(farmer => farmer.phone).map(farmer => <article key={farmer.id} className={card}><h3 className="font-display text-lg font-bold">{farmer.name}</h3><p className="mt-1 text-sm text-[#65766B]">{farmer.community || 'Community not set'}</p><div className="mt-3 flex flex-wrap gap-2"><a href={`tel:${farmer.phone}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#DCE9DF] px-3 text-xs font-extrabold"><Phone size={14} />Call</a>{whatsappHref(farmer.phone) && <a href={whatsappHref(farmer.phone)!} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#DCE9DF] px-3 text-xs font-extrabold">Open WhatsApp</a>}</div></article>)}</div>{!data.farmers.some(farmer => farmer.phone) && <p className={`${card} mt-4 border-dashed text-sm text-[#65766B]`}>No farmer contact numbers are available.</p>}</section>

        <section hidden={activeSection !== 'profile'}><h2 className="font-display text-2xl font-black">Profile</h2><article className={`${card} mt-4 max-w-xl`}><div className="grid h-14 w-14 place-items-center rounded-full bg-[#1A7A4A] font-display text-xl font-black text-white">{data.agent.name.split(' ').map(part => part[0]).slice(0, 2).join('')}</div><h3 className="mt-4 font-display text-xl font-bold">{data.agent.name}</h3><p className="mt-2"><strong>Agent ID:</strong> {data.agent.unique_agent_id || 'Not assigned'}</p><p className="mt-2"><strong>Phone for WhatsApp linking:</strong> {data.agent.phone || 'Not recorded'}</p><p className="mt-2"><strong>Work area:</strong> {[data.agent.community, data.agent.lga, data.agent.state].filter(Boolean).join(', ') || 'Not recorded'}</p><p className="mt-4 text-sm leading-relaxed text-[#65766B]">Send the Link WhatsApp message from the phone number shown above. Ask Main Office to correct it if it is missing or outdated.</p></article></section>
      </>}
    </div>
    {analysisOpen && <PlotAnalysisPanel agentMode onClose={() => { setAnalysisOpen(false); if (token) void refresh(token); }} />}
  </main>;
}
