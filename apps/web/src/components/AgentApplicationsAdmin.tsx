import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, Clock3, LogOut, MapPin, Phone, ShieldAlert, X } from 'lucide-react';

const API = ((import.meta.env.DEV ? 'http://127.0.0.1:8793' : (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || ''))).replace(/\/+$/, '');
const COOKIE_SESSION = '__cookie__';
function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) { const headers = new Headers(init.headers); if (['POST','PUT','PATCH','DELETE'].includes((init.method || 'GET').toUpperCase())) headers.set('X-FAaaS-CSRF','1'); return fetch(input, { ...init, headers, credentials: 'include' }); }
type Application = { id: string; status: string; created_at: string; profile: Record<string, any> };

export default function AgentApplicationsAdmin() {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState('');
  const [rows, setRows] = useState<Application[]>([]);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load(activeToken: string) {
    const response = await apiFetch(`${API}/v1/agent-applications?status=pending`, { headers: activeToken === COOKIE_SESSION ? {} : { authorization: `Bearer ${activeToken}` } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    setRows(data.applications ?? []);
  }

  useEffect(() => {
    apiFetch(`${API}/auth/me`).then(async response => {
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.user?.role === 'hq') { setToken(COOKIE_SESSION); await load(COOKIE_SESSION); }
      else if (response.status !== 401) setError('This page requires an HQ account.');
    }).catch(reason => setError(reason instanceof Error ? reason.message : 'Unable to load applications.')).finally(() => setReady(true));
  }, []);

  async function review(application: Application, decision: 'approve' | 'reject') {
    if (!token) { setError('Sign in to HQ before reviewing applications.'); return; }
    setBusyId(application.id); setError(''); setNotice('');
    try {
      const response = await apiFetch(`${API}/v1/agent-applications/${encodeURIComponent(application.id)}/review`, { method: 'POST', headers: { ...(token === COOKIE_SESSION ? {} : { authorization: `Bearer ${token}` }), 'content-type': 'application/json' }, body: JSON.stringify({ decision }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || `Request failed (${response.status})`);
      setRows(current => current.filter(row => row.id !== application.id));
      setNotice(decision === 'approve' ? `Approved ${application.profile.name}. Agent ID ${result.agent_code} assigned and four starter tasks created.` : `Application from ${application.profile.name} marked rejected.`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to review application.'); }
    finally { setBusyId(''); }
  }

  async function signOut() { await apiFetch(`${API}/auth/logout`, { method: 'POST' }).catch(() => {}); window.location.href = '/hq/'; }
  if (!ready) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] font-semibold">Loading applications…</main>;
  return <main className="min-h-screen bg-[#F7F8F5] text-[#10251B]"><header className="border-b border-[#0E2E1F]/10 bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6"><div><a href="/" className="font-display text-xl font-extrabold">FAaaS<span className="text-[#1A7A4A]">.</span></a><p className="mt-1 text-xs font-bold text-[#708075]">HQ · Agent applications</p></div><div className="flex gap-2"><a href="/hq/" className="inline-flex items-center gap-1 rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold"><ChevronLeft size={14} />HQ dashboard</a><button onClick={signOut} className="inline-flex items-center gap-1 rounded-full bg-[#0E2E1F] px-3 py-2 text-xs font-extrabold text-white"><LogOut size={14} />Sign out</button></div></div></header>
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10"><p className="text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">REVIEW QUEUE</p><h1 className="font-display mt-2 text-3xl font-semibold">Agent applications</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5A6E63]">Review the applicant’s location, role fit, ID details, guarantor and agreement choice. Approval creates their agent record and the four starter tasks. Portal credentials are provisioned separately by HQ.</p>
      {error && <p role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800"><ShieldAlert size={16} className="mr-2 inline" />{error}</p>}{notice && <p role="status" className="mt-5 rounded-2xl bg-[#E8F2EB] p-4 text-sm font-bold text-[#145A36]">{notice}</p>}
      {rows.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-[#B8CDBE] bg-white p-7 text-center"><Clock3 className="mx-auto text-[#1A7A4A]" /><h2 className="mt-3 font-extrabold">No pending applications</h2><p className="mt-1 text-sm text-[#6A7B70]">New submissions from the landing page will appear here.</p></div> : <div className="mt-6 space-y-4">{rows.map(application => { const p = application.profile; return <article key={application.id} className="rounded-3xl border border-[#E4EBE5] bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">APPLICATION {application.id.slice(0,8).toUpperCase()}</p><h2 className="mt-1 text-xl font-extrabold">{p.name}</h2><p className="mt-1 flex items-center gap-1 text-sm text-[#5A6E63]"><MapPin size={14} />{[p.village,p.autonomousCommunity,p.clan,p.ward,p.lga,p.state].filter(Boolean).join(' · ')}</p><a href={`tel:${p.phone}`} className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-[#1A7A4A]"><Phone size={14} />{p.phone}</a></div><p className="text-xs font-semibold text-[#77877B]">Submitted {new Date(application.created_at).toLocaleString()}</p></div>
          <dl className="mt-5 grid gap-3 rounded-2xl bg-[#F7F8F5] p-4 text-sm sm:grid-cols-2"><div><dt className="text-xs font-bold text-[#718076]">Community fit</dt><dd className="mt-1 font-bold">Lives here: {p.livesHere} · Has WhatsApp: {p.hasPhone} · Can walk: {p.canWalk}</dd></div><div><dt className="text-xs font-bold text-[#718076]">Languages</dt><dd className="mt-1 font-bold">{(p.languages ?? []).join(', ')}</dd></div><div><dt className="text-xs font-bold text-[#718076]">ID supplied</dt><dd className="mt-1 font-bold">{p.idType || '—'}{p.idNumber ? ` · ${p.idNumber}` : ''}</dd></div><div><dt className="text-xs font-bold text-[#718076]">Guarantor</dt><dd className="mt-1 font-bold">{p.guarantorName || '—'}{p.guarantorPhone ? ` · ${p.guarantorPhone}` : ''}</dd></div><div><dt className="text-xs font-bold text-[#718076]">Agreement</dt><dd className="mt-1 font-bold">{p.agreementMethod} · applicant confirmed</dd></div><div><dt className="text-xs font-bold text-[#718076]">Application ref</dt><dd className="mt-1 font-mono text-xs">{application.id}</dd></div></dl>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end"><button disabled={busyId === application.id} onClick={() => review(application,'reject')} className="inline-flex justify-center gap-2 rounded-full border border-[#E3C9C9] px-5 py-3 text-sm font-extrabold text-[#8A3434] disabled:opacity-50"><X size={16} />Reject</button><button disabled={busyId === application.id} onClick={() => review(application,'approve')} className="inline-flex justify-center gap-2 rounded-full bg-[#1A7A4A] px-5 py-3 text-sm font-extrabold text-white disabled:opacity-50"><Check size={16} />Approve and assign starter tasks</button></div>
        </article>; })}</div>}
    </div>
  </main>;
}
