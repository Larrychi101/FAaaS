import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, ClipboardList, Leaf, ListTodo, LogOut, MapPin, Menu, PanelLeftClose, PanelLeftOpen, Phone, RefreshCw, Users, X } from 'lucide-react';
import PlotAnalysisPanel from './PlotAnalysisPanel';

const API = ((import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || '')).replace(/\/+$/, '');
type AgentDashboard = {
  agent: { id: string; name: string; unique_agent_id?: string; community?: string; lga?: string; state?: string };
  summary: { farmers: number; plots: number; tasks: number; applications:number; claimed_area_ha: number };
  farmer_applications: Array<{ id:string; status:string; profile:{name:string;phone:string;crop:string;otherCrop?:string;claimedAreaHa:number;village:string;ward:string;clan:string;autonomousCommunity:string;language:string}; postcode?:string|null; postcode_result?:unknown; created_at:string }>;
  farmers: Array<{ id: string; name: string; phone?: string; community?: string; plot_count: number }>;
  plots: Array<{ id: string; farmer_id: string; farmer_name: string; crop: string; claimed_area_ha: number; community?: string; profile?:any; latest_job_id?: string; latest_job_status?: string; review_flags: unknown[] }>;
  tasks: Array<{ id: string; title: string; detail?: string; time?: string; done?: boolean }>;
  correction_tasks: Array<{ id:string; job_id:string; plot_id:string; farmer_id:string; farmer_name:string; title:string; reason:string; status:string; open_pins:number }>;
};

