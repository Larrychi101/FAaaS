import React, { useEffect, useState, type FormEvent } from 'react';

const API = ((import.meta.env.DEV ? 'http://127.0.0.1:8793' : (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || ''))).replace(/\/+$/, '');

export default function AgentPasswordReset() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [token, setToken] = useState('');

  useEffect(() => {
    const linkToken = new URLSearchParams(window.location.search).get('token') || '';
    setToken(linkToken);
    window.history.replaceState(null, '', '/agent/reset-password/');
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    if (password !== confirm) { setError('The passwords do not match.'); return; }
    setBusy(true);
    try {
      const response = await fetch(`${API}/auth/agent/password-reset/complete`, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', 'X-FAaaS-CSRF': '1' }, body: JSON.stringify({ token, password }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Unable to reset your password.');
      setDone(true); setPassword(''); setConfirm('');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to reset your password.'); }
    finally { setBusy(false); }
  }

  return <main className="grid min-h-screen place-items-center overflow-x-hidden bg-[#F7F8F5] px-4 py-10 text-[#10251B]"><section className="box-border w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-xl sm:p-8"><a href="/" className="font-display text-3xl font-semibold">FAaaS<span className="text-[#1A7A4A]">.</span></a><p className="mt-6 text-xs font-extrabold tracking-[.18em] text-[#1A7A4A]">AGENT PORTAL</p>{done ? <><h1 className="mt-2 text-2xl font-extrabold">Password updated</h1><p role="status" className="mt-3 rounded-xl bg-[#E8F2EB] p-4 text-sm font-semibold">Your password has been changed. Sign in with your new password.</p><a href="/agent/" className="mt-5 inline-flex w-full justify-center rounded-xl bg-[#1A7A4A] px-5 py-3.5 font-extrabold text-white">Go to agent sign in</a></> : <><h1 className="mt-2 text-2xl font-extrabold">Choose a new password</h1><p className="mt-2 text-sm leading-relaxed text-[#5A6E63]">Use at least 14 characters. This reset link can only be used once and expires after 30 minutes.</p>{!token ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">This reset link is missing or invalid. Request a new link from the agent sign-in page.</p> : <form onSubmit={submit} className="mt-6 space-y-4"><label className="block text-sm font-bold">New password<input required minLength={14} maxLength={1024} type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 box-border w-full rounded-xl border border-[#DCE9DF] px-4 py-3" /></label><label className="block text-sm font-bold">Confirm new password<input required minLength={14} maxLength={1024} type="password" autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} className="mt-1 box-border w-full rounded-xl border border-[#DCE9DF] px-4 py-3" /></label>{error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{error}</p>}<button type="submit" disabled={busy} aria-busy={busy} className="w-full rounded-xl bg-[#1A7A4A] px-5 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? 'Updating password…' : 'Update password'}</button></form>}</>}<div className="mt-5 text-center text-xs font-bold"><a href="/agent/" className="text-[#1A7A4A]">Back to sign in</a></div></section></main>;
}
