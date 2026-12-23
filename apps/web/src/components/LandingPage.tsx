import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, BadgeCheck, Check, ChevronDown, ClipboardCheck, FileSearch, Layers3, Leaf, MapPin, Menu, PackageCheck, ScanLine, ShieldCheck, Sprout, Users, Waypoints, Wheat, X } from 'lucide-react';
import aerialFields from '../assets/landing-aerial.webp';
import agentFieldwork from '../assets/landing-agent-fieldwork.webp';
import riceField from '../assets/landing-rice-field.webp';
import cassavaField from '../assets/landing-cassava-field.webp';

const API = ((import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || '')).replace(/\/+$/, '');
const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT (Abuja)','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
const ABIA_LGAS = ['Aba North','Aba South','Arochukwu','Bende','Ikwuano','Isiala Ngwa North','Isiala Ngwa South','Isuikwuato','Obi Ngwa','Ohafia','Osisioma Ngwa','Ugwunagbo','Ukwa East','Ukwa West','Umuahia North','Umuahia South','Umunneochi'];
const CLANS = ['Oboro','Ibere','Ariam/Usaka','Oloko'];
const evidenceClasses = [
  ['Tall vegetation', '#14532D'], ['Grassland', '#B7E26B'], ['Cropland', '#2F7D4F'], ['Built-up', '#C47A3A'], ['Bare ground', '#D7BFA0'], ['Water', '#83A9AC'], ['Other', '#899187'],
] as const;
const roleContent = [
  { id: 'farmer', label: 'Farmer', title: 'A known local agent.', body: 'Season support, verified plot records, and proof of production.', icon: Sprout },
  { id: 'agent', label: 'Field agent', title: 'Work rooted in community.', body: 'WhatsApp-first tasks, your Agent ID, and a clear local work list.', icon: Users },
  { id: 'hq', label: 'HQ', title: 'One field picture.', body: 'Review onboarding, coordinate tasks, inspect evidence, and report.', icon: ClipboardCheck },
  { id: 'buyer', label: 'Buyer', title: 'Know where supply began.', body: 'See verified lots and trace each one to its plot of origin.', icon: PackageCheck },
  { id: 'government', label: 'Government', title: 'Evidence for decisions.', body: 'Review field records for planning, programs, and LGA reporting.', icon: MapPin },
];
const stakeholderContent = [
  { id: 'lands', label: 'Ministry of Lands', title: 'A clearer agricultural plot inventory.', body: 'Plot records and vegetation evidence can support land-use planning alongside official mapping and survey work.', note: 'Complements official survey. Does not establish title.' },
  { id: 'agriculture', label: 'Ministry of Agriculture', title: 'See who is farming, and where.', body: 'Use farmer records, crop-area evidence, and review status to support extension targeting and pilot reporting.', note: 'Field evidence remains subject to review.' },
  { id: 'ikwuano', label: 'Mayor of Ikwuano', title: 'Build visibility from the community up.', body: 'Track field activity across Oboro, Ibere, Ariam/Usaka, and Oloko with local agents and traceable produce.', note: 'No results are assumed before the pilot records them.' },
  { id: 'market', label: 'Farmers & buyers', title: 'Keep the origin attached to the lot.', body: 'Farmers get a known point of contact. Buyers can follow a lot back to its recorded plot.', note: 'Supply and payment details depend on recorded transactions.' },
];
const faqs = [
  ['How do I get a job ID?', 'A job ID is issued after plot imagery is submitted for analysis by an authorized FAaaS user.'],
  ['What is a Plot Passport?', 'A plot record that links farmer and agent details, a field boundary, imagery, evidence, review, and harvest lots.'],
  ['Does FAaaS replace surveyors or extension officers?', 'No. FAaaS supports field records and coordination. Surveyors and extension officers keep their professional roles.'],
  ['Does GreenScape decide land ownership?', 'No. It analyses vegetation in imagery. It cannot establish ownership or legal boundaries.'],
  ['What happens when the model is uncertain?', 'Low-confidence evidence is flagged for an agent and HQ to review in the field workflow.'],
  ['I am outside Ikwuano. Can I join?', 'The active pilot is Ikwuano only. You can join the waitlist for your own LGA.'],
  ['How is farmer data protected?', 'Farm picture check evidence is available to signed-in Main Office users and the assigned agent. A job ID alone does not open private evidence.'],
  ['Do agents need the HQ dashboard?', 'No. Agents use their own community-scoped portal and WhatsApp-first field workflow.'],
];