async function getDashboard(token: string): Promise<AgentDashboard> {
  const response = await fetch(`${API}/agent/dashboard`, { headers: { authorization: `Bearer ${token}` } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error === 'unauthorized' ? 'This account does not have agent portal access.' : (data.error || `Request failed (${response.status})`));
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<AgentDashboard | null>(null);
  const [query, setQuery] = useState('');
  const [analysisOpen,setAnalysisOpen]=useState(false);
  const [correctionDetails,setCorrectionDetails]=useState<Record<string,any>>({});
  const [correctionBusy,setCorrectionBusy]=useState(false);
  const [activeSection,setActiveSection]=useState('overview');
  const [navCollapsed,setNavCollapsed]=useState(false);
  const [mobileNavOpen,setMobileNavOpen]=useState(false);
  const agentNavItems = [
    { id: 'overview', label: 'Overview', icon: Users },
    { id: 'applications', label: 'Farmer applications', icon: ClipboardList },
    { id: 'farmers', label: 'My farmers', icon: Users },
    { id: 'tasks', label: 'My tasks', icon: ListTodo },
    { id: 'plots', label: 'Plots & analysis', icon: Leaf },
  ];

  const refresh = useCallback(async (activeToken: string) => {
    setBusy(true); setError('');
    try { setData(await getDashboard(activeToken)); }
    catch (reason) { setError(messageForError(reason, 'Unable to load your dashboard.')); }
    finally { setBusy(false); }
  }, []);

  async function openCorrection(taskId:string,jobId:string){
    if(!token)return;setCorrectionBusy(true);setError('');
    try{const response=await fetch(`${API}/v1/plot-analyses/${encodeURIComponent(jobId)}`,{headers:{authorization:`Bearer ${token}`}});const body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body.error||`Request failed (${response.status}).`);setCorrectionDetails(current=>({...current,[taskId]:body}));}
    catch(issue){setError(issue instanceof Error?issue.message:'Could not load the correction check.');}finally{setCorrectionBusy(false);}
  }
  async function updateCorrectionPin(taskId:string,jobId:string,pinId:string){
    if(!token)return;setCorrectionBusy(true);setError('');
    try{const response=await fetch(`${API}/v1/plot-analyses/${encodeURIComponent(jobId)}/pins/${encodeURIComponent(pinId)}`,{method:'PATCH',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({status:'checked'})});const body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body.error||`Request failed (${response.status}).`);await openCorrection(taskId,jobId);await refresh(token);}
    catch(issue){setError(issue instanceof Error?issue.message:'Could not update the correction pin.');}finally{setCorrectionBusy(false);}
  }
  async function finishCorrectionTask(taskId:string){
    if(!token)return;setCorrectionBusy(true);setError('');
    try{const response=await fetch(`${API}/v1/agent/correction-tasks/${encodeURIComponent(taskId)}`,{method:'PATCH',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({status:'completed'})});const body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body.error||`Request failed (${response.status}).`);await refresh(token);}
    catch(issue){setError(issue instanceof Error?issue.message:'Could not complete the correction task.');}finally{setCorrectionBusy(false);}
  }

  useEffect(() => {
    const existing = sessionStorage.getItem('faaas_session');
    if (!existing) { setChecking(false); return; }
    fetch(`${API}/auth/me`, { headers: { authorization: `Bearer ${existing}` } }).then(async response => {
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.user?.role !== 'agent') throw new Error('Sign in with an approved agent account.');
      setToken(existing); await refresh(existing);
    }).catch(reason => { sessionStorage.removeItem('faaas_session'); setError(messageForError(reason, 'Please sign in to the agent portal.')); }).finally(() => setChecking(false));
  }, [refresh]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.token) throw new Error(response.status === 401 ? 'Email or password was not accepted.' : (result.error || 'Unable to sign in.'));
      if (result.user?.role !== 'agent') throw new Error('This account does not have agent portal access.');
      sessionStorage.setItem('faaas_session', result.token); setToken(result.token); setPassword('');
      await refresh(result.token);
    } catch (reason) { setError(messageForError(reason, 'Unable to sign in.')); }
    finally { setBusy(false); }
  }

  async function signOut() {
    const current = sessionStorage.getItem('faaas_session');
    if (current) await fetch(`${API}/auth/logout`, { method: 'POST', headers: { authorization: `Bearer ${current}` } }).catch(() => {});
    sessionStorage.removeItem('faaas_session'); setToken(null); setData(null);
  }

  const filteredFarmers = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return data?.farmers ?? [];
    return (data?.farmers ?? []).filter(farmer => `${farmer.name} ${farmer.phone ?? ''} ${farmer.community ?? ''}`.toLowerCase().includes(needle));
  }, [data, query]);

  if (checking) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] font-semibold text-[#10251B]">Checking agent accessâ€¦</main>;
  if (!token) return <main className="grid min-h-screen place-items-center overflow-x-hidden bg-[#F7F8F5] px-4 py-10 text-[#10251B]"><section className="box-border w-full min-w-0 max-w-[calc(100vw-2rem)] rounded-[2rem] bg-white p-6 shadow-xl sm:p-8"><a href="/" className="font-display text-3xl font-semibold">FAaaS<span className="text-[#1A7A4A]">.</span></a><p className="mt-6 text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">AGENT PORTAL</p><h1 className="mt-2 text-2xl font-extrabold">Sign in to your field dashboard</h1><p className="mt-2 text-sm leading-relaxed text-[#5A6E63]">Enter the email and password provided for your agent account. If you have not received access details, contact your program administrator.</p><form onSubmit={signIn} className="mt-6 space-y-4"><label className="block text-sm font-bold">Email<input required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} className="mt-1 box-border w-full min-w-0 max-w-full rounded-xl border border-[#DCE9DF] px-4 py-3" /></label><label className="block text-sm font-bold">Password<input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 box-border w-full min-w-0 max-w-full rounded-xl border border-[#DCE9DF] px-4 py-3" /></label>{error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-[#1A7A4A] px-5 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? 'Signing inâ€¦' : 'Sign in'}</button></form><div className="mt-5 text-center text-xs font-bold"><a href="/" className="text-[#1A7A4A]">Public home</a></div></section></main>;

  return <main className="min-h-screen bg-[#F7F8F5] text-[#10251B]"><header className="sticky top-0 z-20 border-b border-[#0E2E1F]/10 bg-white/95"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6"><div className="flex items-center gap-2"><button onClick={() => setMobileNavOpen(true)} aria-label="Open navigation" className="rounded-xl border border-[#DCE9DF] p-2 md:hidden"><Menu size={18} /></button><a href="/" className="font-display text-xl font-extrabold">FAaaS<span className="text-[#1A7A4A]">.</span><span className="ml-2 text-xs font-bold text-[#748477]">AGENT PORTAL</span></a></div><div className="flex items-center gap-2"><button onClick={() => token && refresh(token)} disabled={busy} className="inline-flex items-center gap-2 rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold hover:bg-[#F7F8F5]" aria-label="Refresh dashboard"><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /><span className="hidden sm:inline">Refresh</span></button><button onClick={signOut} className="inline-flex items-center gap-2 rounded-full bg-[#0E2E1F] px-3 py-2 text-xs font-extrabold text-white"><LogOut size={14} />Sign out</button></div></div></header>
    <div className="flex min-h-[calc(100vh-58px)]">{mobileNavOpen && <button aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="fixed inset-0 z-40 bg-black/40 md:hidden" />}<aside aria-label="Agent dashboard navigation" className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#0E2E1F]/10 bg-white transition-all duration-200 md:sticky md:top-[58px] md:z-20 md:h-[calc(100vh-58px)] md:translate-x-0 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'} ${navCollapsed ? 'md:w-[76px]' : 'md:w-64'}`}><div className={`flex items-center border-b border-[#0E2E1F]/10 p-3 ${navCollapsed ? 'md:justify-center' : 'justify-between'}`}><span className={`text-xs font-extrabold uppercase tracking-widest text-[#748477] ${navCollapsed ? 'md:hidden' : ''}`}>Field work</span><button onClick={() => setNavCollapsed(value => !value)} aria-label={navCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={navCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="hidden rounded-xl border border-[#DCE9DF] p-2 md:inline-flex">{navCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button><button onClick={() => setMobileNavOpen(false)} aria-label="Close navigation" className="rounded-xl border border-[#DCE9DF] p-2 md:hidden"><X size={17} /></button></div><nav className="flex-1 space-y-1 p-3">{agentNavItems.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => { setActiveSection(item.id); setMobileNavOpen(false); }} title={navCollapsed ? item.label : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold ${activeSection === item.id ? 'bg-[#E8F2EB] text-[#1A7A4A]' : 'text-[#53675A] hover:bg-[#F7FAF8]'} ${navCollapsed ? 'md:justify-center md:px-2' : ''}`}><Icon size={18} className="shrink-0" /><span className={navCollapsed ? 'md:hidden' : ''}>{item.label}</span></button>; })}</nav></aside><div className="min-w-0 flex-1 px-4 py-7 sm:px-6 sm:py-10"><div hidden={activeSection !== 'overview'} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">YOUR FIELD OVERVIEW</p><h1 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">Hello, {data?.agent.name ?? 'Agent'}.</h1><p className="mt-2 text-sm text-[#5A6E63]">{[data?.agent.community, data?.agent.lga, data?.agent.state].filter(Boolean).join(' Â· ') || 'Your assigned farmer records'}</p></div>{data?.agent.unique_agent_id && <div className="w-fit rounded-2xl bg-white px-4 py-3 shadow-sm"><p className="text-[10px] font-extrabold tracking-widest text-[#6A7B70]">AGENT ID</p><p className="mt-1 text-lg font-extrabold text-[#0E2E1F]">{data.agent.unique_agent_id}</p></div>}</div>
      {error && <p role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
      {!data && !error && <p role="status" className="mt-5 rounded-2xl bg-white p-5 text-sm font-semibold">Loading assigned recordsâ€¦</p>}
      {data && <><section hidden={activeSection !== 'overview'} className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[[Users, 'Assigned farmers', data.summary.farmers], [ClipboardList, 'Registered plots', data.summary.plots], [ListTodo, 'Starter tasks', data.summary.tasks], [Leaf, 'Claimed farm area', `${data.summary.claimed_area_ha.toFixed(2)} ha`]].map(([Icon, label, value]: any) => <article key={label} className="rounded-2xl bg-white p-4 shadow-sm sm:p-5"><Icon size={19} className="text-[#1A7A4A]" /><p className="mt-3 text-xs font-bold text-[#6A7B70]">{label}</p><p className="mt-1 text-2xl font-extrabold text-[#0E2E1F]">{value}</p></article>)}</section>
        <section hidden={activeSection !== 'applications'} className="mt-8"><h2 className="text-xl font-extrabold text-[#0E2E1F]">New farmer applications</h2><p className="mt-1 text-sm text-[#6A7B70]">Postcode is an address reference. Verify the farm boundary with the farmer before recording a plot.</p>{data.farmer_applications.filter(a=>a.status==='pending').length?<div className="mt-4 grid gap-3 md:grid-cols-2">{data.farmer_applications.filter(a=>a.status==='pending').map(app=><article key={app.id} className="rounded-2xl border border-[#E4EBE5] bg-white p-4 shadow-sm"><h3 className="font-extrabold">{app.profile.name}</h3><p className="mt-2 text-sm">{app.profile.phone} · {app.profile.crop==='Other'?app.profile.otherCrop:app.profile.crop} · {app.profile.claimedAreaHa} ha</p><p className="mt-1 text-xs text-[#6A7B70]">{app.profile.village}, {app.profile.autonomousCommunity}, {app.profile.clan}, {app.profile.ward}</p><p className="mt-2 text-sm font-bold">Farm postcode: {app.postcode||'Not supplied'}</p>{app.postcode_result&&<details className="mt-2"><summary className="cursor-pointer text-xs font-extrabold text-[#1A7A4A]">View postcode lookup result</summary><pre className="mt-2 max-h-32 overflow-auto rounded-lg bg-[#F7FAF8] p-2 text-[10px]">{JSON.stringify(app.postcode_result,null,2)}</pre></details>}<a href={`tel:${app.profile.phone}`} className="mt-3 inline-flex rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold"><Phone size={13} className="mr-2"/>Call farmer to arrange verification</a></article>)}</div>:<p className="mt-3 rounded-2xl border border-dashed border-[#B8CDBE] bg-white p-5 text-sm text-[#6A7B70]">No new applications for your territory.</p>}</section><section hidden={activeSection !== 'farmers'} className="mt-8"><div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-xl font-extrabold text-[#0E2E1F]">Your farmers</h2><p className="mt-1 text-sm text-[#6A7B70]">Only farmers assigned to your agent account appear here.</p></div><label className="text-xs font-bold text-[#53675A]">Find a farmer<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, phone or community" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-2.5 text-sm sm:w-72" /></label></div>
          {filteredFarmers.length ? <div className="mt-4 grid gap-3 md:grid-cols-2">{filteredFarmers.map(farmer => <article key={farmer.id} className="rounded-2xl border border-[#E4EBE5] bg-white p-4 shadow-sm sm:p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="font-extrabold">{farmer.name}</h3><p className="mt-1 flex items-center gap-1 text-xs text-[#6A7B70]"><MapPin size={13} />{farmer.community || 'Community not set'}</p></div><span className="rounded-full bg-[#E8F2EB] px-2.5 py-1 text-xs font-extrabold text-[#1A7A4A]">{farmer.plot_count} {farmer.plot_count === 1 ? 'plot' : 'plots'}</span></div>{farmer.phone && <div className="mt-4 flex flex-wrap gap-2"><a href={`tel:${farmer.phone}`} className="inline-flex items-center gap-2 rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold text-[#0E2E1F]"><Phone size={13} />Call farmer</a>{whatsappHref(farmer.phone) && <a href={whatsappHref(farmer.phone)!} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold text-[#0E2E1F]">WhatsApp farmer</a>}</div>}</article>)}</div> : <div className="mt-4 rounded-2xl border border-dashed border-[#B8CDBE] bg-white p-6 text-center"><p className="font-bold">{query ? 'No matching farmers.' : 'No farmers are assigned yet.'}</p><p className="mt-1 text-sm text-[#6A7B70]">Contact HQ if an assignment is missing.</p></div>}
        </section>
        <section hidden={activeSection !== 'tasks'} className="mt-8"><h2 className="text-xl font-extrabold text-[#0E2E1F]">Your tasks</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{data.tasks.map(task => <article key={task.id} className="rounded-2xl border border-[#E4EBE5] bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-3"><h3 className="font-extrabold">{task.title}</h3><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${task.done ? 'bg-[#E8F2EB] text-[#1A7A4A]' : 'bg-[#FFF3C4] text-[#745900]'}`}>{task.done ? 'Done' : task.time || 'Open'}</span></div>{task.detail && <p className="mt-2 text-sm leading-relaxed text-[#5A6E63]">{task.detail}</p>}</article>)}{data.correction_tasks?.map(task => <article key={task.id} className="rounded-2xl border border-[#D8E6D9] bg-white p-4 shadow-sm"><p className="text-[10px] font-extrabold tracking-widest text-[#1A7A4A]">FARM PICTURE CHECK</p><h3 className="mt-1 font-extrabold">{task.title} · {task.farmer_name}</h3><p className="mt-1 text-sm text-[#5A6E63]">{task.reason}</p><button disabled={correctionBusy} onClick={()=>void openCorrection(task.id,task.job_id)} className="mt-3 rounded-full border border-[#DCE9DF] px-4 py-2 text-xs font-extrabold">{correctionDetails[task.id]?'Refresh check':'Open check and pins'}</button>{correctionDetails[task.id]&&<div className="mt-3 space-y-2">{correctionDetails[task.id].pins?.map((pin:any)=><div key={pin.id} className="rounded-xl bg-[#F7FAF8] p-3"><p className="text-sm font-bold">{pin.note||'Marked spot to check'} · {pin.status}</p><p className="mt-1 text-[11px] text-[#65766B]">{Number(pin.latitude).toFixed(5)}, {Number(pin.longitude).toFixed(5)}</p>{['waiting','sent_back','checking'].includes(pin.status)&&<button disabled={correctionBusy} onClick={()=>void updateCorrectionPin(task.id,task.job_id,pin.id)} className="mt-2 rounded-full bg-[#1A7A4A] px-3 py-2 text-xs font-extrabold text-white">Mark spot checked</button>}</div>)}<button disabled={correctionBusy||Number(task.open_pins)>0} onClick={()=>void finishCorrectionTask(task.id)} className="rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold disabled:opacity-50">Mark farm visit complete</button></div>}</article>)}{!data.tasks.length&&!data.correction_tasks?.length&&<p className="rounded-2xl border border-dashed border-[#B8CDBE] bg-white p-5 text-sm text-[#6A7B70] sm:col-span-2">No open field or correction tasks.</p>}</div></section>
        <section hidden={activeSection !== 'plots'} className="mt-8"><h2 className="text-xl font-extrabold text-[#0E2E1F]">Plots and analysis</h2><div className="mt-4 overflow-hidden rounded-2xl border border-[#E4EBE5] bg-white shadow-sm">{data.plots.length ? <div className="divide-y divide-[#E8EEE9]">{data.plots.map(plot => <article key={plot.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div><p className="font-extrabold">{plot.farmer_name} <span className="font-semibold text-[#7A897F]">Â· {plot.crop}</span></p><p className="mt-1 text-xs text-[#6A7B70]">{plot.community || 'Community not set'} Â· {Number(plot.claimed_area_ha).toFixed(2)} ha</p></div><div className="flex flex-wrap items-center gap-2">{plot.latest_job_status ? <span className="rounded-full bg-[#E8F2EB] px-3 py-1.5 text-xs font-extrabold text-[#1A7A4A]">Analysis {plot.latest_job_status}</span> : <span className="rounded-full bg-[#F1F3F1] px-3 py-1.5 text-xs font-bold text-[#607166]">No analysis yet</span>}{plot.review_flags.length > 0 && <span className="rounded-full bg-[#FFF3C4] px-3 py-1.5 text-xs font-extrabold text-[#7B5B00]">HQ review needed</span>}</div></article>)}</div> : <p className="p-6 text-sm text-[#6A7B70]">No plots have been linked to your assigned farmers yet.</p>}</div></section>
        <p className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#6A7B70]"><ArrowRight size={14} />For assignment changes or evidence review, contact FAaaS HQ.</p></>}
    </div></div>`r`n    {activeSection === 'plots' && data?.plots.some(plot=>plot.profile?.points?.length>=3)&&<button onClick={()=>setAnalysisOpen(true)} className="fixed bottom-4 right-4 z-30 rounded-full bg-[#1A7A4A] px-5 py-3 font-extrabold text-white shadow-xl"><Leaf size={16} className="mr-2 inline"/>Analyse verified plot</button>}
    {analysisOpen&&<PlotAnalysisPanel agentMode onClose={()=>{setAnalysisOpen(false);if(token)void refresh(token);}}/>}
  </main>;
}
