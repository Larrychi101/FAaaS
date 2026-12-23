import React from 'react';
import { ArrowRight, ClipboardCheck, Leaf, MessageCircle, PackageCheck, Sprout, Wheat } from 'lucide-react';
import heroUrl from '../assets/plain-mobile/e2f0032ee547e711-image_b6d47cac56d7.webp';
import riceUrl from '../assets/plain-mobile/48f527515f95816d-image_da33c18f83c9.webp';
import cassavaUrl from '../assets/plain-mobile/20b692958453b37d-image_880419ddd131.webp';

const portals = [
  { title: 'Field agent', description: 'Open assigned field work, farmer applications, plot records, and correction tasks.', href: '/agent', action: 'Agent sign in', icon: MessageCircle },
  { title: 'Main Office', description: 'Review farmer and agent applications, plot evidence, harvest readiness, and supply records.', href: '/hq', action: 'Main Office sign in', icon: ClipboardCheck },
  { title: 'Bulk buyer', description: 'View assigned crop demand and deliveries, then confirm receipts or report a discrepancy.', href: '/aggregator', action: 'Buyer sign in', icon: PackageCheck },
];

const workflow = [
  { title: 'Agent field work', text: 'Agents receive assigned work, visit farms, and report through their field workflow and WhatsApp.' },
  { title: 'Main Office review', text: 'Main Office reviews applications, farm records, and submitted field evidence.' },
  { title: 'Farm picture check', text: 'GreenScape vegetation evidence supports review. It does not establish land ownership or replace an agent visit.' },
  { title: 'Correction task', text: 'When evidence needs a field check, Main Office sends a scoped correction task to the assigned agent.' },
  { title: 'Harvest readiness', text: 'Main Office records harvest lots when plots and harvest details are ready for supply.' },
  { title: 'Buyer supply', text: 'Assigned buyers review deliveries and confirm receipt or flag a discrepancy.' },
];

export default function PlainMobileApp() {
  return <main className="min-h-screen bg-[var(--cream)] text-[var(--ink)]">
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2 font-display text-xl font-black text-[var(--deep)]" aria-label="FAaaS home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--green)] text-[var(--gold2)]"><Sprout size={19} /></span>FAaaS
        </a>
        <nav aria-label="Main navigation" className="flex items-center gap-2">
          <a className="rounded-full px-3 py-2 text-sm font-bold text-[var(--muted)] hover:bg-[var(--soft)]" href="#workflow">How it works</a>
          <a className="rounded-full bg-[var(--green)] px-4 py-2.5 text-sm font-bold text-white" href="/apply/farmer">Apply as farmer</a>
        </nav>
      </div>
    </header>

    <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_.95fr]">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[var(--green2)]">Ikwuano Rice and Roots · Abia State</p>
        <h1 className="mt-3 max-w-2xl font-display text-4xl font-black leading-tight text-[var(--deep)] sm:text-6xl">Know the farm. Support the farmer. Trace the harvest.</h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)]">FAaaS connects farmers with local field agents, reviewed plot records, and buyers for rice and cassava supply.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/apply/farmer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--green)] px-5 font-extrabold text-white">Apply as a farmer <ArrowRight size={17} /></a>
          <a href="/apply/agent" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--green)] bg-white px-5 font-extrabold text-[var(--green)]">Apply as a field agent</a>
        </div>
        <p className="mt-5 text-sm font-semibold text-[var(--muted)]">Under current sale terms, the farmer keeps 95% and FAaaS receives 5% when a sale is completed.</p>
      </div>
      <div className="relative min-h-64 overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--soft)] shadow-lg sm:min-h-96">
        <img src={heroUrl.src} alt="Farmer and field agent walking together in a crop field" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      </div>
    </section>

    <section className="border-y border-[var(--line)] bg-[var(--paper)] py-10" aria-labelledby="portal-title">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[var(--green2)]">Secure workspaces</p>
        <h2 id="portal-title" className="mt-2 font-display text-3xl font-bold text-[var(--deep)]">Sign in to your workspace</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">Workspaces load account-scoped records from FAaaS services. Access depends on your assigned role and permissions.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{portals.map(portal => { const Icon = portal.icon; return <article key={portal.href} className="flex flex-col rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--soft)] text-[var(--green)]"><Icon size={21} /></span>
          <h3 className="mt-4 font-display text-xl font-bold">{portal.title}</h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted)]">{portal.description}</p>
          <a href={portal.href} className="mt-5 inline-flex min-h-11 items-center gap-2 font-extrabold text-[var(--green)]">{portal.action}<ArrowRight size={16} /></a>
        </article>; })}</div>
      </div>
    </section>

    <section id="workflow" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[var(--green2)]">From field visit to supply</p>
      <h2 className="mt-2 font-display text-3xl font-bold text-[var(--deep)]">A workflow with a clear owner at each step</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{workflow.map((step, index) => <article key={step.title} className="rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-5">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--green)] text-sm font-black text-white">{index + 1}</span>
        <h3 className="mt-4 font-display text-xl font-bold">{step.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{step.text}</p>
      </article>)}</div>
    </section>

    <section className="bg-[var(--deep)] py-10 text-white">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 md:grid-cols-2">
        <article className="overflow-hidden rounded-3xl bg-white/10">
          <img src={riceUrl.src} alt="Rice crop field" className="h-48 w-full object-cover" loading="lazy" />
          <div className="p-5"><h3 className="flex items-center gap-2 font-display text-2xl font-bold"><Wheat size={20} />Rice</h3><p className="mt-2 text-sm leading-relaxed text-white/75">Field visits, plot review, and harvest records support rice supply planning.</p></div>
        </article>
        <article className="overflow-hidden rounded-3xl bg-white/10">
          <img src={cassavaUrl.src} alt="Cassava crop field" className="h-48 w-full object-cover" loading="lazy" />
          <div className="p-5"><h3 className="flex items-center gap-2 font-display text-2xl font-bold"><Leaf size={20} />Cassava</h3><p className="mt-2 text-sm leading-relaxed text-white/75">Local agents coordinate farm visits and record harvest lots for buyer delivery.</p></div>
        </article>
      </div>
    </section>

    <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-[var(--muted)] sm:px-6">
      <span>FAaaS · Ikwuano, Abia State</span>
      <nav aria-label="Footer navigation" className="flex gap-4 font-bold"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a></nav>
    </footer>
  </main>;
}