type WaitlistForm = { name: string; phone: string; state: string; lga: string; clan: string; community: string; ward: string; village: string };
const emptyWaitlist: WaitlistForm = { name: '', phone: '', state: 'Abia', lga: '', clan: '', community: '', ward: '', village: '' };

function track(name: string, detail: Record<string, unknown> = {}) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('faaas:analytics', { detail: { name, ...detail } }));
}

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M5 7.5 16 4l11 4v12L16 28 5 22V7.5Z" stroke="currentColor" strokeWidth="1.7" /><path d="m5.5 8 10.5 5.5L26.5 8M16 13.5V27M10 10.5l11 6" stroke="currentColor" strokeWidth="1.4" /><path d="M20.8 7.3c-.2 2.8-1.2 4.3-3.7 5.1" stroke="#B7E26B" strokeWidth="2" strokeLinecap="round" /></svg></span>;
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [role, setRole] = useState('farmer');
  const [stakeholder, setStakeholder] = useState('lands');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [sampleEvidence, setSampleEvidence] = useState(false);
  const [location, setLocation] = useState({ state: 'Abia', lga: '', clan: '', community: '', ward: '', village: '' });
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlist, setWaitlist] = useState<WaitlistForm>(emptyWaitlist);
  const [waitlistBusy, setWaitlistBusy] = useState(false);
  const [waitlistError, setWaitlistError] = useState('');
  const [waitlistDone, setWaitlistDone] = useState('');
  const pilotOpen = location.state === 'Abia' && location.lga === 'Ikwuano';
  const selectedStakeholder = stakeholderContent.find(item => item.id === stakeholder)!;
  const selectedRole = roleContent.find(item => item.id === role)!;

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 10);
    update(); window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    const nodes = [...document.querySelectorAll<HTMLElement>('.reveal-on-scroll')];
    if (!('IntersectionObserver' in window)) { nodes.forEach(node => node.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .08, rootMargin: '0px 0px -28px 0px' });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  function focusLookup() {
    track('cta_plot_evidence');
    document.getElementById('evidence')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setMenuOpen(false);
  }
  function openPilot() {
    track('cta_join_pilot');
    document.getElementById('pilot')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setMenuOpen(false);
  }
  function openWaitlist() {
    setWaitlist({ ...emptyWaitlist, ...location }); setWaitlistDone(''); setWaitlistError(''); setWaitlistOpen(true); setMenuOpen(false);
  }
  function trySample() {
    track('sample_evidence'); setSampleEvidence(true);
    document.getElementById('evidence')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function submitWaitlist(event: React.FormEvent) {
    event.preventDefault(); setWaitlistBusy(true); setWaitlistError('');
    track('waitlist_join', { state: waitlist.state, lga: waitlist.lga });
    try {
      const response = await fetch(`${API}/v1/waitlist`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(waitlist) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || body.error || 'Could not join the waitlist.');
      setWaitlistDone(body.reference || 'Your request was received.');
    } catch (reason) { setWaitlistError(reason instanceof Error ? reason.message : 'Could not join the waitlist.'); }
    finally { setWaitlistBusy(false); }
  }

  return <div className="faaas-landing">
    <header className={`site-header ${scrolled ? 'site-header-scrolled' : ''}`}>
      <div className="site-header-inner"><a href="#top" className="site-brand" aria-label="FAaaS home"><BrandMark /><span>FAaaS<small>FIELD ASSURANCE</small></span></a>
        <nav className="desktop-nav" aria-label="Main navigation">{[['Pilot','#pilot'],['How it works','#flow'],['Traceability','#passport'],['Evidence','#evidence'],['Stakeholders','#stakeholders'],['FAQ','#faq']].map(([label,href]) => <a key={label} href={href}>{label}</a>)}</nav>
        <div className="header-actions"><button className="header-lookup" onClick={focusLookup}><FileSearch size={16} /> How farm picture checks work</button><button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button></div>
      </div>
      {menuOpen && <div className="mobile-menu"><nav aria-label="Mobile navigation">{[['Pilot','#pilot'],['How it works','#flow'],['Traceability','#passport'],['Evidence','#evidence'],['Stakeholders','#stakeholders'],['FAQ','#faq']].map(([label,href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}<ArrowRight size={15} /></a>)}</nav><div className="mobile-menu-utility"><a href="/apply/farmer/">Apply as farmer</a><a href="/apply/agent/">Apply as agent</a><a href="/hq/">HQ login</a><button onClick={openWaitlist}>Join waitlist</button></div></div>}
    </header>

    <main id="top">
      <section className="site-hero"><div className="hero-contours" aria-hidden="true" /><div className="site-container hero-grid"><div className="hero-copy"><p className="eyebrow"><span /> IKWUANO RICE &amp; ROOTS · ABIA STATE</p><h1>Evidence for<br />every field.</h1><p className="hero-subtitle">See the land. Support the people.</p><p className="hero-description">FAaaS brings farmer records, plot imagery, and GreenScape vegetation evidence into one clear field workflow, so every plot can be verified and every lot traced to its origin.</p><div className="hero-actions"><button className="button-primary" onClick={focusLookup}>How farm picture checks work <ArrowRight size={17} /></button><button className="button-secondary" onClick={openPilot}>Join the Ikwuano pilot <ArrowDown size={16} /></button></div><div className="trust-strip"><span><Sprout size={15} /> Rice &amp; cassava</span><i /><span><BadgeCheck size={15} /> Agent verified</span><i /><span><ScanLine size={15} /> GreenScape evidence</span><i /><span><Users size={15} /> Human review</span></div></div>
        <article className="passport-visual" aria-label="Illustrative Plot Passport preview"><div className="passport-visual-top"><span><span className="live-dot" /> PLOT PASSPORT</span><span className="passport-sample-chip">Illustrative sample</span></div><div className="passport-map"><img src={aerialFields.src} alt="Illustrative aerial view of cultivated fields" loading="eager" fetchPriority="high" decoding="async" /><svg viewBox="0 0 500 300" aria-hidden="true" className="polygon-overlay"><path d="m76 67 112-24 40 53-28 68-101 20-43-53Z" fill="#B7E26B" fillOpacity=".42" stroke="#e8f5bf" strokeWidth="2" /><path d="m239 72 118-9 38 55-25 79-123-8-31-58Z" fill="#2F7D4F" fillOpacity=".47" stroke="#d5efd9" strokeWidth="2" /><path d="m135 197 111-23 44 46-27 44-105 10-51-35Z" fill="#C47A3A" fillOpacity=".42" stroke="#f3d3ae" strokeWidth="2" /><path d="m365 201 68-12 30 39-22 34-66 4-23-31Z" fill="#83A9AC" fillOpacity=".47" stroke="#d3eceb" strokeWidth="2" /></svg><span className="map-scale">0  ───  50 m</span><span className="map-north">N ↑</span></div><div className="passport-visual-body"><div className="passport-visual-title"><div><small>FIELD RECORD · DEMO ONLY</small><h2>Plot Passport</h2></div><span className="review-chip"><ShieldCheck size={14} /> Human review</span></div><div className="passport-fields"><span><small>Farmer</small><b>Sample record</b></span><span><small>Agent ID</small><b>FA-AG-EXAMPLE</b></span><span><small>Crop</small><b>Rice · wet season</b></span><span><small>Community</small><b>Ikwuano pilot</b></span></div><div className="passport-chain"><span>Plot</span><i /><span>Evidence</span><i /><span>Harvest lot</span></div></div></article>
      </div><div className="site-container hero-bottom"><span>Field operations, imagery, and review in one chain.</span><a href="#flow">Explore the workflow <ArrowRight size={14} /></a></div></section>

      <section className="role-section reveal-on-scroll"><div className="site-container role-layout"><div><p className="eyebrow">ONE FIELD RECORD · MANY USES</p><h2>Built for every<br />hand in the chain.</h2></div><div className="role-picker" role="tablist" aria-label="Choose a FAaaS role">{roleContent.map(item => { const Icon = item.icon; return <button key={item.id} role="tab" aria-selected={role === item.id} onClick={() => setRole(item.id)}><Icon size={16} />{item.label}</button>; })}</div><article className="role-detail" role="tabpanel"><span className="role-detail-icon"><selectedRole.icon size={20} /></span><div><h3>{selectedRole.title}</h3><p>{selectedRole.body}</p></div><ArrowRight className="role-detail-arrow" size={18} /></article></div></section>

      <section id="problem" className="problem-section reveal-on-scroll"><div className="site-container problem-layout"><div className="section-heading"><p className="eyebrow">WHY TRACEABILITY MATTERS</p><h2>Traceability breaks<br />where records stop.</h2><p>When a field, farmer, and harvest lot live in separate records, evidence gets lost between them.</p></div><ul className="problem-list">{['Farmer lists scattered across notebooks and spreadsheets','Plots not linked to unique records','Agent visits hard to verify','Produce mixed during aggregation','Inputs and support hard to audit','Buyers cannot see a clear origin','Verified hectares difficult to report by community'].map((item, index) => <li key={item}><span>{String(index + 1).padStart(2,'0')}</span>{item}</li>)}</ul></div></section>

      <section id="flow" className="flow-section reveal-on-scroll"><div className="site-container"><div className="section-heading section-heading-wide"><p className="eyebrow">A FIELD-TO-MARKET WORKFLOW</p><h2>From farmer registration<br />to traceable lot.</h2></div><ol className="workflow">{[['01','Agent onboards farmer'],['02','Consent recorded'],['03','Plot Passport created'],['04','Imagery job issued'],['05','GreenScape maps vegetation'],['06','Agent and HQ review'],['07','Harvest lot traced']].map(([n,label], index) => <li key={n}><span>{n}</span><b>{label}</b>{index < 6 && <i aria-hidden="true" />}</li>)}</ol><p className="workflow-note"><ShieldCheck size={16} /> Uncertain boundaries are reviewed by people before evidence is relied on.</p></div></section>

      <section id="passport" className="passport-section reveal-on-scroll"><div className="site-container"><div className="trace-heading"><div className="section-heading"><p className="eyebrow">TRACEABILITY</p><h2>One plot. One record.<br />One chain of evidence.</h2><p>Each handoff keeps the origin attached—from the farmer’s field to the buyer.</p></div><div className="trace-stamp"><Layers3 size={20} /><span>Plot Passport<small>Evidence-linked record</small></span></div></div><div className="trace-chain" aria-label="Farmer to buyer evidence chain">{['Farmer','Agent','Plot','Imagery job','Evidence','Harvest lot','Aggregator','Buyer'].map((label,index) => <React.Fragment key={label}><span>{label}</span>{index < 7 && <ArrowRight size={14} />}</React.Fragment>)}</div><div className="passport-document"><div className="passport-document-head"><div><p className="eyebrow">PLOT PASSPORT · SAMPLE LAYOUT</p><h3>Field record</h3></div><span className="illustrative-tag">Illustrative only</span></div><div className="passport-document-grid"><div className="passport-document-image"><img src={aerialFields.src} alt="Illustrative aerial farmland image with plot boundaries" loading="lazy" decoding="async" /><svg viewBox="0 0 500 300" aria-hidden="true"><path d="m62 59 132-18 30 68-23 95-112 9-41-77Z" /><path d="m238 62 117 5 31 59-22 91-126-8-29-80Z" /><path d="m120 210 119-25 50 39-23 41-115 6-48-30Z" /></svg><span>Imagery attached · sample</span></div><dl className="passport-document-data">{[['Farmer','Linked record'],['Agent ID','Assigned agent'],['Clan / community','Clan · community'],['Ward / village','Locality recorded'],['Crop / season','Rice · season record'],['Imagery','Submitted or pending'],['GreenScape','Polygon summary'],['Human review','Pending / reviewed'],['Harvest lot','Lot linked at harvest'],['Handoff','Aggregator · buyer']].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div></div></div></section>

      <section id="evidence" className="evidence-section"><div className="site-container evidence-layout"><div className="evidence-copy"><p className="eyebrow">GREENSCAPE · VEGETATION EVIDENCE</p><h2>Vegetation evidence<br />people can read.</h2><p>GreenScape analyses RGB plot imagery and maps vegetation classes as evidence for agent and HQ review.</p><div className="class-legend">{evidenceClasses.map(([label,color]) => <span key={label}><i style={{ backgroundColor: color }} />{label}</span>)}</div><p className="evidence-trust"><ShieldCheck size={18} /> Where grassland and cropland boundaries are uncertain, FAaaS flags the plot for human review. Software supports the agent; it does not replace walking the farm.</p><p className="evidence-boundary">Vegetation evidence is not yield prediction, land title, or a legal survey.</p></div><div className="job-lookup-panel"><div className="job-panel-title"><span className="job-icon"><FileSearch size={19} /></span><div><p className="eyebrow">FARM PICTURE CHECK</p><h3>Main Office review</h3></div></div><p className="text-sm leading-relaxed">Main Office reviews the model evidence with the assigned agent. Sign in to a work account to open a real check. A job ID alone does not open private evidence.</p><button className="sample-link" onClick={trySample}>View a clearly labelled example <ArrowRight size={14} /></button>{sampleEvidence && <div className="lookup-result sample-result" role="status"><span className="illustrative-tag">Illustrative sample · not live model evidence</span><h4>Farm picture check preview</h4><p>In live mode, class polygons and confidence are reviewed by Main Office with the assigned agent.</p><a href="#passport">See the Farm Record Card layout <ArrowRight size={13} /></a></div>}</div></div></section>

      <section id="stakeholders" className="stakeholder-section"><div className="site-container stakeholder-layout"><div className="section-heading"><p className="eyebrow">PUBLIC VALUE</p><h2>Value for land,<br />agriculture, and Ikwuano.</h2><p>Field evidence can support the people responsible for land, production, and local markets.</p></div><div className="stakeholder-panel"><div className="stakeholder-tabs" role="tablist" aria-label="Stakeholder perspectives">{stakeholderContent.map(item => <button key={item.id} role="tab" aria-selected={stakeholder === item.id} onClick={() => setStakeholder(item.id)}>{item.label}</button>)}</div><div className="stakeholder-content" role="tabpanel"><span className="eyebrow">{selectedStakeholder.label}</span><h3>{selectedStakeholder.title}</h3><p>{selectedStakeholder.body}</p><small><ShieldCheck size={14} /> {selectedStakeholder.note}</small></div></div></div></section>

      <section id="pilot" className="pilot-section"><div className="site-container pilot-layout"><div className="pilot-copy"><p className="eyebrow">ACTIVE PILOT · ABIA STATE</p><h2>Starting in Ikwuano.<br /><em>Built to scale, LGA by LGA.</em></h2><p>Rice and cassava. Four clans. Local field records first.</p><div className="pilot-facts"><span><small>Active LGA</small><b>Ikwuano only</b></span><span><small>Pilot crops</small><b>Rice · cassava</b></span><span><small>Clans</small><b>4 communities</b></span></div><div className="scale-note"><Waypoints size={18} /><p><b>Scale model</b> · 100 hectares per LGA as a planning model, then across Abia’s 17 LGAs. Long-term vision: Nigeria’s 774 LGAs.</p></div></div><div className="location-card"><div><p className="eyebrow">CHECK YOUR AREA</p><h3>Where is your farm?</h3></div><div className="location-fields"><label>State<select value={location.state} onChange={event => setLocation({ ...location, state: event.target.value, lga: '', clan: '', community: '', ward: '', village: '' })}>{STATES.map(state => <option key={state}>{state}</option>)}</select></label>{location.state === 'Abia' ? <label>LGA<select value={location.lga} onChange={event => setLocation({ ...location, lga: event.target.value, clan: '' })}><option value="">Choose LGA</option>{ABIA_LGAS.map(lga => <option key={lga}>{lga}</option>)}</select></label> : <label>LGA<input value={location.lga} onChange={event => setLocation({ ...location, lga: event.target.value })} placeholder="Enter your LGA" /></label>}{pilotOpen && <><label>Clan<select value={location.clan} onChange={event => setLocation({ ...location, clan: event.target.value })}><option value="">Choose clan</option>{CLANS.map(clan => <option key={clan}>{clan}</option>)}</select></label><label>Community<input value={location.community} onChange={event => setLocation({ ...location, community: event.target.value })} placeholder="Community" /></label><label>Ward<input value={location.ward} onChange={event => setLocation({ ...location, ward: event.target.value })} placeholder="Ward" /></label><label>Village<input value={location.village} onChange={event => setLocation({ ...location, village: event.target.value })} placeholder="Village" /></label></>}</div>{pilotOpen ? <div className="location-open"><span><Check size={16} /> Ikwuano pilot is active</span><div><a href="/apply/farmer/" onClick={() => track('pilot_application',{role:'farmer'})}>Apply as farmer <ArrowRight size={14} /></a><a href="/apply/agent/" onClick={() => track('pilot_application',{role:'agent'})}>Apply as agent <ArrowRight size={14} /></a></div></div> : <div className="location-closed"><p>{location.state === 'Abia' && !location.lga ? 'Choose an LGA to check pilot availability.' : 'This program is in Ikwuano only for now.'}</p><button onClick={openWaitlist}>Join waitlist <ArrowRight size={15} /></button></div>}</div></div></section>

      <section className="pilot-scenes reveal-on-scroll" aria-label="Illustrative pilot crop and lot imagery"><div className="site-container pilot-scenes-inner"><figure><img src={riceField.src} alt="Illustrative rice field in a Nigerian farming community" loading="lazy" decoding="async" /><figcaption>Rice · illustrative field scene</figcaption></figure><figure><img src={cassavaField.src} alt="Illustrative cassava rows in a Nigerian farming community" loading="lazy" decoding="async" /><figcaption>Cassava · illustrative field scene</figcaption></figure><div className="lot-tag-scene"><div className="lot-sacks" aria-hidden="true"><i /><i /><i /></div><div className="lot-tag"><span>LOT ORIGIN</span><b>Plot-linked</b><small>Sample tag design</small></div><p>Aggregation · illustrative concept</p></div></div></section>

      <section className="operations-section reveal-on-scroll"><div className="site-container operations-layout"><div><div className="section-heading"><p className="eyebrow">FIELD OPERATIONS</p><h2>Agents work where<br />farmers already are.</h2><p>Human support first. Technology follows the field workflow.</p></div><figure className="operations-photo"><img src={agentFieldwork.src} alt="Illustrative field visit between an agent and a farmer in a rice field" loading="lazy" decoding="async" /><figcaption>Field visit · illustrative scene</figcaption></figure></div><div className="operations-list">{[['WhatsApp-first','Tasks and follow-up fit the channels farmers already use.'],['Community-scoped','Agents get a clean workspace for assigned community work, not HQ access.'],['Agent-linked records','Farmers are listed under the agent who onboards them.'],['Human-led verification','BLE devices may support field proof; they never replace an agent.']].map(([title,body]) => <article key={title}><Check size={16} /><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></div></section>

      <section className="impact-section"><div className="site-container impact-layout"><div className="section-heading"><p className="eyebrow">PILOT MEASUREMENT</p><h2>Measured by evidence,<br />not claims.</h2><p>These are pilot indicators. Results will follow recorded field work.</p></div><div className="indicator-grid">{['Farmers by clan and community','Plot Passports completed','Verified hectares by crop','Analysis jobs reviewed','Low-confidence cases resolved','Lots traceable to plot','Time to trace a lot'].map(label => <div key={label}><span>PILOT INDICATOR</span><b>{label}</b></div>)}</div></div></section>

      <section id="faq" className="faq-section"><div className="site-container faq-layout"><div className="section-heading"><p className="eyebrow">FAQ</p><h2>Clear answers.<br />No overclaiming.</h2></div><div className="faq-list">{faqs.map(([question,answer],index) => <article key={question}><button aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)}><span>{question}</span><ChevronDown size={18} /></button>{openFaq === index && <p>{answer}</p>}</article>)}</div></div></section>

      <section className="closing-section"><div className="site-container closing-inner"><div><p className="eyebrow">IKWUANO RICE &amp; ROOTS</p><h2>Give every Ikwuano plot<br />a record worth trusting.</h2></div><div className="closing-actions"><button className="button-light" onClick={focusLookup}>How farm picture checks work <ArrowRight size={16} /></button><button className="button-outline-light" onClick={openPilot}>Join the pilot <ArrowDown size={15} /></button><button className="closing-waitlist" onClick={openWaitlist}>Join waitlist for my LGA</button></div></div></section>
    </main>

    <footer className="site-footer"><div className="site-container footer-main"><a href="#top" className="site-brand site-brand-footer"><BrandMark /><span>FAaaS<small>IKWUANO RICE &amp; ROOTS PILOT</small></span></a><nav aria-label="Footer navigation"><a href="#pilot">Pilot</a><a href="#flow">How it works</a><a href="#passport">Traceability</a><a href="#evidence">Evidence</a><a href="#faq">FAQ</a></nav><div className="footer-utility"><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></div></div><div className="site-container footer-note"><p>FAaaS supports field verification and traceability. It does not replace legal title, cadastral survey, or extension judgment.</p><span>© {new Date().getFullYear()} FAaaS</span></div></footer>

    {waitlistOpen && <div className="waitlist-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setWaitlistOpen(false); }}><section className="waitlist-modal" role="dialog" aria-modal="true" aria-labelledby="waitlist-title"><div className="waitlist-modal-head"><div><p className="eyebrow">OUTSIDE THE PILOT?</p><h2 id="waitlist-title">Join your LGA waitlist.</h2></div><button onClick={() => setWaitlistOpen(false)} aria-label="Close waitlist"><X size={19} /></button></div>{waitlistDone ? <div className="waitlist-confirm"><BadgeCheck size={24} /><h3>You’re on the list.</h3><p>Reference: {waitlistDone}</p><button onClick={() => setWaitlistOpen(false)}>Done</button></div> : <form onSubmit={submitWaitlist} className="waitlist-form"><p>We’ll record your interest for when FAaaS reaches your area.</p><label>Full name<input required value={waitlist.name} onChange={event => setWaitlist({ ...waitlist, name: event.target.value })} /></label><label>Phone<input required type="tel" value={waitlist.phone} onChange={event => setWaitlist({ ...waitlist, phone: event.target.value })} /></label><label>State<select required value={waitlist.state} onChange={event => setWaitlist({ ...waitlist, state: event.target.value, lga: '' })}>{STATES.map(state => <option key={state}>{state}</option>)}</select></label><label>LGA{waitlist.state === 'Abia' ? <select required value={waitlist.lga} onChange={event => setWaitlist({ ...waitlist, lga: event.target.value })}><option value="">Choose LGA</option>{ABIA_LGAS.map(lga => <option key={lga}>{lga}</option>)}</select> : <input required value={waitlist.lga} onChange={event => setWaitlist({ ...waitlist, lga: event.target.value })} />}</label>{waitlist.state === 'Abia' && waitlist.lga === 'Ikwuano' && <p className="waitlist-inline-note">Ikwuano is active. Use the farmer or agent application instead.</p>}{waitlistError && <p role="alert" className="form-error">{waitlistError}</p>}<button disabled={waitlistBusy || (waitlist.state === 'Abia' && waitlist.lga === 'Ikwuano')}>{waitlistBusy ? 'Submitting…' : 'Join waitlist'}</button></form>}</section></div>}
  </div>;
}
