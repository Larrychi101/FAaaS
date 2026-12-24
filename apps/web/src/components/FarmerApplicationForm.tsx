import React, { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sprout } from 'lucide-react';

const API = (import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const ABIA_LGAS = ['Ikwuano', 'Umuahia North', 'Umuahia South', 'Bende', 'Ohafia', 'Isiala Ngwa North', 'Other LGA'];
const LANGUAGES = ['Igbo', 'English', 'Nigerian Pidgin', 'Hausa', 'Yoruba', 'Other'];

type FormState = {
  name: string; phone: string; state: string; lga: string; village: string; ward: string;
  crop: string; otherCrop: string; claimedAreaHa: string; agentCode: string; adds: string;
  languages: string[]; agreementLanguage: string; agreementMethod: string; consent: boolean;
};
const initialForm: FormState = {
  name: '', phone: '', state: 'Abia', lga: '', village: '', ward: '', crop: '', otherCrop: '',
  claimedAreaHa: '', agentCode: '', adds: '', languages: [], agreementLanguage: '', agreementMethod: '', consent: false,
};
const field = 'mt-1.5 min-h-12 w-full rounded-xl border border-[#D8E3DA] bg-white px-3.5 text-base font-medium outline-none focus:border-[#1A7A4A] focus:ring-2 focus:ring-[#1A7A4A]/15';

export default function FarmerApplicationForm({ onClose }: { onClose?: () => void } = {}) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(initialForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [application, setApplication] = useState<{ id: string; status: string } | null>(null);
  const update = (key: keyof FormState, value: string | boolean | string[]) => setForm(current => ({ ...current, [key]: value }));
  const toggleLanguage = (language: string) => update('languages', form.languages.includes(language) ? form.languages.filter(item => item !== language) : [...form.languages, language]);

  function go(next: number) {
    setError('');
    if (next === 2 && (!form.name.trim() || !form.phone.trim() || !form.state || !form.lga || !form.village.trim())) {
      setError('Enter your name, phone number, state, LGA, and village or community.'); return;
    }
    if (next === 3 && (!form.crop || (form.crop === 'Other' && !form.otherCrop.trim()) || !Number(form.claimedAreaHa) || Number(form.claimedAreaHa) <= 0)) {
      setError('Choose your crop and enter the farm size in hectares.'); return;
    }
    setStep(next); window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    if (!form.consent || !form.agreementLanguage || !form.agreementMethod) {
      setError('Choose the agreement language and how it was explained, then confirm your agreement.'); setBusy(false); return;
    }
    try {
      const profile = {
        name: form.name.trim(), phone: form.phone.trim(), state: form.state, lga: form.lga,
        village: form.village.trim(), ward: form.ward.trim(), crop: form.crop, otherCrop: form.otherCrop.trim(),
        claimedAreaHa: Number(form.claimedAreaHa), agentCode: form.agentCode.trim(), adds: form.adds.trim(),
        languages: form.languages, agreementLanguage: form.agreementLanguage,
        agreementMethod: form.agreementMethod, consent: form.consent,
      };
      const response = await fetch(`${API}/v1/farmer-applications`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ profile, agent_code: form.agentCode.trim() }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.application_id) throw new Error(body.message || (body.error === 'agent_not_found' ? 'We could not find that Agent ID. Check the ID or leave it blank for Main Office assignment.' : 'Could not submit your application. Please try again.'));
      setApplication({ id: body.application_id, status: body.status });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not submit your application. Please try again.');
    } finally { setBusy(false); }
  }

  if (application) return <main className="min-h-screen bg-[#F7F8F5] px-4 py-10 text-[#183426]"><section className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-sm sm:p-9"><CheckCircle2 className="text-[#1A7A4A]" size={42}/><p className="mt-5 text-xs font-extrabold uppercase tracking-[.18em] text-[#1A7A4A]">Application received</p><h1 className="mt-2 font-display text-3xl font-black">Thank you, {form.name.split(' ')[0]}.</h1><p className="mt-3 leading-7 text-[#596D60]">Main Office will review your details. Your assigned agent can help confirm your farm location. Sign-in becomes available after Main Office approves your application.</p><p className="mt-4 rounded-xl bg-[#F2F7F3] p-3 text-sm"><strong>Reference:</strong> {application.id}<br/><strong>Status:</strong> {application.status === 'pending_agent_review' ? 'Assigned agent notified; waiting for Main Office review' : 'Waiting for Main Office to assign an agent'}</p><a href="/farmer/" className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-[#1A7A4A] px-6 font-bold text-white">Farmer dashboard sign in</a>{onClose && <button onClick={onClose} className="ml-2 mt-5 min-h-12 rounded-full border px-6 font-bold">Done</button>}</section></main>;

  return <main className="min-h-screen bg-[#F7F8F5] px-4 py-7 text-[#183426] sm:py-10"><section className="mx-auto max-w-2xl rounded-3xl bg-white p-5 shadow-sm sm:p-9">
    <header className="flex items-center justify-between gap-3"><a href="/" className="font-display text-2xl font-extrabold text-[#0E2E1F]">FAaaS<span className="text-[#1A7A4A]">.</span></a>{onClose && <button onClick={onClose} className="rounded-full border px-4 py-2 text-sm font-bold">Close</button>}</header>
    <p className="mt-6 text-xs font-extrabold uppercase tracking-[.18em] text-[#1A7A4A]">Join as farmer · Step {step} of 3</p>
    <div className="mt-3 grid grid-cols-3 gap-2" aria-label={`Step ${step} of 3`}>{[1,2,3].map(item => <span key={item} className={`h-1.5 rounded-full ${item <= step ? 'bg-[#1A7A4A]' : 'bg-[#E5EBE6]'}`}/>)}</div>
    <h1 className="mt-5 font-display text-3xl font-black">{step === 1 ? 'Your place' : step === 2 ? 'Your crop' : 'Agreement'}</h1>
    <p className="mt-2 text-sm leading-6 text-[#596D60]">Joining is free. No NIN is required. Answer in simple steps — your agent can help you fill this form.</p>
    <form onSubmit={step < 3 ? event => { event.preventDefault(); go(step + 1); } : submit} className="mt-6">
      {step === 1 && <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold sm:col-span-2">Your full name<input autoComplete="name" required value={form.name} onChange={event => update('name', event.target.value)} className={field}/></label><label className="text-sm font-bold">Phone number<input autoComplete="tel" type="tel" required value={form.phone} onChange={event => update('phone', event.target.value)} className={field}/></label><label className="text-sm font-bold">State<select required value={form.state} onChange={event => { update('state', event.target.value); update('lga', ''); }} className={field}><option>Abia</option></select></label><label className="text-sm font-bold">LGA<select required value={form.lga} onChange={event => update('lga', event.target.value)} className={field}><option value="">Choose LGA</option>{ABIA_LGAS.map(lga => <option key={lga}>{lga}</option>)}</select></label><label className="text-sm font-bold">Village or community<input required value={form.village} onChange={event => update('village', event.target.value)} className={field}/></label><label className="text-sm font-bold">Ward <span className="font-normal text-[#718075]">(optional)</span><input value={form.ward} onChange={event => update('ward', event.target.value)} className={field}/></label><label className="text-sm font-bold sm:col-span-2">Agent ID <span className="font-normal text-[#718075]">(leave blank if you do not have one)</span><input value={form.agentCode} onChange={event => update('agentCode', event.target.value)} className={field}/></label></div>}
      {step === 2 && <div className="grid gap-4 sm:grid-cols-2"><fieldset className="sm:col-span-2"><legend className="text-sm font-bold">What do you grow?</legend><div className="mt-2 grid gap-2 sm:grid-cols-3">{['Rice','Cassava','Rice and Cassava','Other'].map(crop => <label key={crop} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-bold ${form.crop === crop ? 'border-[#1A7A4A] bg-[#F2F7F3]' : 'border-[#D8E3DA]'}`}><input type="radio" name="crop" value={crop} checked={form.crop === crop} onChange={() => update('crop', crop)}/><Sprout size={16}/>{crop}</label>)}</div></fieldset>{form.crop === 'Other' && <label className="text-sm font-bold sm:col-span-2">Crop name<input required value={form.otherCrop} onChange={event => update('otherCrop', event.target.value)} className={field}/></label>}<label className="text-sm font-bold">Farm size (hectares)<input required type="number" min="0.01" max="10000" step="0.01" inputMode="decimal" value={form.claimedAreaHa} onChange={event => update('claimedAreaHa', event.target.value)} className={field}/></label><label className="text-sm font-bold">ADDS / AFAN number <span className="font-normal text-[#718075]">(optional)</span><input value={form.adds} onChange={event => update('adds', event.target.value)} className={field}/></label><fieldset className="sm:col-span-2"><legend className="text-sm font-bold">Language you prefer for help <span className="font-normal text-[#718075]">(optional)</span></legend><div className="mt-2 flex flex-wrap gap-2">{LANGUAGES.map(language => <label key={language} className="flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm"><input type="checkbox" checked={form.languages.includes(language)} onChange={() => toggleLanguage(language)}/>{language}</label>)}</div></fieldset></div>}
      {step === 3 && <div className="space-y-4"><div className="rounded-2xl bg-[#F2F7F3] p-4 text-sm leading-6"><p className="font-extrabold">Please confirm you understand:</p><ul className="mt-2 list-disc space-y-1 pl-5"><li>Joining FAaaS is free.</li><li>Your agent can help record and check your farm details.</li><li>Farm picture checks help identify possible crop areas; they do not decide land ownership.</li><li>If your crop sells through FAaaS, you keep 95% and FAaaS keeps 5%.</li></ul></div><label className="block text-sm font-bold">Agreement language<select required value={form.agreementLanguage} onChange={event => update('agreementLanguage', event.target.value)} className={field}><option value="">Choose language</option>{LANGUAGES.map(language => <option key={language}>{language}</option>)}</select></label><label className="block text-sm font-bold">How was the agreement explained?<select required value={form.agreementMethod} onChange={event => update('agreementMethod', event.target.value)} className={field}><option value="">Choose one</option><option value="read">I read it myself</option><option value="agent_read">My agent read it to me</option><option value="heard">I listened to it</option></select></label><label className="flex cursor-pointer gap-3 rounded-2xl border border-[#D8E3DA] p-4 text-sm leading-6"><input className="mt-1 h-5 w-5 accent-[#1A7A4A]" type="checkbox" checked={form.consent} onChange={event => update('consent', event.target.checked)}/><span>I understand and agree to submit these details for Main Office review. I understand this does not create an active farmer account yet.</span></label></div>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      <div className="mt-7 flex items-center justify-between gap-3">{step > 1 ? <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-12 items-center gap-2 rounded-full border px-5 font-bold"><ArrowLeft size={17}/>Back</button> : <span/>}{step < 3 ? <button type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1A7A4A] px-6 font-extrabold text-white">Continue<ArrowRight size={17}/></button> : <button type="submit" disabled={busy} className="min-h-12 rounded-full bg-[#1A7A4A] px-6 font-extrabold text-white disabled:opacity-60">{busy ? 'Submitting…' : 'Submit application'}</button>}</div>
    </form>
  </section></main>;
}
