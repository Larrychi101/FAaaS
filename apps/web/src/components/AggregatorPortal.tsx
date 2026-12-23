import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CircleDollarSign, ClipboardList, LayoutDashboard, LogOut, Menu, PackageCheck, PanelLeftClose, PanelLeftOpen, RefreshCw, Truck, X } from 'lucide-react';

const API = ((import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || '')).replace(/\/+$/, '');
type Delivery = { id: string; crop?: string; quantityKg?: number; deliveryDate?: string; status: string; farmerName?: string; aggregatorNote?: string; payment?: { status: string; grossAmount?: number; paidAt?: string } | null };
type Dashboard = { aggregator: { id: string; name: string; contactName?: string; phone?: string; state?: string; lga?: string; crop?: string; demandKg?: number; pricePerKg?: number }; summary: { deliveries: number; received_kg: number; payment_pending: number }; deliveries: Delivery[] };
const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'demand', label: 'Offtake demand', icon: ClipboardList },
  { id: 'deliveries', label: 'Deliveries', icon: Truck },
  { id: 'payments', label: 'Reconciliation', icon: CircleDollarSign },
];

export default function AggregatorPortal() {
  const [token, setToken] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [data, setData] = useState<Dashboard | null>(null);
  const [activeSection, setActiveSection] = useState('overview');
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const refresh = useCallback(async (activeToken: string) => {
    setBusy(true); setError('');
    try {
      const response = await fetch(`${API}/aggregator/dashboard`, { headers: { authorization: `Bearer ${activeToken}` } });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error === 'unauthorized' ? 'This account does not have aggregator portal access.' : (body.error || `Request failed (${response.status}).`));
      setData(body);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to load aggregator dashboard.'); }
    finally { setBusy(false); }
  }, []);

  useEffect(() => {
    const existing = sessionStorage.getItem('faaas_session');
    if (!existing) { setChecking(false); return; }
    fetch(`${API}/auth/me`, { headers: { authorization: `Bearer ${existing}` } }).then(async response => {
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.user?.role !== 'aggregator') throw new Error('Sign in with your aggregator account.');
      setToken(existing); await refresh(existing);
    }).catch(() => sessionStorage.removeItem('faaas_session')).finally(() => setChecking(false));
  }, [refresh]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.token || body.user?.role !== 'aggregator') throw new Error(body.error === 'invalid_credentials' ? 'Email or password was not accepted.' : (body.error || 'Unable to sign in.'));
      sessionStorage.setItem('faaas_session', body.token); setToken(body.token); setPassword(''); await refresh(body.token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to sign in.'); }
    finally { setBusy(false); setChecking(false); }
  }

  async function signOut() {
    const current = sessionStorage.getItem('faaas_session');
    if (current) await fetch(`${API}/auth/logout`, { method: 'POST', headers: { authorization: `Bearer ${current}` } }).catch(() => {});
    sessionStorage.removeItem('faaas_session'); setToken(null); setData(null);
  }

  async function decide(delivery: Delivery, status: 'Confirmed' | 'Issue flagged') {
    if (!token) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`${API}/aggregator/deliveries/${delivery.id}/decision`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ status, detail: notes[delivery.id] || '' }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || body.error || `Request failed (${response.status}).`);
      setNotice(status === 'Confirmed' ? 'Delivery receipt confirmed.' : 'Delivery discrepancy sent to FAaaS HQ.');
      await refresh(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to update delivery.'); }
    finally { setBusy(false); }
  }

  if (checking) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] font-semibold text-[#10251B]">Checking aggregator access…</main>;
  if (!token) return <main className="grid min-h-screen place-items-center bg-[#F7F8F5] px-4 py-10 text-[#10251B]"><section className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-xl sm:p-8"><a href="/" className="font-display text-3xl font-semibold">FAaaS<span className="text-[#1A7A4A]">.</span></a><p className="mt-6 text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">AGGREGATOR PORTAL</p><h1 className="mt-2 text-2xl font-extrabold">Sign in to your buyer dashboard</h1><p className="mt-2 text-sm leading-relaxed text-[#5A6E63]">Use the portal email and temporary password provided by FAaaS HQ.</p><form onSubmit={signIn} className="mt-6 space-y-4"><label className="block text-sm font-bold">Email<input required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-4 py-3" /></label><label className="block text-sm font-bold">Password<input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-4 py-3" /></label>{error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-[#1A7A4A] px-5 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button></form><div className="mt-5 text-center text-xs font-bold"><a href="/" className="text-[#1A7A4A]">Public home</a></div></section></main>;

  const aggregator = data?.aggregator;
  const demandKg = Number(aggregator?.demandKg || 0);
  const receivedKg = Number(data?.summary.received_kg || 0);
  const progress = demandKg ? Math.min(100, Math.round(receivedKg / demandKg * 100)) : 0;
  const deliveries = data?.deliveries || [];
  const rowsWithPayments = deliveries.filter(row => row.payment);

  return <main className="min-h-screen bg-[#F7F8F5] text-[#10251B]"><header className="sticky top-0 z-20 border-b border-[#0E2E1F]/10 bg-white/95"><div className="flex items-center justify-between px-4 py-3 sm:px-6"><div className="flex items-center gap-2"><button onClick={() => setMobileNavOpen(true)} aria-label="Open navigation" className="rounded-xl border border-[#DCE9DF] p-2 md:hidden"><Menu size={18} /></button><a href="/" className="font-display text-xl font-extrabold">FAaaS<span className="text-[#1A7A4A]">.</span><span className="ml-2 text-xs font-bold text-[#748477]">AGGREGATOR PORTAL</span></a></div><div className="flex items-center gap-2"><button onClick={() => token && refresh(token)} disabled={busy} aria-label="Refresh dashboard" className="inline-flex items-center gap-2 rounded-full border border-[#DCE9DF] px-3 py-2 text-xs font-extrabold"><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /><span className="hidden sm:inline">Refresh</span></button><button onClick={signOut} className="inline-flex items-center gap-2 rounded-full bg-[#0E2E1F] px-3 py-2 text-xs font-extrabold text-white"><LogOut size={14} />Sign out</button></div></div></header>
    <div className="flex min-h-[calc(100vh-58px)]">{mobileNavOpen && <button aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="fixed inset-0 z-40 bg-black/40 md:hidden" />}<aside aria-label="Aggregator dashboard navigation" className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#0E2E1F]/10 bg-white transition-all duration-200 md:sticky md:top-[58px] md:z-20 md:h-[calc(100vh-58px)] md:translate-x-0 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'} ${navCollapsed ? 'md:w-[76px]' : 'md:w-64'}`}><div className={`flex items-center border-b border-[#0E2E1F]/10 p-3 ${navCollapsed ? 'md:justify-center' : 'justify-between'}`}><span className={`text-xs font-extrabold uppercase tracking-widest text-[#748477] ${navCollapsed ? 'md:hidden' : ''}`}>Buyer workspace</span><button onClick={() => setNavCollapsed(value => !value)} aria-label={navCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="hidden rounded-xl border border-[#DCE9DF] p-2 md:inline-flex">{navCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button><button onClick={() => setMobileNavOpen(false)} aria-label="Close navigation" className="rounded-xl border border-[#DCE9DF] p-2 md:hidden"><X size={17} /></button></div><nav className="flex-1 space-y-1 p-3">{navItems.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => { setActiveSection(item.id); setMobileNavOpen(false); }} title={navCollapsed ? item.label : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold ${activeSection === item.id ? 'bg-[#E8F2EB] text-[#1A7A4A]' : 'text-[#53675A] hover:bg-[#F7FAF8]'} ${navCollapsed ? 'md:justify-center md:px-2' : ''}`}><Icon size={18} className="shrink-0" /><span className={navCollapsed ? 'md:hidden' : ''}>{item.label}</span></button>; })}</nav></aside>
      <div className="min-w-0 flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {error && <p role="alert" className="mb-4 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}{notice && <p role="status" className="mb-4 rounded-2xl bg-[#E8F2EB] p-4 text-sm font-bold text-[#1A7A4A]">{notice}</p>}
        <div hidden={activeSection !== 'overview'}><p className="text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">OFFTAKE OVERVIEW</p><h1 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">Welcome, {aggregator?.name || 'Aggregator'}.</h1><p className="mt-2 text-sm text-[#5A6E63]">{[aggregator?.lga, aggregator?.state].filter(Boolean).join(', ') || 'Your FAaaS buyer workspace'}</p><div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[[ClipboardList, 'Demand', `${demandKg.toLocaleString()} kg`], [PackageCheck, 'Received', `${receivedKg.toLocaleString()} kg`], [Truck, 'Deliveries', data?.summary.deliveries || 0], [CircleDollarSign, 'Payments pending', data?.summary.payment_pending || 0]].map(([Icon, label, value]: any) => <article key={label} className="rounded-2xl bg-white p-5 shadow-sm"><Icon size={19} className="text-[#1A7A4A]" /><p className="mt-3 text-xs font-bold text-[#6A7B70]">{label}</p><p className="mt-1 text-2xl font-extrabold">{value}</p></article>)}</div><section className="mt-5 rounded-2xl bg-[#0E2E1F] p-5 text-white"><p className="text-xs font-extrabold tracking-widest text-[#F2C94C]">ACTIVE OFFTAKE</p><h2 className="mt-2 text-xl font-extrabold">{aggregator?.crop || 'Crop demand'} · {demandKg.toLocaleString()} kg</h2><p className="mt-1 text-sm text-[#DCE9DF]">{aggregator?.pricePerKg ? `₦${Number(aggregator.pricePerKg).toLocaleString()} per kg · ` : ''}{aggregator?.lga}{aggregator?.state ? `, ${aggregator.state}` : ''}</p><div className="mt-4 h-3 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-[#F2C94C]" style={{ width: `${progress}%` }} /></div><p className="mt-2 text-sm font-bold">{receivedKg.toLocaleString()} kg received · {progress}% of demand</p></section></div>
        <section hidden={activeSection !== 'demand'}><p className="text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">BUYER TERMS</p><h1 className="mt-2 text-2xl font-extrabold">Offtake demand</h1><article className="mt-4 max-w-2xl rounded-2xl bg-white p-5 shadow-sm"><p className="text-xs font-extrabold text-[#748477]">ACTIVE REQUIREMENT</p><h2 className="mt-2 text-xl font-extrabold">{aggregator?.crop || 'No crop specified'}</h2><dl className="mt-4 grid grid-cols-2 gap-4 text-sm"><div><dt className="text-[#6A7B70]">Requested volume</dt><dd className="mt-1 font-extrabold">{demandKg.toLocaleString()} kg</dd></div><div><dt className="text-[#6A7B70]">Indicative price</dt><dd className="mt-1 font-extrabold">{aggregator?.pricePerKg ? `₦${Number(aggregator.pricePerKg).toLocaleString()} / kg` : 'Confirm with FAaaS HQ'}</dd></div><div><dt className="text-[#6A7B70]">Delivery area</dt><dd className="mt-1 font-extrabold">{aggregator?.lga || '—'}, {aggregator?.state || '—'}</dd></div><div><dt className="text-[#6A7B70]">Contact</dt><dd className="mt-1 font-extrabold">{aggregator?.contactName || 'FAaaS HQ'}{aggregator?.phone ? ` · ${aggregator.phone}` : ''}</dd></div></dl><p className="mt-4 rounded-xl bg-[#F7FAF8] p-3 text-xs leading-relaxed text-[#5A6E63]">Final volumes, grades, delivery dates, and prices are confirmed with FAaaS HQ. Contact HQ to request a change to your offtake terms.</p></article></section>
        <section hidden={activeSection !== 'deliveries'}><p className="text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">INBOUND SUPPLY</p><h1 className="mt-2 text-2xl font-extrabold">Deliveries</h1>{deliveries.length ? <div className="mt-4 grid gap-3 lg:grid-cols-2">{deliveries.map(delivery => <article key={delivery.id} className="rounded-2xl border border-[#E4EBE5] bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h2 className="font-extrabold">{delivery.crop || aggregator?.crop || 'Harvest'} · {Number(delivery.quantityKg || 0).toLocaleString()} kg</h2><p className="mt-1 text-sm text-[#65766B]">{delivery.deliveryDate || 'Date not recorded'}{delivery.farmerName ? ` · ${delivery.farmerName}` : ''}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${delivery.status === 'Confirmed' ? 'bg-[#E8F2EB] text-[#1A7A4A]' : delivery.status === 'Issue flagged' ? 'bg-red-50 text-red-700' : 'bg-[#FFF3C4] text-[#745900]'}`}>{delivery.status}</span></div>{delivery.aggregatorNote && <p className="mt-3 rounded-xl bg-[#F7FAF8] p-3 text-sm">{delivery.aggregatorNote}</p>}{['Received','Confirmed','Issue flagged'].includes(delivery.status) && <><label className="mt-4 block text-xs font-bold text-[#53675A]">Receipt note or discrepancy<textarea rows={2} value={notes[delivery.id] ?? delivery.aggregatorNote ?? ''} onChange={event => setNotes({ ...notes, [delivery.id]: event.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] p-3 text-sm" placeholder="Optional for confirmation; describe weight or quality issues." /></label><div className="mt-3 flex flex-wrap gap-2"><button disabled={busy || delivery.status === 'Confirmed'} onClick={() => void decide(delivery, 'Confirmed')} className="inline-flex items-center gap-2 rounded-full bg-[#1A7A4A] px-4 py-2.5 text-xs font-extrabold text-white"><CheckCircle2 size={15} />Confirm received</button><button disabled={busy || delivery.status === 'Issue flagged'} onClick={() => void decide(delivery, 'Issue flagged')} className="rounded-full border border-red-200 px-4 py-2.5 text-xs font-extrabold text-red-700">Flag discrepancy</button></div></>}</article>)}</div> : <p className="mt-4 rounded-2xl border border-dashed border-[#B8CDBE] bg-white p-6 text-sm text-[#6A7B70]">No deliveries have been assigned to this account yet. FAaaS HQ will add deliveries as harvest is collected.</p>}</section>
        <section hidden={activeSection !== 'payments'}><p className="text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">SETTLEMENT STATUS</p><h1 className="mt-2 text-2xl font-extrabold">Reconciliation</h1>{rowsWithPayments.length ? <div className="mt-4 overflow-hidden rounded-2xl border border-[#E4EBE5] bg-white"><div className="divide-y divide-[#E8EEE9]">{rowsWithPayments.map(delivery => <article key={delivery.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><h2 className="font-extrabold">{delivery.crop || aggregator?.crop} · {Number(delivery.quantityKg || 0).toLocaleString()} kg</h2><p className="mt-1 text-xs text-[#65766B]">{delivery.deliveryDate || 'Date not recorded'} · Delivery {delivery.status}</p><p className="mt-1 text-sm font-bold">Sale value {delivery.payment?.grossAmount ? `₦${Number(delivery.payment.grossAmount).toLocaleString()}` : 'not recorded'}</p></div><span className={`rounded-full px-3 py-2 text-xs font-extrabold ${delivery.payment?.status === 'Paid' ? 'bg-[#E8F2EB] text-[#1A7A4A]' : 'bg-[#FFF3C4] text-[#745900]'}`}>{delivery.payment?.status === 'Paid' ? 'Paid' : 'Pending FAaaS reconciliation'}</span></article>)}</div></div> : <p className="mt-4 rounded-2xl border border-dashed border-[#B8CDBE] bg-white p-6 text-sm text-[#6A7B70]">No settlement records have been added. Reconciliation appears after HQ records a delivery settlement.</p>}</section>
      </div>
    </div>
  </main>;
}
