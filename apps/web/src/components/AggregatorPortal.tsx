import React, { useCallback, useEffect, useState } from 'react';
import { LayoutDashboard, LogOut, RefreshCw, UserRound } from 'lucide-react';

const API = ((import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || '')).replace(/\/+$/, '');
const COOKIE_SESSION = '__cookie__';
function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes((init.method || 'GET').toUpperCase())) headers.set('X-FAaaS-CSRF', '1');
  return fetch(input, { ...init, headers, credentials: 'include' });
}
function authHeaders(token: string) { return token === COOKIE_SESSION ? {} : { authorization: `Bearer ${token}` }; }
type Dashboard = {
  aggregator: { id: string; name?: string | null; state?: string | null; lga?: string | null };
  demand: { crop: string | null; target_kg: number | null; indicative_price_per_kg: number | null };
  summary: { delivered_kg: number; delivery_count: number; recorded_gross_amount: number; paid_gross_amount: number; pending_payment_count: number };
  supply_batches: Array<{ crop: string; delivery_date: string | null; quantity_kg: number; delivery_count: number; paid_count: number; pending_count: number; recorded_gross_amount: number; paid_gross_amount: number; payment_status: 'paid' | 'partially_paid' | 'pending' | 'not_recorded' }>;
  supply_access: 'active';
};
const money = (amount: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(amount);

export default function AggregatorPortal() {
  const [token, setToken] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<Dashboard | null>(null);
  const [activeSection, setActiveSection] = useState<'home' | 'profile'>('home');

  const refresh = useCallback(async (activeToken: string) => {
    setBusy(true); setError('');
    try {
      const response = await apiFetch(`${API}/aggregator/dashboard`, { headers: authHeaders(activeToken) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error === 'unauthorized' ? 'This account does not have aggregator portal access.' : (body.message || body.error || `Request failed (${response.status}).`));
      setData(body);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to load buyer account.'); }
    finally { setBusy(false); }
  }, []);

  useEffect(() => {
    apiFetch(`${API}/auth/me`).then(async response => {
      const body = await response.json().catch(() => ({}));
      if (response.ok && body.user?.role === 'aggregator') { setToken(COOKIE_SESSION); await refresh(COOKIE_SESSION); }
      else if (response.status !== 401) setError('Could not check buyer sign-in. Retry or contact FAaaS Main Office.');
    }).catch(() => setError('Could not connect to buyer sign-in. Check your connection and retry.')).finally(() => setChecking(false));
  }, [refresh]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await apiFetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, session_mode: 'cookie' }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.user?.role !== 'aggregator') throw new Error(response.status === 401 ? 'Email or password was not accepted.' : (body.message || body.error || 'Unable to sign in.'));
      setToken(COOKIE_SESSION); setPassword(''); await refresh(COOKIE_SESSION);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to sign in.'); }
    finally { setBusy(false); setChecking(false); }
  }

  async function signOut() {
    await apiFetch(`${API}/auth/logout`, { method: 'POST' }).catch(() => {});
    setToken(null); setData(null);
  }

  if (checking) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] font-semibold text-[#10251B]" role="status" aria-live="polite">Checking buyer access…</main>;
  if (!token) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] px-4 py-10 text-[#10251B]"><section className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-xl sm:p-8"><a href="/" className="font-display text-3xl font-semibold">FAaaS<span className="text-[#1A7A4A]">.</span></a><p className="mt-6 text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">BULK BUYER PORTAL</p><h1 className="mt-2 text-2xl font-extrabold">Sign in to your account</h1><p className="mt-2 text-sm leading-relaxed text-[#5A6E63]">Use the portal email and password provided by FAaaS HQ. For account recovery, <a href="/contact/" className="font-bold text-[#1A7A4A] underline">contact FAaaS Main Office</a>.</p><form onSubmit={signIn} className="mt-6 space-y-4"><label className="block text-sm font-bold">Email<input required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-4 py-3" /></label><label className="block text-sm font-bold">Password<input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-4 py-3" /></label>{error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{error}</p>}<button disabled={busy} aria-busy={busy} className="w-full rounded-xl bg-[#1A7A4A] px-5 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button></form><div className="mt-5 text-center text-xs font-bold"><a href="/" className="text-[#1A7A4A]">Public home</a></div></section></main>;

  const account = data?.aggregator;
  const demand = data?.demand;
  const summary = data?.summary;
  return <main className="min-h-screen bg-[var(--cream,#f7f8f3)] text-[#10251B]">
    <header className="sticky top-0 z-20 border-b border-[#0E2E1F]/10 bg-[var(--cream,#f7f8f3)]/95 backdrop-blur"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6"><a href="/" className="font-display text-xl font-extrabold">FAaaS<span className="text-[#1A7A4A]">.</span><span className="ml-2 text-xs font-bold text-[#748477]">Bulk Buyer</span></a><div className="flex gap-2"><button onClick={() => token && refresh(token)} disabled={busy} aria-label="Refresh dashboard" className="inline-flex items-center gap-2 rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold"><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /><span className="hidden sm:inline">Refresh</span></button><button onClick={signOut} className="inline-flex items-center gap-2 rounded-full bg-[#0E2E1F] px-3 py-2 text-xs font-extrabold text-white"><LogOut size={14} />Sign out</button></div></div></header>
    <nav aria-label="Bulk buyer account sections" className="sticky top-[58px] z-10 border-b border-[#0E2E1F]/10 bg-white"><div className="mx-auto flex max-w-6xl gap-2 px-4 py-3 sm:px-6"><button onClick={() => setActiveSection('home')} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${activeSection === 'home' ? 'bg-[#1A7A4A] text-white' : 'border border-[#DCE9DF]'}`}><LayoutDashboard size={16} />Home</button><button onClick={() => setActiveSection('profile')} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${activeSection === 'profile' ? 'bg-[#1A7A4A] text-white' : 'border border-[#DCE9DF]'}`}><UserRound size={16} />Profile</button></div></nav>
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      {error && <div role="alert" className="mb-4 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}<button onClick={() => token && refresh(token)} className="ml-3 underline">Retry</button></div>}
      {activeSection === 'home' && <>
        <section className="rounded-[2rem] bg-[#1A7A4A] p-6 text-white"><p className="font-bold text-[#F2C94C]">Hello, {account?.name || 'Bulk Buyer'}</p><h1 className="font-display mt-2 text-2xl font-black sm:text-3xl">Buyer account</h1><p className="mt-2 text-white/85">{[account?.lga, account?.state].filter(Boolean).join(', ') || 'FAaaS buyer workspace'}</p></section>
        <section className="mt-5 rounded-2xl border border-[#DCE9DF] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-extrabold">Supply demand</h2><p className="mt-1 text-sm text-[#5A6E63]">Your registered offtake target from Main Office.</p></div><span className="rounded-full bg-[#E8F2EB] px-3 py-1.5 text-xs font-extrabold text-[#1A7A4A]">Synced from FAaaS</span></div><dl className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-[#F7FAF8] p-4"><dt className="text-xs font-bold text-[#65766B]">Crop</dt><dd className="mt-1 font-extrabold">{demand?.crop || 'Not recorded'}</dd></div><div className="rounded-2xl bg-[#F7FAF8] p-4"><dt className="text-xs font-bold text-[#65766B]">Target</dt><dd className="mt-1 font-extrabold">{demand?.target_kg ? `${demand.target_kg.toLocaleString()} kg` : 'Not recorded'}</dd></div><div className="rounded-2xl bg-[#F7FAF8] p-4"><dt className="text-xs font-bold text-[#65766B]">Indicative price</dt><dd className="mt-1 font-extrabold">{demand?.indicative_price_per_kg == null ? 'Not recorded' : `${money(demand.indicative_price_per_kg)} / kg`}</dd></div></dl></section>
        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><article className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs font-bold text-[#65766B]">Delivered</p><p className="mt-1 text-xl font-black">{(summary?.delivered_kg || 0).toLocaleString()} kg</p></article><article className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs font-bold text-[#65766B]">Delivery records</p><p className="mt-1 text-xl font-black">{summary?.delivery_count || 0}</p></article><article className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs font-bold text-[#65766B]">HQ-recorded paid value</p><p className="mt-1 text-xl font-black">{money(summary?.paid_gross_amount || 0)}</p></article><article className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs font-bold text-[#65766B]">Payments pending</p><p className="mt-1 text-xl font-black">{summary?.pending_payment_count || 0}</p></article></section>
        <section className="mt-5 rounded-2xl border border-[#DCE9DF] bg-white p-5"><h2 className="font-extrabold">Harvest and delivery batches</h2><p className="mt-1 text-sm text-[#5A6E63]">This view is grouped to protect farmer identities and exact farm locations. Payment status reflects Main Office records; it does not verify a bank transfer.</p>{data?.supply_batches.length ? <div className="mt-4 space-y-3">{data.supply_batches.map((batch, index) => <article key={`${batch.crop}-${batch.delivery_date}-${index}`} className="rounded-2xl border border-[#E5ECE7] p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-extrabold">{batch.crop}</h3><p className="mt-1 text-xs text-[#65766B]">{batch.delivery_date || 'Delivery date not recorded'} · {batch.delivery_count} delivery record{batch.delivery_count === 1 ? '' : 's'}</p></div><span className="rounded-full bg-[#F2F7F3] px-3 py-1 text-xs font-bold">{batch.payment_status.replace('_', ' ')}</span></div><dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4"><div><dt className="text-xs text-[#65766B]">Quantity</dt><dd className="mt-1 font-bold">{batch.quantity_kg.toLocaleString()} kg</dd></div><div><dt className="text-xs text-[#65766B]">Recorded gross</dt><dd className="mt-1 font-bold">{money(batch.recorded_gross_amount)}</dd></div><div><dt className="text-xs text-[#65766B]">HQ-recorded paid</dt><dd className="mt-1 font-bold">{money(batch.paid_gross_amount)}</dd></div><div><dt className="text-xs text-[#65766B]">Pending records</dt><dd className="mt-1 font-bold">{batch.pending_count}</dd></div></dl></article>)}</div> : <p className="mt-4 rounded-xl border border-dashed p-4 text-sm text-[#65766B]">No delivery batches have been recorded for this buyer yet. Refresh after Main Office records a delivery.</p>}</section>
      </>}
      {activeSection === 'profile' && <section className="max-w-2xl rounded-3xl bg-white p-5 shadow-sm"><p className="text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">BUYER PROFILE</p><h1 className="mt-2 text-2xl font-extrabold">Profile</h1><dl className="mt-4 grid grid-cols-2 gap-4 text-sm"><div><dt className="text-[#6A7B70]">Account</dt><dd className="mt-1 font-bold">{account?.name || 'Not recorded'}</dd></div><div><dt className="text-[#6A7B70]">Location</dt><dd className="mt-1 font-bold">{[account?.lga, account?.state].filter(Boolean).join(', ') || 'Not recorded'}</dd></div></dl><p className="mt-4 text-xs text-[#65766B]">Ask FAaaS HQ to update buyer account details.</p></section>}
    </div>
  </main>;
}
