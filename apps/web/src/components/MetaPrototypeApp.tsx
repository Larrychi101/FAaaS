import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowDown, Leaf, Menu, X, WifiOff, MessageSquare, MessageSquareOff, Sprout, Users, Handshake, Languages, Radio, Check, CheckCheck, PhoneCall, MapPin, Bell, Megaphone, ClipboardCheck, CalendarCheck, Scale, RefreshCcw, TrendingUp, ChevronDown, ChevronUp, ChevronRight, LayoutGrid, Plus, Send, Calculator, HeartHandshake, ShieldCheck, Banknote, Smartphone, Timer, Sun, CloudSun, Cloud, ArrowLeft, Home, Search, Filter, Calendar, Package, HelpCircle, UserPlus, Battery, Signal, Clock, BadgeCheck, Truck, Receipt, LifeBuoy, Camera, AlertTriangle, User, Building2, Satellite, ScanLine, Shapes, Droplets, Ruler, Layers, Waves } from 'lucide-react';
import coreTechFarmPolygonsImgAsset from '../assets/meta-prototype/be9410a4e02cfd2d-image_f15be24a4124.webp';
const coreTechFarmPolygonsImg = coreTechFarmPolygonsImgAsset.src;
import farmRowsImgAsset from '../assets/meta-prototype/f97571de27326da8-image_20261209_075245.webp';
const farmRowsImg = farmRowsImgAsset.src;
import farmerPortraitImgAsset from '../assets/meta-prototype/be808ee716ebb7e8-image_20261209_075246_1.webp';
const farmerPortraitImg = farmerPortraitImgAsset.src;
import weighingImgAsset from '../assets/meta-prototype/ee6e42eec05275eb-image_20261209_075243.webp';
const weighingImg = weighingImgAsset.src;
import aerialImgAsset from '../assets/meta-prototype/7879b40c52c6e698-image_20261209_075246.webp';
const aerialImg = aerialImgAsset.src;
import catalogRicePaddyAsset from '../assets/meta-prototype/55819e16fa4037c0-image_0b193825c993.webp';
const catalogRicePaddy = catalogRicePaddyAsset.src;
import catalogCassavaRowsAsset from '../assets/meta-prototype/9be8a82a7e1d7d13-image_b0ac33140c68.webp';
const catalogCassavaRows = catalogCassavaRowsAsset.src;
import catalogRiceNurseryAsset from '../assets/meta-prototype/a5726197186fe668-image_0259513f495c.webp';
const catalogRiceNursery = catalogRiceNurseryAsset.src;
import catalogCassavaHarvestAsset from '../assets/meta-prototype/b74cca2b97092eec-image_6988679d4a96.webp';
const catalogCassavaHarvest = catalogCassavaHarvestAsset.src;
import catalogAerialPlotsAsset from '../assets/meta-prototype/4635aa0df2374803-image_20261215_110557.webp';
const catalogAerialPlots = catalogAerialPlotsAsset.src;
import catalogFarmerCassavaAsset from '../assets/meta-prototype/74e08473231967b1-image_20261215_110531.webp';
const catalogFarmerCassava = catalogFarmerCassavaAsset.src;
import catalogGoldenRiceAsset from '../assets/meta-prototype/3994e0d51e9cb315-image_20261215_110528.webp';
const catalogGoldenRice = catalogGoldenRiceAsset.src;
import catalogCassavaRainAsset from '../assets/meta-prototype/4e6231c1216b06aa-image_20261215_110532.webp';
const catalogCassavaRain = catalogCassavaRainAsset.src;
import catalogRiceIrrigationAsset from '../assets/meta-prototype/c7b59bee754b02e0-image_20261215_110529_1.webp';
const catalogRiceIrrigation = catalogRiceIrrigationAsset.src;
import catalogYoungCassavaAsset from '../assets/meta-prototype/212e7d152a819064-image_20261215_110529_2.webp';
const catalogYoungCassava = catalogYoungCassavaAsset.src;
import catalogAgentRiceAsset from '../assets/meta-prototype/bb0993d37ba087e8-image_20261215_110529.webp';
const catalogAgentRice = catalogAgentRiceAsset.src;
import catalogSunsetHarvestAsset from '../assets/meta-prototype/e1b6589629bbfa94-image_20261215_110536.webp';
const catalogSunsetHarvest = catalogSunsetHarvestAsset.src;
import landingHeroImgAsset from '../assets/meta-prototype/9bf826ddde74a773-image_af23ba143d43.webp';
const landingHeroImg = landingHeroImgAsset.src;
import landingCassavaImgAsset from '../assets/meta-prototype/dbbe0c8b0ca9c11b-image_eb9c7fc580f7.webp';
const landingCassavaImg = landingCassavaImgAsset.src;
import landingAgentSaleImgAsset from '../assets/meta-prototype/cb1f938efb8430a1-image_0fcfe4d4c81d.webp';
const landingAgentSaleImg = landingAgentSaleImgAsset.src;
import faaasLogoImgAsset from '../assets/meta-prototype/ec4be337b049b134-img-u7540926124805975665-1.jpg';
const faaasLogoImg = faaasLogoImgAsset.src;
import programsRiceImgAsset from '../assets/meta-prototype/2a98bd6f587bb36d-img-u7540935921700003512-1.webp';
const programsRiceImg = programsRiceImgAsset.src;
import programsCassavaImgAsset from '../assets/meta-prototype/a2e5ebd3eb9ceaad-image_02ba10bc09a2.webp';
const programsCassavaImg = programsCassavaImgAsset.src;
// Official FAaaS logo, used exactly as supplied. The source file carries wide
// black padding around the artwork, so the wrapper crops only that padding
// (aspect preserved, never stretched) and mix-blend-mode: screen lets the
// remaining black blend into the dark green surfaces behind it.
function FaaasLogo({ className }: { className?: string }) {
  return <span className={`relative block shrink-0 overflow-hidden ${className || ''}`}><img src={faaasLogoImg} alt="FAaaS, Farming Agent as-a-Service logo" draggable={false} className="absolute left-1/2 top-1/2 w-[104.9%] max-w-none select-none object-contain brightness-[1.7] mix-blend-screen" style={{ transform: 'translate(-49.7%, -42.5%)' }} /></span>;
}
// Safety net: a view that fails to render must never become a blank screen.
class ViewErrorBoundary extends React.Component<{ resetKey: string; onBackHome: () => void; onOpenMenu: () => void; children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidUpdate(prev: { resetKey: string }) { if (prev.resetKey !== this.props.resetKey && this.state.hasError) this.setState({ hasError: false }); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10">
        <div className="rounded-[1.6rem] bg-[#FBF6EC] p-6 text-center shadow-[0_24px_50px_rgba(14,46,31,0.18)] ring-1 ring-[#C9A227]/50 sm:p-8">
          <h1 className="font-display text-[26px] font-semibold text-[#0E2E1F]">This view could not open. Nothing is lost.</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#344A3E]">Something went wrong showing this view. Your saved farmers, tasks and records are still safe.</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button type="button" onClick={this.props.onBackHome} className="rounded-full bg-[#1A7A4A] px-6 py-3.5 text-[15px] font-extrabold text-white">Back to home</button>
            <button type="button" onClick={this.props.onOpenMenu} className="rounded-full bg-[#0E2E1F] px-6 py-3.5 text-[15px] font-extrabold text-white">Open Menu</button>
          </div>
        </div>
      </div>
    );
  }
}
// Guard against null / non-array / malformed saved records so empty data shows an empty state, never a crash.
function asRecordArray<T>(v: any): T[] { return Array.isArray(v) ? v.filter((r: any) => r && r.value && typeof r.value === 'object') : []; }
// ---------- Footer policy dialogs ----------
type PolicyKey = 'privacy' | 'terms' | 'data' | 'farmer-agreement' | 'agent-conduct' | 'cookies';
type PolicySection = { heading: string; body: string[] };
type PolicyDoc = { key: PolicyKey; title: string; sections: PolicySection[] };
const POLICY_ENDING = 'Questions? Your local agent can explain this face to face, in English, Igbo, or Pidgin.';
const POLICY_DOCS: PolicyDoc[] = [
  {
    key: 'privacy', title: 'Privacy Policy',
    sections: [
      { heading: 'What we collect', body: ['Your name, your phone number if you have one, and your community.', 'Your farm plot polygon — the shape drawn around your farm — plus your crop and harvest records.', 'Your agent\u2019s visit notes, BLE community device check-ins, and WhatsApp messages between you and your agent.'] },
      { heading: 'Why we collect it', body: ['To create your Plot Passport — one record for your farm plot, your crop, and your agent.', 'To confirm plots and harvests on the ground, and to trace produce back to the farm it came from.', 'To run the Rice & Roots pilot and share combined progress reports, for example how many hectares have been checked in Ikwuano.'] },
      { heading: 'What we never do', body: ['We never sell your personal data.', 'We never decide your record by satellite picture alone. The agent must confirm on the ground, and you must agree.'] },
      { heading: 'Who can see it', body: ['Your named agent sees your record, so they can follow you up.', 'HQ staff see records only for the work their role needs.', 'Buyers see batch summaries — crop, community, quantity, and harvest date — without your private details.', 'Government partners normally see combined reports for an area, not your personal details.'] },
      { heading: 'Your rights', body: ['You can ask to see your record, correct it, or challenge it at any time through your agent.', 'If a record is wrong, we review it with you and record the correction. Nothing is quietly erased.'] },
    ],
  },
  {
    key: 'terms', title: 'Terms of Use',
    sections: [
      { heading: 'The pilot', body: ['FAaaS is starting with rice and cassava farmers in Ikwuano, Abia State.', 'Farmers in other LGAs can join the waitlist. Joining the waitlist is free, but it is not a guarantee of a start date. We will tell you when the program reaches your LGA.'] },
      { heading: 'Program terms', body: ['This page does not collect payments.', 'Any confirmed program terms, fees, or buyer arrangements will be explained before you decide whether to participate.'] },
      { heading: 'What a record can and cannot do', body: ['A farm record improves your proof and trust, so support and buyers can find you faster.', 'It does not guarantee support, inputs, or a better buyer. Anybody who promises you that is not being plain.'] },
      { heading: 'Honest information', body: ['You must give true information about your farm.', 'Agents cannot charge unauthorized fees, and agents cannot promise support, inputs, or buyers.'] },
      { heading: 'Corrections', body: ['FAaaS may correct a record after review, and the correction itself is recorded.'] },
      { heading: 'The law', body: ['Nigerian law applies to the use of this platform.'] },
    ],
  },
  {
    key: 'data', title: 'Data Protection',
    sections: [
      { heading: 'The law we follow', body: ['FAaaS handles personal data under the Nigeria Data Protection Act 2023.'] },
      { heading: 'How we handle your data', body: ['Your data is collected with your agreement, and used only for the purposes explained in the Privacy Policy.', 'We keep it only as long as needed for the record and for legal duties.', 'Access is limited by role, so staff see only what their work needs. Data is shared only as described in the Privacy Policy.'] },
      { heading: 'Your rights', body: ['You have the right to access your data, ask for correction, ask for deletion where the law allows, restrict how we use it, object to certain uses, and complain to the Nigeria Data Protection Commission.'] },
      { heading: 'Withdrawing consent', body: ['You can withdraw your consent through your agent. Your agent will explain plainly what will happen next.'] },
    ],
  },
  {
    key: 'farmer-agreement', title: 'Farmer Agreement (Summary)',
    sections: [
      { heading: 'About this summary', body: ['This is a summary. The full FAaaS\u2013farmer agreement is read aloud in English, Igbo, or Pidgin during onboarding, and you accept it verbally or in writing.'] },
      { heading: 'What FAaaS will do', body: ['FAaaS supports field records and coordination with local agents. Any input, buyer, or payment arrangement depends on a separately confirmed program.'] },
      { heading: 'What you will do', body: ['Give true information about your farm, allow the agent to verify your farm, come to collection on the agreed date, plant within 7 days, and deliver your harvest to the agreed aggregator if you join off-take.'] },
      { heading: 'Money', body: ['This summary does not set a fee or payment split. Any payment terms must be disclosed and agreed before a transaction.'] },
      { heading: 'Your protection', body: ['You can challenge any record through your agent.', 'The record does not guarantee support, inputs, or a buyer — it proves your farm and your work so trust comes faster.'] },
    ],
  },
  {
    key: 'agent-conduct', title: 'Agent Code of Conduct',
    sections: [
      { heading: 'Know your farmers', body: ['Know your farmers by name. Visit them, listen to them, and explain things in the language they understand.'] },
      { heading: 'No unauthorized fees, no false promises', body: ['Never charge unauthorized fees.', 'Never promise support, inputs, or buyers you cannot confirm.'] },
      { heading: 'Record only what you confirmed', body: ['Record only what you confirmed on the ground. If you did not see it, do not write it as done.'] },
      { heading: 'Protect privacy, report problems', body: ['Protect farmer privacy.', 'Report conflicts of interest and wrong records to HQ promptly.'] },
      { heading: 'Respect every farmer', body: ['Treat every farmer with respect — the new farmer and the old farmer, the man and the woman, everybody.'] },
    ],
  },
  {
    key: 'cookies', title: 'Cookie Notice',
    sections: [
      { heading: 'What this site stores', body: ['This site uses only essential storage needed to run the page and its forms — for example, to keep your place while you fill a form.'] },
      { heading: 'What we do not do', body: ['We do not sell personal data.', 'We do not use storage to follow you around the internet.'] },
      { heading: 'Your browser', body: ['Your browser settings can clear stored data at any time.', 'Clearing it may reset form progress, so fill the form again if you clear it in the middle.'] },
    ],
  },
];
function PolicyDialog({ doc, onClose }: { doc: PolicyDoc; onClose: () => void }) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key === 'Tab') {
        const panel = panelRef.current; if (!panel) return;
        const focusables = Array.from(panel.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(el => !el.hasAttribute('disabled'));
        if (!focusables.length) return;
        const first = focusables[0]; const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); previouslyFocused?.focus?.(); };
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={doc.title} onClick={onClose} className="fixed inset-0 z-[60] overflow-y-auto bg-black/55 pt-[max(1rem,var(--safe-area-inset-top))]">
      <div className="flex min-h-full items-center justify-center px-4 py-6">
        <div ref={panelRef} onClick={e => e.stopPropagation()} className="w-full max-w-2xl rounded-[1.6rem] bg-[#FBF6EC] text-[#10251B] shadow-2xl ring-1 ring-[#C9A227]/50">
          <div className="flex items-start justify-between gap-3 border-b border-[#0E2E1F]/10 px-6 py-5">
            <div>
              <h2 className="font-display text-[24px] font-semibold leading-tight text-[#14532D]">{doc.title}</h2>
              <p className="mt-1 text-[13px] font-bold text-[#5A6E63]">Last updated: December 2026</p>
            </div>
            <button ref={closeRef} type="button" onClick={onClose} aria-label={`Close ${doc.title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EEF2EF] text-[#0E2E1F] transition hover:bg-[#E4F3E8] active:scale-95"><X size={20} aria-hidden="true" /></button>
          </div>
          <div tabIndex={0} aria-label={`${doc.title} content`} className="max-h-[calc(100dvh-var(--safe-area-inset-top)-11rem)] overflow-y-auto px-6 py-5">
            {doc.sections.map(s => (
              <section key={s.heading} className="mb-5">
                <h3 className="text-[16px] font-extrabold text-[#14532D]">{s.heading}</h3>
                {s.body.map((p, i) => <p key={i} className="mt-2 text-[15px] leading-relaxed text-[#344A3E]">{p}</p>)}
              </section>
            ))}
            <p className="rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14.5px] font-bold leading-relaxed text-[#0E2E1F]">{POLICY_ENDING}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
type FarmPhotoSource = 'camera' | 'catalog' | 'none';
const FARM_CATALOG = [
  { id: 'rice-paddy-morning', label: 'Rice Paddy Morning — Ikwuano', tag: 'Rice', tags: ['Rice'], src: catalogRicePaddy },
  { id: 'cassava-rows-red-soil', label: 'Cassava Rows — Red Soil', tag: 'Cassava', tags: ['Cassava'], src: catalogCassavaRows },
  { id: 'rice-seedlings-nursery', label: 'Rice Seedlings Nursery', tag: 'Rice', tags: ['Rice'], src: catalogRiceNursery },
  { id: 'fresh-cassava-harvest', label: 'Fresh Cassava Harvest', tag: 'Cassava / Harvest', tags: ['Cassava', 'Harvest'], src: catalogCassavaHarvest },
  { id: 'aerial-rice-cassava-plots', label: 'Aerial Rice + Cassava Plots', tag: 'Aerial / Mixed', tags: ['Aerial', 'Mixed'], src: catalogAerialPlots },
  { id: 'farmer-holding-cassava', label: 'Farmer Holding Cassava', tag: 'Cassava / Harvest', tags: ['Cassava', 'Harvest'], src: catalogFarmerCassava },
  { id: 'golden-rice-ready', label: 'Golden Rice Ready to Harvest', tag: 'Rice / Harvest', tags: ['Rice', 'Harvest'], src: catalogGoldenRice },
  { id: 'cassava-after-rain', label: 'Cassava After Rain', tag: 'Cassava', tags: ['Cassava'], src: catalogCassavaRain },
  { id: 'rice-irrigation-channel', label: 'Rice Irrigation Channel', tag: 'Rice', tags: ['Rice'], src: catalogRiceIrrigation },
  { id: 'young-cassava-hillside', label: 'Young Cassava Hillside', tag: 'Cassava', tags: ['Cassava'], src: catalogYoungCassava },
  { id: 'agent-walking-rice-farm', label: 'Agent Walking Rice Farm', tag: 'Rice / Mixed', tags: ['Rice', 'Mixed'], src: catalogAgentRice },
  { id: 'cassava-rice-sunset-harvest', label: 'Cassava + Rice Sunset Harvest', tag: 'Mixed / Harvest', tags: ['Mixed', 'Harvest'], src: catalogSunsetHarvest },
] as const;
const catalogById = (id?: string) => FARM_CATALOG.find(c => c.id === id);
const CATALOG_FILTERS = ['All', 'Rice', 'Cassava', 'Mixed', 'Harvest', 'Aerial'] as const;
// ---- Official Abia / Ikwuano location structure ----
const IKWUANO_WARDS = ['Oloko I','Oloko II','Ibere I','Ibere II','Oboro I','Oboro II','Oboro III','Oboro IV','Ariam','Usaka'] as const;
const IKWUANO_CLANS = ['Oboro','Ibere','Ariam/Usaka','Oloko'] as const;
const IKWUANO_VILLAGES_BY_CLAN: Record<string, string[]> = {
  'Ariam/Usaka': ['Amaegbu','Ariam Ala-Ala','Ariam Elu-Elu','Azunchai','Ekpiri Ala-Ala','Ekpiri Elu-Elu','Ekwelu','Ndieke','Ndiokoro','Ndiorie','Obugwu','Obeama','Oboni','Upa','Usaka Ukwu'],
  'Ibere': ['Amuro','Elemaga','Iberenta','Ihim','Inyila','Isiala Ibere','Itunta','Iyalu','Nkalunta','Ngwugwo','Obuohia','Obuoru','Umuemenike','Umulu'],
  'Oboro': ['Ahuwa','Amaoba Ikputu','Amaoba Ime','Amawom','Aro Ajatakiri','Aro Ayama','Ekebedi','Isiala Oboro','Ndoro','Nnono','Ntalakwu','Obunta','Ogbuebulle','Okwe','Umuariaga','Umudike','Umugbalu','Umuigu','Umuokwo'],
  'Oloko': ['Ahaba','Akanu Nchara','Amizi','Awomukwu','Azuiyi','Etoruo Nchara','Obuohia Okike','Oloko','Umugo','Usaka Eleogu'],
};
const AWOMUKWU_HAMLETS = ['Awomukwu','Umualo (Awomukwu)','Amapu','Umusoko','Obeachara','Umugo','Isiugwu'] as const;
const UMUALO_LABEL = 'Umualo (Awomukwu)';
function isAwomukwuVillage(v?: string) { return !!v && (AWOMUKWU_HAMLETS as readonly string[]).includes(v); }
function villagesForClan(clan: string, autonomousCommunity?: string): string[] {
  const base = clan ? (IKWUANO_VILLAGES_BY_CLAN[clan] || []) : [];
  if (clan !== 'Oloko') return base;
  const merged = [...base];
  // Umualo (hamlet of Awomukwu) is always selectable in Oloko.
  if (!merged.includes(UMUALO_LABEL)) merged.push(UMUALO_LABEL);
  // Reverse mapping: Autonomous Community Awomukwu exposes all Awomukwu hamlets.
  if (autonomousCommunity === 'Awomukwu') {
    for (const h of AWOMUKWU_HAMLETS) if (!merged.includes(h)) merged.push(h);
  }
  return merged;
}
const IKWUANO_AUTONOMOUS = ['Abaa Ukwu','Afa','Afa Ukwu','Agbalu Ozu','Agbo Ibere','Agumba','Ahaba Ukwu','Ahuwa Oboro','Ajata Na Igu','Ala-Ala Oboro','Amanchai','Amaoba Ime','Ariam Ala-Ala','Ariam Osoigwe','Awom Na Ebo','Awom Na Uzie','Awom Oboro','Awomukwu','Ekpiri Onyeike','Ekpiri Osoaji','Ibere Ancient Kingdom','Ibeuzo Ukwu','Ikemba','Ikputu Oboro','Isiala Ahaba','Isiama Oboro','Ntalakwu Oboro','Obi Ibere','Obuohia Okike','Okwe Ukwu','Oloko Ancient Kingdom','Oro Ibere','Oruigwe','Oru Oboro','Otu-Uzo','Ugwuegbu','Ugwu Ibere','Uha-la-Uda','Umuakoo','Umuokeigbo','Umudike','Umudike Ukwu','Usaka Ukwu'] as const;
const BAD_LOCATIONS = ['Umudim','Obowo'];
type LocationFields = { state?: string; lga?: string; ward?: string; clan?: string; village?: string; autonomousCommunity?: string; community?: string };
function locationLine(v: LocationFields) {
  const village = (v.village || '').trim() || ((v.community && !BAD_LOCATIONS.includes(v.community) && !IKWUANO_CLANS.includes(v.community as any) && !(v.community === 'Isiala')) ? v.community : '');
  const parts = [village, v.autonomousCommunity, v.clan, v.ward].filter(Boolean);
  const base = parts.join(' — ');
  return base ? `${base} — Ikwuano, Abia` : 'Ikwuano, Abia';
}
function needsLocationCorrection(v: LocationFields) {
  if (BAD_LOCATIONS.includes(v.community || '') || BAD_LOCATIONS.includes(v.village || '')) return true;
  if (v.community === 'Isiala' && !v.village) return true;
  return false;
}
function validateLocation(v: LocationFields): string | null {
  if (!v.state) return 'Choose your State first, then your Local Government (LGA).';
  if (v.state !== 'Abia') return 'The current Rice & Roots pilot is scoped to Ikwuano LGA, Abia State. Join the waitlist for your State and LGA.';
  if (!v.lga) return 'Now choose your Local Government (LGA) in Abia State.';
  if (v.lga !== 'Ikwuano') return 'Rice & Roots is starting in Ikwuano LGA. The other Abia LGAs are Coming Soon — join the waitlist for your LGA.';
  if (v.ward && !(IKWUANO_WARDS as readonly string[]).includes(v.ward)) return `Ward "${v.ward}" is not an Ikwuano ward. Choose one of: ${IKWUANO_WARDS.join(', ')}.`;
  if (v.clan && !(IKWUANO_CLANS as readonly string[]).includes(v.clan)) return `Clan "${v.clan}" is not an Ikwuano clan.`;
  if (v.autonomousCommunity && !(IKWUANO_AUTONOMOUS as readonly string[]).includes(v.autonomousCommunity)) return `Autonomous Community "${v.autonomousCommunity}" is not in the official list of 43.`;
  if (v.village && v.clan) {
    const list = villagesForClan(v.clan, v.autonomousCommunity);
    if (!list.includes(v.village)) return `Village "${v.village}" is not in ${v.clan} clan. Choose a village from that clan.`;
  }
  if (BAD_LOCATIONS.includes(v.village || '') || BAD_LOCATIONS.includes(v.community || '')) return 'Umudim and Obowo are not Ikwuano locations. Choose the correct Ikwuano village.';
  return null;
}
const NIGERIA_STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara','FCT (Abuja)'] as const;
function LocationSelects({ value, onChange, compact, onJoinWaitlist }: { value: LocationFields & Record<string, any>; onChange: (patch: Record<string, any>) => void; compact?: boolean; onJoinWaitlist?: () => void }) {
  const state = value.state || '';
  const lga = value.lga || '';
  const clan = value.clan || '';
  const villages = villagesForClan(clan, value.autonomousCommunity);
  const sel = 'mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3';
  const clearBelowState = { lga: '', ward: '', clan: '', autonomousCommunity: '', village: '', community: '' };
  return <div className="grid gap-3">
    <p className="rounded-xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-bold leading-relaxed text-[#0E2E1F]">The active pilot is Ikwuano LGA, Abia State, with rice and cassava. Other locations are waitlist-only until enabled.</p>
    <div><label className="block text-[13px] font-bold">1. State *</label><select value={state} onChange={e => onChange({ state: e.target.value, ...clearBelowState })} aria-label="State" className={sel}><option value="">Choose your State first</option>{NIGERIA_STATES.map(s => <option key={s} value={s}>{s}{s === 'Abia' ? ' — Pilot starting here' : ' — Coming Soon'}</option>)}</select></div>
    {!state && <p role="status" className="rounded-xl bg-[#F7FAF8] px-3 py-3 text-[13px] font-bold text-[#5A6E63]">Choose your State first — then your Local Government (LGA) selection will appear.</p>}
    {state && state !== 'Abia' && <div className="grid gap-3"><div><label className="block text-[13px] font-bold">2. Local Government (LGA) in {state}</label><input value={lga} onChange={e => onChange({ lga: e.target.value })} placeholder="Type your LGA name" aria-label="Your Local Government (LGA)" className={sel} /></div><div role="status" className="rounded-xl bg-[#FFF3C4] px-3 py-3 text-[13px] font-bold leading-relaxed text-[#0E2E1F]"><p>The current pilot is Ikwuano LGA, Abia State. {state} is waitlist-only for now.</p>{onJoinWaitlist && <button type="button" onClick={onJoinWaitlist} className="mt-2 w-full rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white">Join Waitlist for My State / LGA</button>}</div></div>}
    {state === 'Abia' && <div><span className="block text-[13px] font-bold">2. Local Government (LGA) in Abia State *</span><div role="listbox" aria-label="Local Government in Abia State — only Ikwuano is active" className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">{ABIA_LGAS.map(name => { const active = name === 'Ikwuano'; const selected = lga === name; return <button key={name} type="button" role="option" aria-selected={selected} onClick={() => onChange({ state: 'Abia', lga: name, ward: '', clan: '', autonomousCommunity: '', village: '', community: '' })} className={active ? (selected ? 'rounded-xl border-2 border-[#1A7A4A] bg-[#1A7A4A] px-3 py-3 text-left text-[13px] font-extrabold text-white' : 'rounded-xl border-2 border-[#1A7A4A] bg-white px-3 py-3 text-left text-[13px] font-extrabold text-[#1A7A4A]') : (selected ? 'rounded-xl border-2 border-[#F2C94C] bg-[#FFF3C4] px-3 py-3 text-left text-[13px] font-extrabold text-[#0E2E1F]' : 'rounded-xl border border-[#DCE9DF] bg-[#F7FAF8] px-3 py-3 text-left text-[13px] font-bold text-[#8A9A90]')}><span className="block [overflow-wrap:anywhere]">{name}</span><span className="mt-1 inline-block rounded-full bg-[#FFF3C4] px-2 py-0.5 text-[11px] font-extrabold text-[#0E2E1F]">{active ? 'Active pilot LGA' : 'Coming Soon'}</span></button>; })}</div>{!lga && <p role="status" className="mt-2 rounded-xl bg-[#F7FAF8] px-3 py-2 text-[13px] font-bold text-[#5A6E63]">Now choose your Local Government — Clan, Ward, Autonomous Community and Village / Hamlet will appear after Ikwuano is selected.</p>}{lga && lga !== 'Ikwuano' && <div role="status" className="mt-2 rounded-xl bg-[#FFF3C4] px-3 py-3 text-[13px] font-bold leading-relaxed text-[#0E2E1F]"><p>The current pilot is scoped to Ikwuano LGA, Abia State. {lga} is Coming Soon.</p>{onJoinWaitlist && <button type="button" onClick={onJoinWaitlist} className="mt-2 w-full rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white">Join Waitlist for My LGA</button>}</div>}</div>}
    {state === 'Abia' && lga === 'Ikwuano' && <>
      <p className="rounded-xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-bold text-[#0E2E1F]">Ikwuano has 4 clans: Oboro, Ibere, Ariam/Usaka and Oloko. Awomukwu is an autonomous community in Oloko clan, and Umualo is a hamlet of Awomukwu. Now choose in order: Clan → Ward → Autonomous Community → Village / Hamlet.</p>
      <div><label className="block text-[13px] font-bold">3. Clan *</label><select value={clan} onChange={e => onChange({ clan: e.target.value, ward: '', autonomousCommunity: '', village: '', community: '' })} className={sel}><option value="">Choose clan — Oboro, Ibere, Ariam/Usaka or Oloko</option>{IKWUANO_CLANS.map(c => <option key={c}>{c}</option>)}</select></div>
      {clan && <div><label className="block text-[13px] font-bold">4. INEC Ward *</label><select value={value.ward || ''} onChange={e => onChange({ ward: e.target.value, autonomousCommunity: '', village: '', community: '' })} className={sel}><option value="">Choose ward</option>{IKWUANO_WARDS.map(w => <option key={w}>{w}</option>)}</select></div>}
      {clan && value.ward && <div><label className="block text-[13px] font-bold">5. Autonomous Community *</label><select value={value.autonomousCommunity || ''} onChange={e => onChange({ autonomousCommunity: e.target.value, village: '', community: '' })} className={sel}><option value="">Choose autonomous community</option>{IKWUANO_AUTONOMOUS.map(a => <option key={a}>{a}</option>)}</select><p className="mt-1 text-[12px] font-bold text-[#5A6E63]">Choose the Eze&apos;s autonomous community you belong to; when unsure, confirm with the farmer.</p></div>}
      {clan && value.ward && value.autonomousCommunity && <div><label className="block text-[13px] font-bold">6. Village / Hamlet *</label><select value={value.village || ''} onChange={e => { const village = e.target.value; const patch: Record<string, any> = { village, community: village }; if (village === 'Awomukwu' || village === UMUALO_LABEL) patch.autonomousCommunity = 'Awomukwu'; onChange(patch); }} disabled={!clan || !value.autonomousCommunity} className={sel}><option value="">{clan && value.autonomousCommunity ? 'Choose village / hamlet' : 'Choose Clan and Autonomous Community first'}</option>{villages.map(v => <option key={v}>{v}</option>)}</select>{value.village === UMUALO_LABEL && <p className="mt-1 text-[12px] font-bold text-[#1A7A4A]">Umualo is a hamlet of Awomukwu — Clan Oloko, Autonomous Community Awomukwu.</p>}{clan === 'Oloko' && <p className="mt-1 text-[12px] font-bold text-[#5A6E63]">Awomukwu hamlets include Umualo — choose Umualo (Awomukwu) if that is your hamlet.</p>}{clan === 'Ibere' && <p className="mt-1 text-[12px] font-bold text-[#5A6E63]">Isiala Ibere is different from Isiala Oboro.</p>}{clan === 'Oboro' && <p className="mt-1 text-[12px] font-bold text-[#5A6E63]">Isiala Oboro is different from Isiala Ibere.</p>}</div>}
    </>}
  </div>;
}
function LocationGuide() {
  const [open, setOpen] = React.useState(false);
  return <div className="mt-3 rounded-2xl bg-white p-4 card-shadow"><button onClick={() => setOpen(v => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left"><span className="text-[16px] font-extrabold">Location Guide — Ikwuano, Abia</span><span className="text-[13px] font-extrabold text-[#1A7A4A]">{open ? 'Hide' : 'Show'}</span></button>{open && <div className="mt-3 space-y-3 text-[14px] leading-relaxed"><p><strong>10 INEC Wards:</strong> {IKWUANO_WARDS.join(', ')}.</p><p><strong>4 Clans (58 villages):</strong> Plus Awomukwu hamlets including Umualo.</p><ul className="list-disc pl-5">{IKWUANO_CLANS.map(c => <li key={c}><strong>{c} ({IKWUANO_VILLAGES_BY_CLAN[c].length}):</strong> {IKWUANO_VILLAGES_BY_CLAN[c].join(', ')}</li>)}</ul><p><strong>43 Autonomous Communities:</strong> {IKWUANO_AUTONOMOUS.join(', ')}.</p><p><strong>Abia-wide ambition, Ikwuano-only start:</strong> The pilot covers 17 LGAs in Abia state in ambition, but starts in Ikwuano only. The other 16 LGAs are Coming Soon and unlock only after the Ikwuano pilot targets are met.</p><p>Official location format: State: Abia → LGA: Ikwuano → Clan (Oboro, Ibere, Ariam/Usaka, Oloko) → Ward → Autonomous Community → Village / Hamlet.</p><p>Ward is the INEC electoral ward while clan / autonomous community are traditional structures, so ward and clan do not auto-derive each other.</p><p><strong>Isiala Ibere and Isiala Oboro are different places</strong> — never collapse them into one bare Isiala.</p><p>HQ is Isiala Oboro. State is Abia only. LGA is Ikwuano only.</p></div>}</div>;
}

const shellStyle: React.CSSProperties = { boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)' };
function Shell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div data-safe-area-inset-root style={shellStyle} className={`min-h-screen bg-[#F7F8F5] text-[#10251B] overflow-x-clip ${className || ''}`}>{children}</div>;
}
function scrollTo(id: string) { window.setTimeout(() => { const el = document.getElementById(id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; } window.scrollTo({ top: 0, behavior: 'smooth' }); }, 90); }
const fmt = (n: number) => `₦${Math.round(n).toLocaleString('en-NG')}`;
function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}
function formatCurrentDateTime(date = new Date()) {
  const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(date);
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric' }).format(date);
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date);
  const time = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
  return `${weekday}, ${day} ${month} • ${time} • Ikwuano, Abia`;
}

// ---------- Types ----------
type FarmerV = { name: string; crop: string; community: string; state?: string; lga?: string; ward?: string; clan?: string; village?: string; autonomousCommunity?: string; phone: string; program: string; status: string; gender?: string; language?: string; contact?: string; onboardingStep?: number; confirmerPhone?: string; latitude?: number; longitude?: number; farm_photo_source?: FarmPhotoSource; farm_photo_catalog_id?: string; farm_photo_label?: string; farm_photo_note?: string; adds_registered?: string; adds_id?: string; adds_ward?: string; adds_verified?: string; adds_verified_at?: string; adds_soil_notes?: string; adds_last_checked?: string; afan_id?: string; afan_verified?: boolean; assignedAgent?: string; agentName?: string; agentId?: string; zoho_bigin_status?: 'Pending sync' | 'Sent to Bigin'; zoho_bigin_sent_at?: string };
type AddsVerified = 'Verified' | 'Pending' | 'Not found' | 'Not registered';
function addsVerifiedFor(registered: string | undefined, current: string | undefined): AddsVerified { if (registered === 'No') return 'Not registered'; if (registered === 'Not sure') return 'Pending'; if (registered === 'Yes') return (current as AddsVerified) || 'Pending'; return (current as AddsVerified) || 'Pending'; }
function addsBadge(status: string | undefined) { const s = (status || 'Pending') as AddsVerified; if (s === 'Verified') return { label: 'ADDS Verified', className: 'inline-block rounded-full bg-[#1A7A4A] px-2 py-1 text-[12px] font-bold text-white' }; if (s === 'Pending') return { label: 'ADDS Pending', className: 'inline-block rounded-full bg-[#FFF3C4] px-2 py-1 text-[12px] font-bold text-[#0E2E1F]' }; if (s === 'Not registered') return { label: 'Not on ADDS', className: 'inline-block rounded-full bg-[#E8F2EB] px-2 py-1 text-[12px] font-bold text-[#5A6E63]' }; return { label: 'ADDS Not found', className: 'inline-block rounded-full bg-red-100 px-2 py-1 text-[12px] font-bold text-red-800' }; }
function biginBadge(status?: string, sentAt?: string) { return status === 'Sent to Bigin' ? { label: `Sent to Bigin${sentAt ? ` • ${sentAt}` : ''}`, className: 'inline-block rounded-full bg-[#1A7A4A] px-2 py-1 text-[12px] font-bold text-white' } : { label: 'Zoho Bigin: Pending sync', className: 'inline-block rounded-full bg-[#FFF3C4] px-2 py-1 text-[12px] font-bold text-[#0E2E1F]' }; }
const BIGIN_PENDING_NOTE = 'Saved here first. Zoho Bigin: Pending sync — not sent to Bigin yet, because Bigin is not connected.';
function todayISO() { return new Date().toISOString().slice(0, 10); }
type ProgramV = { name: string; partner: string; benefit: string; deadline: string; status: string; who: string; documents: string; where: string; partnerVerified: boolean; sourceType: string; receivedDate: string; rawText: string; pdfAttached: boolean; farmerSteps: string[]; agentTasks: string[]; sent: number; delivered: number; yes: number; verified: number; collected: number; paid: number };
type TaskV = { title: string; detail: string; time: string; group: string; done: boolean; community?: string; forAgent?: string; isAuto?: boolean; farmer?: string; assignedAgent?: string; agentName?: string; agentId?: string; ward?: string; clan?: string; village?: string; autonomousCommunity?: string; state?: string; lga?: string; opportunityId?: string; opportunityTitle?: string; farmerId?: string; farmerName?: string; stepNumber?: number; stepTitle?: string; status?: 'Pending' | 'Done'; dueDate?: string };
type OpportunityV = { title: string; source: 'Ministry' | 'BOA' | 'NADF'; sourceShort: string; type: string; value: string; crops: string[]; eligibility: string; deadlineLabel: string; applyVia: string; requirements: string[]; officialUrl: string; status: 'Open' | 'Watch' | 'Closed'; lastVerified: string; nextSteps: string[]; isPublished: boolean; createdAt: string; syncedAt: string; archived?: boolean };
const OPP_CROPS = ['Rice', 'Cassava', 'Maize', 'Yam', 'Vegetables', 'All'] as const;
const sampleOpportunities: OpportunityV[] = [
  { title: 'Renewed Hope Smallholder Support and Value Chain Fund (RH-SSVCF)', source: 'Ministry', sourceShort: 'Ministry + BOA', type: 'Inputs on credit', value: '₦250bn • 10m fertiliser bags flagged • 2m farmers target', crops: ['Rice', 'Cassava', 'Maize'], eligibility: 'Smallholder farmers in Ikwuano with NIN, BVN, farm size / crop / location, FAC membership and land evidence.', deadlineLabel: 'Rolling', applyVia: 'via FAC', requirements: ['NIN', 'BVN', 'Farm size / crop / location', 'FAC membership', 'Land evidence'], officialUrl: 'agriculture.gov.ng — RH-SSVCF (check via bridge)', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Verify NIN + BVN', 'Confirm FAC registration', 'Collect farm evidence', 'Submit via FAC', 'Confirm inputs received', 'Record repayment'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
  { title: 'BOA–AFAN Dry-Season 2026/2027', source: 'BOA', sourceShort: 'BOA + AFAN', type: 'Inputs on credit', value: '₦200bn • 400,000 farmers • 9% primary production • Inputs not cash', crops: ['Rice', 'Cassava'], eligibility: 'Dry-season farmers via FAC / AFAN. Wheat example package is 1ha: 100kg seeds + 6 urea + 4 NPK — do NOT promise the wheat package to rice farmers. Confirm the rice / cassava package first.', deadlineLabel: 'Rolling', applyVia: 'via FAC / AFAN', requirements: ['NIN', 'BVN', 'FAC / AFAN membership', 'Farm size / crop / location', 'Land evidence'], officialUrl: 'boanig.com — Dry-Season 2026/2027 (check via bridge)', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Verify NIN + BVN', 'Confirm FAC / AFAN registration', 'Confirm rice / cassava package', 'Submit via FAC / AFAN', 'Confirm inputs received', 'Record repayment'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
  { title: 'BOA 2026/2027 Dry-Season — 500k–600k farmers', source: 'BOA', sourceShort: 'BOA', type: 'Inputs on credit', value: 'Inputs on credit • Repay after harvest • 9%', crops: ['Rice', 'Cassava', 'Maize'], eligibility: 'Dry-season smallholders in Ikwuano who can repay after harvest.', deadlineLabel: 'Rolling', applyVia: 'via FAC', requirements: ['NIN', 'BVN', 'Farm size / crop / location', 'FAC membership', 'Repayment plan'], officialUrl: 'boanig.com — Dry-Season (check via bridge)', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Verify NIN + BVN', 'Confirm FAC registration', 'Confirm dry-season package', 'Submit via FAC', 'Confirm inputs received', 'Record repayment'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
  { title: 'BOA Micro Loan — Branch', source: 'BOA', sourceShort: 'BOA', type: 'Micro Loan', value: 'Amount to confirm at branch — do NOT quote a fixed amount', crops: ['All'], eligibility: 'Farmers with a BOA account, guarantors and a farm plan. Confirm the amount at the branch.', deadlineLabel: 'Rolling', applyVia: 'BOA branch', requirements: ['90-day BOA account', '20% lien', '2 guarantors', 'BVN', 'ID', 'Farm plan'], officialUrl: 'boanig.com — Micro Loan (check via bridge)', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Confirm 90-day BOA account', 'Confirm 2 guarantors', 'Prepare farm plan', 'Submit at branch', 'Confirm amount at branch', 'Record repayment'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
  { title: 'BOA Direct Credit — Aggregators / SMEs', source: 'BOA', sourceShort: 'BOA', type: 'Credit — Aggregators / SMEs', value: '₦250k to ₦50m • Up to 5 years • 14% agri production / agro-processing • 20% marketing', crops: ['All'], eligibility: 'Aggregators and SMEs with tax clearance, audited statements and security.', deadlineLabel: 'Rolling', applyVia: 'BOA branch', requirements: ['Tax clearance', 'Audited statements', 'Security', 'Business / farm plan', 'BVN / ID'], officialUrl: 'boanig.com — Direct Credit (check via bridge)', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Confirm tax clearance', 'Gather audited statements', 'Confirm security', 'Submit at branch', 'Confirm approval', 'Record repayment'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
  { title: 'BOA YARN & WAE — Youth / Women', source: 'BOA', sourceShort: 'BOA', type: 'Youth / Women', value: '10% lien • Business plan • 50,000 women targeted via insured cooperative at 9%', crops: ['All'], eligibility: 'Youth and women farmers in insured cooperatives with a business plan.', deadlineLabel: 'Rolling', applyVia: 'via insured cooperative', requirements: ['Business plan', '10% lien', 'Cooperative membership', 'BVN / ID'], officialUrl: 'boanig.com — YARN & WAE (check via bridge)', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Confirm cooperative membership', 'Prepare business plan', 'Confirm 10% lien', 'Submit via cooperative', 'Confirm inputs / funds received', 'Record repayment'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
  { title: 'NADF Renewed Hope Farm Input Support Programme (FISP)', source: 'NADF', sourceShort: 'NADF', type: 'Fully subsidised inputs', value: '515,720 bags to 128,930 farmers • 4 bags each fully subsidised • 25 states + FCT', crops: ['Rice', 'Cassava', 'Maize'], eligibility: 'Prepare only. South-South phase announced for Cross River, Akwa Ibom, Delta, Edo. Abia is NOT in that announced phase — do NOT promise Abia bags yet.', deadlineLabel: 'Watch — no Abia phase announced', applyVia: 'via FAC', requirements: ['NIN', 'BVN', 'Farm size / crop / location', 'FAC membership'], officialUrl: 'NADF — FISP (check via bridge)', status: 'Watch', lastVerified: '2026-12-15', nextSteps: ['Verify NIN + BVN', 'Confirm FAC registration', 'Collect farm evidence', 'Wait for Abia phase announcement', 'Confirm inputs received if announced', 'Record delivery'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
  { title: 'Guaranteed Minimum Price (GMP) Model', source: 'Ministry', sourceShort: 'Ministry', type: 'Price protection', value: '₦200bn • Protects from exploitative prices after harvest', crops: ['Rice', 'Cassava', 'Maize'], eligibility: 'Farmers delivering harvest through FAaaS / FAC, linked to RH-SSVCF.', deadlineLabel: 'Rolling', applyVia: 'via FAC', requirements: ['FAC membership', 'Verified farm', 'Delivery record'], officialUrl: 'agriculture.gov.ng — GMP Model (check via bridge)', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Confirm FAC registration', 'Verify farm', 'Record harvest', 'Deliver through FAC', 'Confirm GMP price', 'Confirm payment'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
  { title: 'NEEP + Grassroots Digital Extension Corps (GDEC)', source: 'Ministry', sourceShort: 'Ministry', type: 'Extension / Agents', value: '1,884 trained (1,110 agents + 774 specialists)', crops: ['All'], eligibility: 'For agents to align — extension agents and specialists supporting farmers.', deadlineLabel: 'Rolling', applyVia: 'via FAC / extension corps', requirements: ['Agent ID', 'Community assignment', 'Training record'], officialUrl: 'agriculture.gov.ng — NEEP + GDEC (check via bridge)', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Confirm agent assignment', 'Align extension messages', 'Visit assigned farmers', 'Record visits', 'Share opportunity updates', 'Report outcomes'], isPublished: false, createdAt: '2026-12-15', syncedAt: '2026-12-15' },
];
type BroadcastV = { message: string; community: string; program: string; recipients: number; created: string; assignedAgent?: string; agentName?: string; agentId?: string; ward?: string; clan?: string; village?: string; autonomousCommunity?: string };
type ReplyV = { farmer: string; text: string; kind: string };
type HarvestV = { farmer: string; crop: string; bags: number; price: number; stage: string };
type VerificationV = { farmer: string; farmSize: number; crop: string; confirmer: string; gps: string; verifiedAt: string };
type FarmlandPoint = { x: number; y: number; lat: number; lng: number };
type FarmlandV = { farmer: string; points: FarmlandPoint[]; areaHa: number; perimeterM: number; claimedHa: number; landType: string; landlord: string; tenure: string; crop: string; plantingDate: string; overlap: boolean; overlapWith: string; overlapPct: number; verifiedAt: string; latitude?: number; longitude?: number };
type SatelliteCheckV = { farmer: string; date: string; ndvi: number; cloud: number; fieldSizeHa: number; notes: string; source?: string };
type SatHealthKey = 'healthy' | 'growing' | 'early' | 'bare' | 'none';
function satHealthKey(ndvi?: number): SatHealthKey { if (ndvi === undefined || Number.isNaN(ndvi)) return 'none'; if (ndvi < 0.20) return 'bare'; if (ndvi < 0.40) return 'early'; if (ndvi < 0.60) return 'growing'; return 'healthy'; }
function satHealthLabel(key: SatHealthKey) { return key === 'healthy' ? 'Healthy dense' : key === 'growing' ? 'Growing well' : key === 'early' ? 'Early / Weak' : key === 'bare' ? 'Bare / Stressed' : 'No check'; }
function satHealthFor(checks: SatelliteCheckV[]): SatHealthKey { if (!checks.length) return 'none'; const sorted = [...checks].sort((a, b) => b.date.localeCompare(a.date)); return satHealthKey(sorted[0].ndvi); }
function parseLatLon(raw: string): number | undefined { const t = (raw || '').trim(); if (!t) return undefined; const n = Number(t); return Number.isFinite(n) ? n : undefined; }
function farmCoordsFrom(value: { latitude?: number; longitude?: number } | null | undefined): { latitude: number; longitude: number } | null { if (!value) return null; if (typeof value.latitude !== 'number' || typeof value.longitude !== 'number' || !Number.isFinite(value.latitude) || !Number.isFinite(value.longitude)) return null; return { latitude: value.latitude, longitude: value.longitude }; }
function normalizeBridgeUrl(raw: string) { return (raw || '').trim().replace(/\/+$/, ''); }
function isValidBridgeUrl(raw: string) { const u = normalizeBridgeUrl(raw); return u.startsWith('https://') && !/\s/.test(u) && u.length > 'https://'.length; }
type DeliveryV = { farmer: string; crop: string; program: string; expected: number; collected: number; status: string; date: string; hub: string };
type PaymentV = { farmer: string; crop: string; weight: number; pricePerKg: number; total: number; farmerShare: number; faaasShare: number; agentShare: number; status: string; datePaid: string };
type ComplaintV = { ticket: string; farmer: string; category: string; description: string; status: string; assigned: string; created: string };
type NextSeasonV = { farmer: string; message: string; sentAt: string };
type VisitV = { farmer: string; type: string; note: string; gps: string; recordedAt: string; photo: boolean; signed: boolean; agent: string };
type WeighingV = { farmer: string; kg: number; grade: string; pricePerKg: number };
type AgreementV = { farmer: string; method: 'Written' | 'Thumbprint' | 'Verbal'; signedName: string; witness: string; date: string; language: string; readAloud: boolean; copySent: boolean };
type WaitlistV = { farmer: string; phone: string; state?: string; lga: string; clan?: string; ward?: string; autonomousCommunity?: string; village?: string; community: string; crop: string; language: string; created: string };
const ABIA_LGAS = ['Aba North', 'Aba South', 'Arochukwu', 'Bende', 'Ikwuano', 'Isiala Ngwa North', 'Isiala Ngwa South', 'Isuikwuato', 'Obi Ngwa', 'Ohafia', 'Osisioma Ngwa', 'Ugwunagbo', 'Ukwa East', 'Ukwa West', 'Umuahia North', 'Umuahia South', 'Umunneochi'];
const ABIA_LGAS_OFFICIAL = ABIA_LGAS;
const COMING_SOON_MSG = 'Rice & Roots is starting with 100 hectares in Ikwuano, Abia State. Your area is Coming Soon — join the waitlist and we will tell you when it reaches you.';
function LgaPicker({ value, onChange, onJoinWaitlist }: { value: LocationFields & Record<string, any>; onChange: (patch: Record<string, any>) => void; onJoinWaitlist?: () => void }) {
  const [localState, setLocalState] = React.useState('');
  const state = value.state || localState;
  const selected = value.lga || '';
  const sel = 'mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3';
  return <div className="grid gap-3">
    <div><label className="block text-[13px] font-bold">1. State *</label><select value={state} onChange={e => { setLocalState(e.target.value); onChange({ state: e.target.value, lga: '' }); }} aria-label="State" className={sel}><option value="">Choose your State first</option>{NIGERIA_STATES.map(s => <option key={s} value={s}>{s}{s === 'Abia' ? ' — Pilot starting here' : ' — Coming Soon'}</option>)}</select></div>
    {!state && <p role="status" className="rounded-xl bg-[#F7FAF8] px-3 py-3 text-[13px] font-bold text-[#5A6E63]">Choose your State first — then your Local Government (LGA) selection will appear.</p>}
    {state && state !== 'Abia' && <><div><label className="block text-[13px] font-bold">2. Local Government (LGA) in {state}</label><input value={selected} onChange={e => onChange({ state, lga: e.target.value })} placeholder="Type your LGA name" aria-label="Your Local Government (LGA)" className={sel} /></div><div role="status" className="rounded-xl bg-[#FFF3C4] px-3 py-3 text-[13px] font-bold leading-relaxed text-[#0E2E1F]"><p>The current pilot is scoped to Ikwuano LGA, Abia State. {state} is Coming Soon. Join the waitlist for your State and LGA.</p>{onJoinWaitlist && <button type="button" onClick={onJoinWaitlist} className="mt-2 w-full rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white">Join Waitlist for My State / LGA</button>}</div></>}
    {state === 'Abia' && <div><span className="block text-[13px] font-bold">2. Local Government (LGA) in Abia State *</span><div role="listbox" aria-label="Local Government in Abia State — only Ikwuano is active" className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">{ABIA_LGAS_OFFICIAL.map(lga => { const active = lga === 'Ikwuano'; const isSelected = selected === lga; return <button key={lga} type="button" role="option" aria-selected={isSelected} onClick={() => onChange({ state: 'Abia', lga })} className={active ? (isSelected ? 'rounded-xl border-2 border-[#1A7A4A] bg-[#1A7A4A] px-3 py-3 text-left text-[13px] font-extrabold text-white' : 'rounded-xl border-2 border-[#1A7A4A] bg-white px-3 py-3 text-left text-[13px] font-extrabold text-[#1A7A4A]') : (isSelected ? 'rounded-xl border-2 border-[#F2C94C] bg-[#FFF3C4] px-3 py-3 text-left text-[13px] font-extrabold text-[#0E2E1F]' : 'rounded-xl border border-[#DCE9DF] bg-[#F7FAF8] px-3 py-3 text-left text-[13px] font-bold text-[#8A9A90]')}><span className="block [overflow-wrap:anywhere]">{lga}</span><span className="mt-1 inline-block rounded-full bg-[#FFF3C4] px-2 py-0.5 text-[11px] font-extrabold text-[#0E2E1F]">{active ? 'Active pilot LGA' : 'Coming Soon'}</span></button>; })}</div>{selected && selected !== 'Ikwuano' && <div role="status" className="mt-2 rounded-xl bg-[#FFF3C4] px-3 py-3 text-[13px] font-bold leading-relaxed text-[#0E2E1F]"><p>The current pilot is scoped to Ikwuano LGA, Abia State. {selected} is Coming Soon.</p>{onJoinWaitlist && <button type="button" onClick={onJoinWaitlist} className="mt-2 w-full rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white">Join Waitlist for My LGA</button>}</div>}{selected === 'Ikwuano' && <p className="mt-2 rounded-xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-bold text-[#0E2E1F]">Ikwuano is active — 100 hectares first, across its 4 clans: Oboro, Ibere, Ariam/Usaka and Oloko.</p>}</div>}
  </div>;
}
type Stored<T> = { id: string; value: T };
type AgreementLang = 'English' | 'Igbo' | 'Pidgin';
const AGREEMENT_CLAUSES: Record<AgreementLang, { title: string; body: string }[]> = {
  English: [
    { title: '1. What FAaaS Will Do', body: 'We will bring you government and partner farm support, explain it in your language, verify your farm, help you collect inputs, connect you to buyers, and make sure you are paid fairly.' },
    { title: '2. What You (Farmer) Will Do', body: 'You will give true information about your farm, allow us to verify your farm, come to collection on agreed date, plant within 7 days, and deliver your harvest to the agreed aggregator if you join off-take.' },
    { title: '3. No Upfront Fee', body: 'You pay NOTHING to join FAaaS. You only pay for inputs you choose to buy (e.g. fertilizer at subsidy price) and you pay only at harvest if you join off-take.' },
    { title: '4. Off-Take Terms', body: 'If you join off-take: Aggregator buys your harvest at agreed price. FAaaS takes 5% commission for connecting you, weighing, and ensuring payment. You keep 95%. Example: If harvest is ₦212,500, you get ₦201,875, FAaaS gets ₦10,625. You will get receipt SMS.' },
    { title: '5. Payment', body: 'Payment will be made to you by bank transfer or cash with receipt, within 3 days of delivery to aggregator. You will get SMS receipt.' },
    { title: '6. Your Data', body: 'We will store your name, phone, farm location, farm size, and photos ONLY to deliver support and prove delivery to partners. We will NOT sell your data or share your personal details. You can ask us to delete it.' },
    { title: '7. You Can Leave', body: 'You can leave FAaaS anytime by telling your agent or sending STOP to our SMS. Leaving does not affect support you already received.' },
    { title: '8. Complaints', body: 'If you have a problem, tell your agent, call FAaaS line, or send SMS. We will resolve within 3 days.' },
  ],
  Igbo: [
    { title: '1. Ihe FAaaS Ga-eme', body: 'Anyị ga-ewetara gị nkwado ugbo site na gọọmentị na ndị mmekọ, kọwaa ya n’asụsụ gị, nyochaa ugbo gị, nyere gị aka ịnakọta ihe eji arụ ọrụ, jikọọ gị na ndị na-azụ ihe, ma hụ na a kwụrụ gị ụgwọ n’ụzọ ziri ezi.' },
    { title: '2. Ihe Gị (Onye Ọrụ Ugbo) Ga-eme', body: 'Ị ga-enye ezi ozi gbasara ugbo gị, kwe ka anyị nyochaa ugbo gị, bịa ịnakọta ihe n’ụbọchị ekwekọrịtara, kụọ ihe n’ime ụbọchị asaa, ma nyefee owuwe ihe ubi gị n’aka onye na-azụ ihe ekwekọrịtara ma ọ bụrụ na ị sonyere off-take.' },
    { title: '3. Enweghị Ụgwọ Mbụ', body: 'Ị naghị akwụ ihe ọ bụla iji sonye FAaaS. Ị na-akwụ naanị maka ihe eji arụ ọrụ ị họọrọ ịzụta (dịka fatịlaịza n’ọnụahịa enyemaka) ma ị na-akwụ naanị n’owuwe ihe ubi ma ọ bụrụ na ị sonyere off-take.' },
    { title: '4. Usoro Off-Take', body: 'Ọ bụrụ na ị sonyere off-take: Onye na-azụ ihe ga-azụta owuwe ihe ubi gị n’ọnụahịa ekwekọrịtara. FAaaS na-ewere 5% maka ijikọ gị, ịtụ ihe, na ịhụ na a kwụrụ gị ụgwọ. Ị na-edebe 95%. Ihe atụ: Ọ bụrụ na owuwe ihe ubi bụ ₦212,500, ị ga-enweta ₦201,875, FAaaS ga-enweta ₦10,625. Ị ga-enweta SMS nnata.' },
    { title: '5. Ịkwụ Ụgwọ', body: 'A ga-akwụ gị ụgwọ site na mbufe ụlọ akụ ma ọ bụ ego na nnata, n’ime ụbọchị 3 nke ịnyefe ihe n’aka onye na-azụ ihe. Ị ga-enweta SMS nnata.' },
    { title: '6. Data Gị', body: 'Anyị ga-echekwa aha gị, ekwentị gị, ebe ugbo gị dị, nha ugbo gị, na foto gị NANỊ iji wetara gị nkwado ma gosi nnyefe nye ndị mmekọ. Anyị agaghị ere data gị ma ọ bụ kesaa ozi nkeonwe gị. Ị nwere ike ịrịọ anyị ka anyị hichapụ ya.' },
    { title: '7. Ị Pụrụ Ịpụ', body: 'Ị nwere ike ịpụ FAaaS n’oge ọ bụla site n’ịgwa onye nnọchiteanya gị ma ọ bụ izipu STOP na SMS anyị. Ịpụ anaghị emetụta nkwado ị natara.' },
    { title: '8. Mkpesa', body: 'Ọ bụrụ na ị nwere nsogbu, gwa onye nnọchiteanya gị, kpọọ ahịrị FAaaS, ma ọ bụ zipu SMS. Anyị ga-edozi ya n’ime ụbọchị 3.' },
  ],
  Pidgin: [
    { title: '1. Wetin FAaaS Go Do', body: 'We go bring you government and partner farm support, explain am for your language, verify your farm, help you collect inputs, connect you to buyers, and make sure dem pay you well.' },
    { title: '2. Wetin You (Farmer) Go Do', body: 'You go give true information about your farm, allow us to verify your farm, come for collection for agreed date, plant within 7 days, and deliver your harvest to the agreed aggregator if you join off-take.' },
    { title: '3. No Upfront Fee', body: 'You dey pay NOTHING to join FAaaS. You only pay for inputs wey you choose to buy (e.g. fertilizer for subsidy price) and you pay only for harvest if you join off-take.' },
    { title: '4. Off-Take Terms', body: 'If you join off-take: Aggregator go buy your harvest for agreed price. FAaaS go take 5% commission for connecting you, weighing, and making sure dem pay you. You keep 95%. Example: If harvest na ₦212,500, you go get ₦201,875, FAaaS go get ₦10,625. You go get receipt SMS.' },
    { title: '5. Payment', body: 'Dem go pay you by bank transfer or cash with receipt, within 3 days after you deliver to aggregator. You go get SMS receipt.' },
    { title: '6. Your Data', body: 'We go keep your name, phone, farm location, farm size, and photos ONLY to deliver support and prove delivery to partners. We no go sell your data or share your personal details. You fit ask us to delete am.' },
    { title: '7. You Fit Leave', body: 'You fit leave FAaaS anytime by telling your agent or sending STOP to our SMS. To leave no go affect support wey you don already receive.' },
    { title: '8. Complaints', body: 'If you get problem, tell your agent, call FAaaS line, or send SMS. We go resolve am within 3 days.' },
  ],
};
const sampleAgreements: AgreementV[] = [
  { farmer: 'Sample Farmer 1', method: 'Verbal', signedName: 'Sample Farmer 1', witness: 'Chiamaka Okafor', date: '9 Dec, 10:14am', language: 'Igbo', readAloud: true, copySent: true },
  { farmer: 'Sample Farmer 4', method: 'Written', signedName: 'Sample Farmer 4', witness: 'Chiamaka Okafor', date: '8 Dec, 11:20am', language: 'English', readAloud: true, copySent: true },
];
type HqAgent = { name: string; agentCode?: string; community: string; farmers: number; visits: number; tasksDone: number; verified: number; status: string; score: number; phone: string; language?: string; languages?: string[]; tasksAutoCreated?: number; joinedLabel?: string; ward?: string; clan?: string; village?: string; autonomousCommunity?: string; state?: string; lga?: string; canWalk?: string; livesHere?: string; guarantorName?: string; guarantorPhone?: string; agreementMethod?: string; agentId?: string; zoho_bigin_status?: 'Pending sync' | 'Sent to Bigin'; zoho_bigin_sent_at?: string };
type AgentOnboardingV = { name: string; agentId?: string; phone: string; community: string; ward?: string; clan?: string; village?: string; autonomousCommunity?: string; lga: string; state: string; livesHere: string; hasPhone: string; canWalk: string; languages: string[]; guarantorName: string; guarantorPhone: string; agreementMethod: 'Written' | 'Thumbprint' | 'Verbal'; joinedAt: string; zoho_bigin_status?: 'Pending sync' | 'Sent to Bigin'; zoho_bigin_sent_at?: string };
const hqAgents: HqAgent[] = [];
const DEMO_AGENT_NAMES = ['Chiamaka Okafor', 'Emeka Obi', 'Ngozi Eze', 'Ifeanyi Nwosu', 'Adaeze Nnaji', 'Sample Farmer 7', 'Larry Chill', 'Larry', 'Chill'];
function isDemoAgentName(name?: string) { return !!name && DEMO_AGENT_NAMES.includes(name.trim()); }
function agentLgaCode(lga?: string) { return ((lga || 'Ikwuano').trim().slice(0, 2) || 'IK').toUpperCase(); }
function nextAgentId(existingCodes: (string | undefined)[], lga?: string) { const used = new Set((existingCodes || []).filter(Boolean).map(c => String(c).toUpperCase())); const code = agentLgaCode(lga); for (let n = 1; n < 1000; n++) { const id = `FA-AG-${code}-${String(n).padStart(3, '0')}`; if (!used.has(id)) return id; } return `FA-AG-${code}-${String(Date.now() % 1000).padStart(3, '0')}`; }
function agentLabel(name?: string, id?: string) { return id ? `${name || ''} (${id})` : (name || ''); }
function findAgentByPair(options: { name: string; code: string }[], name: string, id: string) { const n = (name || '').trim().toLowerCase(); const i = (id || '').trim().toUpperCase(); if (!n || !i) return null; return options.find(o => o.name.trim().toLowerCase() === n && (o.code || '').toUpperCase() === i) || null; }
function agentLocationLine(a: { village?: string; autonomousCommunity?: string; clan?: string; ward?: string; community?: string }) { const parts = [a.village || a.community, a.autonomousCommunity, a.clan, a.ward].filter(Boolean); return parts.length ? `${parts.join(' — ')} — Ikwuano, Abia` : 'Ikwuano, Abia'; }
function isTaskForAgent(task: TaskV, agent?: { name: string } | null) { if (!agent) return false; if (task.assignedAgent === agent.name || task.agentName === agent.name || task.forAgent === agent.name) return true; return false; }
function isRecordForAgent(rec: { assignedAgent?: string; agentName?: string; agentId?: string; ward?: string; clan?: string; village?: string; autonomousCommunity?: string }, agent?: { name: string } | null) { if (!agent) return false; if (rec.assignedAgent === agent.name || rec.agentName === agent.name) return true; return false; }
const hqPrograms = [
  { name: 'Fertilizer Subsidy 2026', sent: 248, delivered: 232, yes: 196, verified: 178, collected: 164, planted: 152, harvested: 118, paid: 96, stockIn: 50, stockGiven: 32, stockLeft: 18 },
  { name: 'Cassava Stems', sent: 180, delivered: 172, yes: 142, verified: 128, collected: 112, planted: 104, harvested: 78, paid: 62, stockIn: 40, stockGiven: 28, stockLeft: 12 },
  { name: 'Dry Season Support', sent: 150, delivered: 138, yes: 104, verified: 92, collected: 84, planted: 76, harvested: 54, paid: 38, stockIn: 30, stockGiven: 21, stockLeft: 9 },
  { name: 'Seeds', sent: 120, delivered: 112, yes: 92, verified: 84, collected: 76, planted: 70, harvested: 48, paid: 34, stockIn: 25, stockGiven: 18, stockLeft: 7 },
];
const hqAggregators = [
  { name: 'Green Harvest Ltd', demand: '15 tons Cassava', collected: '15.0 tons', delivered: '15.0 tons', paidToFaaas: 2700000, paidToFarmers: 2565000, commission: 135000, status: 'Paid ✓' },
  { name: 'Ikwuano Foods', demand: '8 tons Maize', collected: '6.4 tons', delivered: '6.4 tons', paidToFaaas: 1152000, paidToFarmers: 1094400, commission: 57600, status: 'Paid ✓' },
  { name: 'Ariam Agro', demand: '10 tons Yam', collected: '7.2 tons', delivered: '7.2 tons', paidToFaaas: 1296000, paidToFarmers: 1231200, commission: 64800, status: 'Pending' },
];
const hqAudit = [
  { who: 'Chiamaka Okafor', what: 'Changed Adaeze farm from 1.2ha to 1.5ha', when: '8 Dec, 10:14am', proof: 'With photo' },
  { who: 'HQ Manager', what: 'Verified partner for Fertilizer Subsidy 2026', when: '7 Dec, 9:02am', proof: 'PDF attached' },
  { who: 'Emeka Obi', what: 'Marked Obinna delivery as Collected — 10 bags', when: '6 Dec, 2:40pm', proof: 'Signature captured' },
  { who: 'Chiamaka Okafor', what: 'Recorded Adaeze agreement — Verbal', when: '9 Dec, 10:14am', proof: 'Witness: Chiamaka' },
  { who: 'Ngozi Eze', what: 'Resolved complaint #003 for Sample Farmer 3', when: '5 Dec, 4:12pm', proof: 'Farmer confirmed' },
];

const sampleFarmers: FarmerV[] = [
  { name: 'Sample Farmer 1', crop: 'Cassava', community: 'Umudike', village: 'Umudike', clan: 'Oboro', ward: 'Oboro II', autonomousCommunity: 'Umudike', state: 'Abia', lga: 'Ikwuano', phone: '+15550000001', program: 'Fertilizer Subsidy', status: 'Verified', adds_registered: 'Yes', adds_id: 'ADDS-1234', adds_ward: 'Oboro II', adds_verified: 'Verified', adds_verified_at: '2025-12-09', adds_soil_notes: 'Loamy soil — NPK blend as advised in ADDS notes.', adds_last_checked: '2025-12-09' },
  { name: 'Sample Farmer 2', crop: 'Yam', community: 'Isiala Oboro', village: 'Isiala Oboro', clan: 'Oboro', ward: 'Oboro IV', autonomousCommunity: 'Isiama Oboro', state: 'Abia', lga: 'Ikwuano', phone: '+15550000001', program: 'Cassava Stems', status: 'Confirmed' },
  { name: 'Sample Farmer 3', crop: 'Maize', community: 'Isiala Ahaba', village: 'Ahaba', clan: 'Oloko', ward: 'Oloko I', autonomousCommunity: 'Isiala Ahaba', state: 'Abia', lga: 'Ikwuano', phone: '+15550000001', program: 'Dry Season Support', status: 'Pending' },
  { name: 'Sample Farmer 4', crop: 'Cassava', community: 'Amawom', village: 'Amawom', clan: 'Oboro', ward: 'Oboro I', autonomousCommunity: 'Awom Oboro', state: 'Abia', lga: 'Ikwuano', phone: '+15550000001', program: 'Fertilizer Subsidy', status: 'Confirmed' },
  { name: 'Sample Farmer 5', crop: 'Vegetables', community: 'Awomukwu', village: 'Awomukwu', clan: 'Oloko', ward: 'Oloko I', autonomousCommunity: 'Awomukwu', state: 'Abia', lga: 'Ikwuano', phone: '+15550000001', program: 'Dry Season Support', status: 'Pending' },
  { name: 'Sample Farmer 6', crop: 'Cassava', community: 'Ntalakwu', village: 'Ntalakwu', clan: 'Oboro', ward: 'Oboro III', autonomousCommunity: 'Ntalakwu Oboro', state: 'Abia', lga: 'Ikwuano', phone: '+15550000001', program: 'Fertilizer Subsidy', status: 'Confirmed' },
];
const sampleTasks: TaskV[] = [
  { title: 'Call Adaeze — fertilizer', detail: 'Confirm visit time and fertilizer pickup', time: '9:00 AM', group: 'Today', done: false },
  { title: 'Visit Ikwuano cluster', detail: '4 farmers • Fertilizer Subsidy', time: '11:00 AM', group: 'Today', done: false },
  { title: 'Follow up Ariam sync check', detail: 'Low signal reported in Ariam', time: 'Tomorrow • 10:00 AM', group: 'Upcoming', done: false },
  { title: 'Confirm Cassava Stems delivery', detail: 'Sample Farmer 2 • Ariam', time: 'Tomorrow • 2:00 PM', group: 'Upcoming', done: false },
  { title: 'Record harvest for Ngozi', detail: 'Maize • 12 bags verified', time: 'Yesterday', group: 'Done', done: true },
];
const sampleBroadcasts: BroadcastV[] = [
  { message: 'Good morning. Fertilizer support is available this week. Reply YES to confirm your visit.', community: 'Awomukwu', program: 'Fertilizer Subsidy', recipients: 9, created: 'Today • 8:00 AM' },
];
const sampleReplies: ReplyV[] = [
  { farmer: 'Sample Farmer 1', text: 'YES', kind: 'Confirmed' },
  { farmer: 'Sample Farmer 4', text: 'YES', kind: 'Confirmed' },
  { farmer: 'Sample Farmer 2', text: 'I no understand', kind: 'Follow-up needed' },
];
const sampleHarvests: HarvestV[] = [
  { farmer: 'Sample Farmer 1', crop: 'Cassava', bags: 25, price: 8500, stage: 'Paid' },
  { farmer: 'Sample Farmer 4', crop: 'Cassava', bags: 18, price: 8200, stage: 'Delivered' },
  { farmer: 'Sample Farmer 3', crop: 'Maize', bags: 12, price: 9000, stage: 'Harvested' },
  { farmer: 'Sample Farmer 6', crop: 'Cassava', bags: 20, price: 8500, stage: 'Ready' },
];
const sampleVerifications: VerificationV[] = [
  { farmer: 'Sample Farmer 1', farmSize: 1.5, crop: 'Cassava', confirmer: 'Sample Farmer 4', gps: '5.123, 7.456', verifiedAt: 'Today' },
];
const pointFromXY = (x: number, y: number): FarmlandPoint => ({ x, y, lat: Number((5.162 - y * 0.00018).toFixed(4)), lng: Number((7.428 + x * 0.00018).toFixed(4)) });
const adaezePoints: FarmlandPoint[] = [[70, 60], [210, 50], [300, 120], [260, 230], [120, 240], [55, 160]].map(([x, y]) => pointFromXY(x, y));
const chidiPoints: FarmlandPoint[] = [[310, 30], [385, 45], [375, 145], [300, 135]].map(([x, y]) => pointFromXY(x, y));
const sampleFarmlands: FarmlandV[] = [
  { farmer: 'Sample Farmer 1', points: adaezePoints, areaHa: 1.5, perimeterM: 466, claimedHa: 2.0, landType: 'Family Land', landlord: 'Chief Obi', tenure: 'Family Permanent', crop: 'Cassava', plantingDate: '2025-04-12', overlap: false, overlapWith: '', overlapPct: 0, verifiedAt: 'Today' },
  { farmer: 'Sample Farmer 7', points: chidiPoints, areaHa: 0.9, perimeterM: 388, claimedHa: 1.0, landType: 'Rented', landlord: 'Family Head: Nwosu Family', tenure: '1 Year', crop: 'Yam', plantingDate: '2025-03-20', overlap: false, overlapWith: '', overlapPct: 0, verifiedAt: 'Today' },
];
function polygonAreaHa(points: FarmlandPoint[]) {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) { const a = points[i]; const b = points[(i + 1) % points.length]; sum += a.x * b.y - b.x * a.y; }
  return Math.abs(sum / 2) * 0.00004225;
}
function polygonPerimeter(points: FarmlandPoint[]) {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < points.length; i++) { const a = points[i]; const b = points[(i + 1) % points.length]; total += Math.hypot(b.x - a.x, b.y - a.y); }
  return total * 0.65;
}
function polygonCentroid(points: FarmlandPoint[]) {
  if (!points.length) return { x: 0, y: 0 };
  return { x: points.reduce((s, p) => s + p.x, 0) / points.length, y: points.reduce((s, p) => s + p.y, 0) / points.length };
}
function checkOverlap(points: FarmlandPoint[]) {
  if (points.length < 3) return { overlap: false, overlapWith: '', overlapPct: 0 };
  const c = polygonCentroid(points);
  const cc = polygonCentroid(chidiPoints);
  const dist = Math.hypot(c.x - cc.x, c.y - cc.y);
  if (dist < 140) return { overlap: true, overlapWith: "Chidi's farm", overlapPct: 80 };
  return { overlap: false, overlapWith: '', overlapPct: 0 };
}
const sampleDeliveries: DeliveryV[] = [
  { farmer: 'Sample Farmer 1', crop: 'Cassava', program: 'Fertilizer Subsidy', expected: 10, collected: 10, status: 'Collected', date: 'Today', hub: 'Isiala Oboro Hall' },
  { farmer: 'Sample Farmer 2', crop: 'Yam', program: 'Cassava Stems', expected: 10, collected: 0, status: 'Pending', date: '', hub: 'Isiala Oboro Hall' },
  { farmer: 'Sample Farmer 3', crop: 'Maize', program: 'Dry Season Support', expected: 10, collected: 10, status: 'Collected', date: 'Today', hub: 'Isiala Oboro Hall' },
  { farmer: 'Sample Farmer 4', crop: 'Cassava', program: 'Fertilizer Subsidy', expected: 10, collected: 10, status: 'Collected', date: 'Today', hub: 'Isiala Oboro Hall' },
  { farmer: 'Sample Farmer 5', crop: 'Vegetables', program: 'Dry Season Support', expected: 10, collected: 0, status: 'Pending', date: '', hub: 'Umudim Hall' },
  { farmer: 'Sample Farmer 6', crop: 'Cassava', program: 'Fertilizer Subsidy', expected: 10, collected: 10, status: 'Collected', date: 'Yesterday', hub: 'Umudim Hall' },
];
const samplePayments: PaymentV[] = [
  { farmer: 'Sample Farmer 1', crop: 'Cassava', weight: 420, pricePerKg: 180, total: 75600, farmerShare: 71820, faaasShare: 3780, agentShare: 0, status: 'Paid', datePaid: 'Today' },
  { farmer: 'Sample Farmer 4', crop: 'Cassava', weight: 360, pricePerKg: 170, total: 61200, farmerShare: 58140, faaasShare: 3060, agentShare: 0, status: 'Pending', datePaid: '' },
  { farmer: 'Sample Farmer 3', crop: 'Maize', weight: 300, pricePerKg: 180, total: 54000, farmerShare: 51300, faaasShare: 2700, agentShare: 0, status: 'Pending', datePaid: '' },
  { farmer: 'Sample Farmer 6', crop: 'Cassava', weight: 380, pricePerKg: 175, total: 66500, farmerShare: 63175, faaasShare: 3325, agentShare: 0, status: 'Pending', datePaid: '' },
];
const sampleComplaints: ComplaintV[] = [
  { ticket: '001', farmer: 'Sample Farmer 1', category: 'Delivery', description: 'My fertilizer did not come', status: 'Open', assigned: 'Chiamaka', created: 'Today • 9:00 AM' },
  { ticket: '002', farmer: 'Sample Farmer 2', category: 'Money', description: 'Aggregator cheated me on weight', status: 'Resolved', assigned: 'Chiamaka', created: 'Yesterday • 2:00 PM' },
  { ticket: '003', farmer: 'Sample Farmer 3', category: 'Agent Behaviour', description: 'Agent asked for extra money', status: 'Open', assigned: 'Chiamaka', created: 'Today • 11:00 AM' },
];
const toStored = <T,>(arr: T[], prefix: string): Stored<T>[] => arr.map((value, i) => ({ id: `${prefix}-${i}`, value }));

const programs = [
  { name: 'Fertilizer Subsidy', who: 'Cassava and maize farmers in Umudim, Obowo and Isiala with a confirmed farm visit.', steps: ['Agent confirms farm visit', 'Farmer replies YES', 'Fertilizer is delivered and recorded'], progress: 58, confirmed: 14 },
  { name: 'Cassava Stems', who: 'Cassava farmers who completed a farm visit and confirmed stem delivery.', steps: ['Agent checks stem need', 'Farmer replies YES', 'Stems are delivered and recorded'], progress: 42, confirmed: 10 },
  { name: 'Dry Season Support', who: 'Vegetable and maize farmers with access to dry-season water.', steps: ['Agent confirms water access', 'Farmer replies YES', 'Support is scheduled and recorded'], progress: 35, confirmed: 8 },
];
const demoRawText = 'In line with Renewed Hope Agricultural Support Initiative, Ministry hereby announces 2026 Dry Season Fertilizer Subsidy... Beneficiaries to present valid ID... 50% subsidy on 2 bags NPK... Collection at LGA... Deadline 30th March...';
const defaultFarmerSteps = ['Reply YES if you want it', 'Bring your name — Farm already verified', 'Come to Umudim Hall by Friday with ₦15,000 for 2 bags', 'Plant within 7 days, take photo of farm', 'At harvest, deliver to aggregator, get paid'];
const defaultAgentTasks = ['Send Bulk SMS to 24 eligible farmers', 'Call 8 who did not reply YES', 'Visit 3 who said "I no understand"', 'Verify 5 new farmlands', 'Be at Umudim Hall Friday to count bags + collect signatures', 'Follow up planting photos in 7 days'];
const PILOT_PROGRAM_NAME = 'Ikwuano Rice & Roots — Cohort 1';
const PILOT_COMMUNITIES = ['Oboro', 'Ibere', 'Ariam/Usaka', 'Oloko'];
const PILOT_PROGRAM: ProgramV = { name: PILOT_PROGRAM_NAME, partner: 'FAaaS — Ikwuano Pilot', benefit: 'Verified inputs + guaranteed buyer + pay-as-you-harvest', deadline: 'Pilot 90 days from launch', status: 'Active - Pilot', who: 'Rice and Cassava smallholder farmers 0.5 - 2 ha in Ikwuano LGA', documents: 'ID + Farm Photo + Verified Farmland + Signed Agreement', where: 'Collection points across the 4 clans of Ikwuano — Oboro, Ibere, Ariam/Usaka, Oloko', partnerVerified: true, sourceType: 'FAaaS Pilot', receivedDate: 'Pilot launch', rawText: 'Rice & Roots plans 20 hectares of land in each LGA, across Nigeria’s 774 LGAs — 15,480 hectares nationally. It starts with 20 hectares in Ikwuano LGA, Abia State, with rice and cassava as the first pilot crops.', pdfAttached: false, farmerSteps: ['Reply YES', 'Agent visits you - register, verify farm, sign agreement in Igbo / English / Pidgin', 'Get inputs', 'Plant within 7 days with photo', 'Deliver at harvest to aggregator, get paid same day'], agentTasks: ['Register rice and cassava farmers and record their farm size in hectares toward the 20-hectare Ikwuano target', 'Verify farms and farmland in your community', 'Send welcome SMS / WhatsApp in Igbo', 'Visit 5 farms per week', 'Be at collection point on harvest day', 'Follow up planting photos and confirm same-day payment'], sent: 0, delivered: 0, yes: 0, verified: 0, collected: 0, paid: 0 };
const ROLLOUT_PHASES = [
  { phase: 'Phase 1 - Pilot (Now)', lgas: ['Ikwuano'], note: 'Ikwuano, Abia State first: 20 hectares. Then 20 hectares in every LGA across Nigeria’s 774 LGAs — 15,480 hectares nationally. Goal in Ikwuano: 20 hectares registered, 80% verified, 70% deliver to buyer, 90% paid same day. If we do not hit this, we do NOT expand.' },
  { phase: 'Phase 2 - Next 4 LGAs', lgas: ['Umuahia North', 'Umuahia South', 'Isiala Ngwa North', 'Isiala Ngwa South'], note: 'Close to Ikwuano, same language, easy to support.' },
  { phase: 'Phase 3 - Next 6 LGAs', lgas: ['Obi Ngwa', 'Osisioma', 'Ugwunagbo', 'Ukwa East', 'Ukwa West', 'Bende'], note: 'Expand one LGA at a time, only when the previous LGA hits its targets.' },
  { phase: 'Phase 4 - Final 6 LGAs', lgas: ['Aba North', 'Aba South', 'Arochukwu', 'Isuikwuato', 'Ohafia', 'Umunneochi'], note: 'The last six LGAs, once every earlier LGA is ready.' },
];
const samplePrograms: ProgramV[] = [
  PILOT_PROGRAM,
  { name: 'Fertilizer Subsidy 2026', partner: 'Federal Ministry of Agriculture', benefit: '2 bags NPK at 50% off - Farmer pays ₦15,000', deadline: '30th March', status: 'Active', who: 'Smallholder farmers 0.5 - 2 ha', documents: 'ADDS verification + Farm Photo + Verified Farmland', where: 'Umudim Hall', partnerVerified: true, sourceType: 'PDF', receivedDate: '2nd Feb', rawText: demoRawText, pdfAttached: true, farmerSteps: [...defaultFarmerSteps], agentTasks: [...defaultAgentTasks], sent: 24, delivered: 22, yes: 14, verified: 12, collected: 10, paid: 8 },
  { name: 'Cassava Stems', partner: 'NGO', benefit: 'Free cassava stems + planting support', deadline: '15th April', status: 'Active', who: 'Cassava farmers who completed a farm visit', documents: 'ADDS verification + Farm Photo', where: 'Obowo Hall', partnerVerified: true, sourceType: 'WhatsApp', receivedDate: '10th Feb', rawText: 'Cassava stems distribution for verified cassava farmers. Collect at Obowo Hall by 15th April.', pdfAttached: false, farmerSteps: ['Reply YES if you want stems', 'Bring your name — Farm already verified', 'Come to Obowo Hall by Friday to collect stems', 'Plant within 7 days, take photo of farm', 'At harvest, deliver to aggregator, get paid'], agentTasks: ['Send Bulk SMS to 20 eligible farmers', 'Call 6 who did not reply YES', 'Visit 2 who said "I no understand"', 'Verify 4 new farmlands', 'Be at Obowo Hall Friday to count bundles + collect signatures', 'Follow up planting photos in 7 days'], sent: 20, delivered: 19, yes: 12, verified: 10, collected: 9, paid: 6 },
  { name: 'Dry Season Support', partner: 'Association', benefit: 'Dry-season inputs + water access support', deadline: '28th February', status: 'Draft', who: 'Vegetable and maize farmers with access to dry-season water', documents: 'ADDS verification + Farm Photo + Water access proof', where: 'Isiala Hall', partnerVerified: false, sourceType: 'Email', receivedDate: '18th Feb', rawText: 'Dry season support for vegetable and maize farmers with water access. Details to be confirmed.', pdfAttached: false, farmerSteps: ['Reply YES if you want it', 'Bring your name — Farm already verified', 'Come to Isiala Hall by Friday', 'Plant within 7 days, take photo of farm', 'At harvest, deliver to aggregator, get paid'], agentTasks: ['Send Bulk SMS to 18 eligible farmers', 'Call 5 who did not reply YES', 'Visit 2 who said "I no understand"', 'Verify 3 new farmlands', 'Be at Isiala Hall Friday to count bags + collect signatures', 'Follow up planting photos in 7 days'], sent: 18, delivered: 16, yes: 8, verified: 7, collected: 5, paid: 3 },
];
const appFaqs = [
  { q: 'Do farmers pay to join?', a: 'No. Joining is free for farmers. There is no upfront cost to receive program information or support.', cat: 'Farmers' },
  { q: 'What is Rice & Roots?', a: 'FAaaS gives every farmer a local agent who knows their name, walks their farm, and stays with them from planting to sale. Rice & Roots is the land plan: 20 hectares in Ikwuano, Abia State first, then 20 hectares in every LGA across Nigeria’s 774 LGAs — 15,480 hectares nationally. Rice and cassava are only the first pilot crops in Ikwuano.', cat: 'Farmers' },
  { q: 'Do I need AFAN to join?', a: 'No. AFAN is optional national membership. ADDS is the check we use for this programme.', cat: 'Farmers' },
  { q: 'Does a farmer need a smartphone?', a: 'No. Farmers can receive value by SMS, phone call, or an in-person visit from a trusted agent.', cat: 'Farmers' },
  { q: 'Who is a FAaaS agent?', a: 'A FAaaS agent is a person from your own community who knows farmers by name. The agent visits, explains things in your language, and stays with you from planting to sale.', cat: 'Agents' },
  { q: 'Who can become an agent?', a: 'Anyone who lives in or knows their community well, speaks the farmer’s language, has a phone with WhatsApp, and is ready to walk to farms and follow up in person. You do not need a big degree. Rice & Roots starts with 20 hectares in Ikwuano, Abia State — rice and cassava are the first pilot crops — then 20 hectares in every LGA across Nigeria’s 774 LGAs.', cat: 'Agents' },
  { q: 'What does an agent actually do?', a: 'The agent registers you, checks your farm with you, reads the agreement aloud, helps you get inputs, visits to see how your crop is growing, helps you sell at harvest, and follows up until you are paid.', cat: 'Agents' },
  { q: 'How am I linked to my agent?', a: 'When you join, you give your agent’s name and Agent ID. Your name is then listed under that agent, so that agent knows you are their farmer and can follow up with you.', cat: 'Agents' },
  { q: 'What area does my agent cover?', a: 'Your agent works in their own community in Ikwuano. For the first 20 hectares in Ikwuano, that is one of its 4 clans: Oboro, Ibere, Ariam/Usaka, or Oloko. Your agent focuses on farmers there, not everywhere.', cat: 'Agents' },
  { q: 'How does an agent work day to day?', a: 'The agent works from WhatsApp, visits farmers, and does tasks for their own community only. New agents start clean, with their own farmers and first tasks, and they do not open the HQ dashboard.', cat: 'Agents' },
  { q: 'Do I pay my agent directly to join?', a: 'No. You pay nothing to join. If you sell through FAaaS, you keep 95% and FAaaS keeps 5% for the work. If you do not sell, you do not pay.', cat: 'Agents' },
  { q: 'What is the BLE device?', a: 'It is a small solar-powered BLE box on a pole in the community. It uses short-range Bluetooth to talk to the agent’s phone when the agent arrives. It does not send SMS to farmers.', cat: 'Technology' },
  { q: 'Why do we need the BLE device if the agent already has a phone and WhatsApp?', a: 'A phone alone cannot prove the agent reached the village, or keep work safe when network is poor. The small solar-powered BLE box in the community helps the phone know the agent has arrived and loads that day’s farmers, tasks, and message to deliver.', cat: 'Technology' },
  { q: 'How does the BLE device help where network is poor?', a: 'When network is weak, the agent can still record the visit on the phone. The solar BLE device in the community helps send and sync that work later, so records do not get lost.', cat: 'Technology' },
  { q: 'Will the BLE device replace human agents?', a: 'No. It complements their work. The device cannot build trust, read the agreement aloud, inspect your rice or cassava, spot a farm problem, advise you, arrange a buyer, or follow up payment. The human agent does that. The device just helps prove the visit happened, at what time, for you, HQ, and partners, and keeps records from getting lost.', cat: 'Technology' },
  { q: 'How does FAaaS make money?', a: 'FAaaS earns a commission only on harvest that is delivered through the system — not on sign-ups or promises.', cat: 'Payments' },
  { q: 'What happens when a farmer replies YES?', a: 'YES moves the farmer to Confirmed for that program. The confirmation is recorded and visible to the agent.', cat: 'Replies' },
  { q: 'What happens when a farmer says “I no understand”?', a: 'The reply creates a follow-up task so the agent can call or visit and explain the message in person.', cat: 'Replies' },
  { q: 'How is harvest commission calculated?', a: 'The farmer keeps 95% of the verified sale. FAaaS earns 5% only when harvest is delivered and value is real.', cat: 'Payments' },
  { q: 'Can an agent work without network?', a: 'Yes. The agent can record visits and confirmations on the phone and they sync later when network returns. Bulk SMS still reaches farmers.', cat: 'Technology' },
  { q: 'Who can see a farmer’s harvest history?', a: 'The agent sees harvest history for farmers in their community, so support and payments stay transparent.', cat: 'Farmers' },
  { q: 'How do I add a new farmer?', a: 'Use Add Farmer, enter name, crop, community and program, then save. The farmer appears in Farmers and in Broadcast recipients.', cat: 'Farmers' },
];
const expandedLandingFaqs = [
  { q: 'Do farmers pay to join?', a: 'No. Joining FAaaS is free for farmers. You pay nothing upfront — no registration fee, no app fee.' },
  { q: 'What is FAaaS?', a: 'FAaaS gives every farmer a local agent — a person from your own community — who knows your name, walks your farm, and stays with you from planting to sale. It works for every crop. We are starting in Abia State with the Ikwuano Rice & Roots program, where rice and cassava are the first pilot crops.' },
  { q: 'What does my agent actually do?', a: 'Your agent registers you, checks your farm with you, explains support in your language, helps you plan and get inputs, visits through the season, helps you sell at harvest, and follows up until you are paid.' },
  { q: 'How am I linked to my agent?', a: 'Every agent has a unique Agent ID. When you join, you give your agent’s name and Agent ID, and your name is recorded under that agent — so that agent knows you are their farmer and can follow up with you.' },
  { q: 'What area does my agent cover?', a: 'Your agent works in their own community. In Ikwuano, that is one of its 4 clans: Oboro, Ibere, Ariam/Usaka, or Oloko. Your agent focuses on farmers there.' },
  { q: 'How does FAaaS make money?', a: 'Only when your produce sells through FAaaS. You keep 95% of the sale and FAaaS keeps 5% for connecting you, weighing, and making sure you are paid. If you do not sell, you do not pay.' },
  { q: 'Do I need a smartphone or an app?', a: 'No. You can receive everything by SMS, phone call, or an in-person visit from your agent. Your agent has the phone and WhatsApp.' },
  { q: 'What is the solar BLE device?', a: 'It is a small solar-powered box on a pole in the community. It uses short-range Bluetooth to talk to your agent’s phone when the agent arrives, and helps keep records safe where network is poor so work syncs later instead of getting lost.' },
  { q: 'Will the BLE device replace human agents?', a: 'No — it complements them. A device cannot build trust, read your agreement aloud, walk your farm, spot a crop problem, advise you, arrange a buyer, or follow up your payment. Your human agent does all of that. The device only helps prove the visit happened and keeps records from getting lost.' },
  { q: 'Where is FAaaS starting?', a: 'Abia State first, with 20 hectares in Ikwuano LGA under Rice & Roots. The vision is 20 hectares in every one of Nigeria’s 774 LGAs. The other Abia LGAs are Coming Soon and open one at a time after the Ikwuano pilot hits its targets.' },
];
const stages = ['Ready', 'Harvested', 'Delivered', 'Paid'];

type GisCheckV = { farmerName: string; farmlandId: string; lat: number; lon: number; claimed: { lga: string; village: string }; official: { state: string; lga: string; ward: string; autonomousCommunity: string; clan: string; village: string }; match: string; mode: 'stub' | 'live'; source: string; checkedAt: string; overrideReason: string; parcelId: string | null; landUse: string; insideAbia: boolean; message: string };
type GisResult = Omit<GisCheckV, 'farmerName' | 'farmlandId' | 'claimed' | 'checkedAt' | 'overrideReason'> & { claimed: { lga: string; village: string }; checkedAt: string; overrideReason: string };
async function gisApi(action: string, args: any) { const res = await fetch("actions", { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, args }) }); const json = await res.json().catch(() => ({})); if (!res.ok || json.error) throw new Error(json.error || `Request failed (${res.status})`); return json.data; }
function gisStub(lat: number, lon: number, claimed: { lga: string; village: string }): Omit<GisResult, 'checkedAt' | 'overrideReason'> {
  const insideAbia = lat >= 5.0 && lat <= 6.0 && lon >= 7.0 && lon <= 8.0;
  const insideIkwuano = lat >= 5.32 && lat <= 5.58 && lon >= 7.32 && lon <= 7.68;
  if (!insideAbia) return { lat, lon, claimed, official: { state: 'Outside Abia', lga: 'Outside Abia', ward: 'Not available in stub', autonomousCommunity: 'Not available in stub', clan: 'Not available in stub', village: 'Not available in stub' }, match: 'Outside Abia', mode: 'stub', source: 'Stub — rough Abia box 5.0–6.0 lat, 7.0–8.0 lon', parcelId: null, landUse: 'Not available in stub', insideAbia: false, message: 'This pin is outside the rough Abia box. Check the pin, then try again.' };
  if (insideIkwuano) return { lat, lon, claimed, official: { state: 'Abia', lga: 'Ikwuano', ward: 'Check manually — stub cannot pick a ward', autonomousCommunity: 'Check manually — confirm with farmer', clan: 'Check manually — confirm with farmer', village: 'Check manually — confirm with farmer' }, match: claimed.lga === 'Ikwuano' ? 'Check manually' : 'Mismatch', mode: 'stub', source: 'Stub — rough Ikwuano box 5.32–5.58 lat, 7.32–7.68 lon', parcelId: null, landUse: 'Not available in stub', insideAbia: true, message: 'Pin is inside the rough Ikwuano pilot box. A stub cannot confirm ward, clan, village or parcel — confirm on the ground.' };
  return { lat, lon, claimed, official: { state: 'Abia', lga: 'Inside Abia, outside Ikwuano pilot box', ward: 'Check manually — stub cannot pick a ward', autonomousCommunity: 'Check manually — confirm with farmer', clan: 'Check manually — confirm with farmer', village: 'Check manually — confirm with farmer' }, match: claimed.lga === 'Ikwuano' ? 'Mismatch' : 'Check manually', mode: 'stub', source: 'Stub — rough Abia box 5.0–6.0 lat, 7.0–8.0 lon', parcelId: null, landUse: 'Not available in stub', insideAbia: true, message: 'Pin is inside Abia but outside the rough Ikwuano pilot box. The pilot covers Ikwuano only.' };
}
function GisCheckSection({ farmerName, farmlandId, defaultLat, defaultLon, defaultLga, defaultVillage, bridgeUrl, onBridgeUrlChange }: { farmerName: string; farmlandId: string; defaultLat?: string; defaultLon?: string; defaultLga?: string; defaultVillage?: string; bridgeUrl: string; onBridgeUrlChange: (url: string) => void }) {
  const [lat, setLat] = React.useState(defaultLat || '');
  const [lon, setLon] = React.useState(defaultLon || '');
  const [claimedLga, setClaimedLga] = React.useState(defaultLga || 'Ikwuano');
  const [claimedVillage, setClaimedVillage] = React.useState(defaultVillage || '');
  const [bridgeDraft, setBridgeDraft] = React.useState(bridgeUrl);
  const [bridgeSaving, setBridgeSaving] = React.useState(false);
  const [checking, setChecking] = React.useState(false);
  const [error, setError] = React.useState('');
  const [result, setResult] = React.useState<GisResult | null>(null);
  const [savedId, setSavedId] = React.useState('');
  const [overrideReason, setOverrideReason] = React.useState('');
  const [overrideSaved, setOverrideSaved] = React.useState(false);
  const [checks, setChecks] = React.useState<Stored<GisCheckV>[]>([]);
  React.useEffect(() => { setBridgeDraft(bridgeUrl); }, [bridgeUrl]);
  React.useEffect(() => { let cancelled = false; gisApi("records.list", { collection: "gis_checks" }).then((listed: any) => { if (!cancelled) setChecks(((listed?.records || []) as Stored<GisCheckV>[]).slice().reverse()); }).catch(() => {}); return () => { cancelled = true; }; }, []);
  async function saveBridge() { const cleaned = (bridgeDraft || '').trim().replace(/\/+$/, ''); if (cleaned && (!cleaned.startsWith('https://') || /\s/.test(cleaned))) { setError('Bridge URL must start with https://, with no spaces.'); return; } setBridgeSaving(true); try { const listed: any = await gisApi("records.list", { collection: "settings" }); const existing = (listed?.records || []).find((r: any) => r?.value?.key === 'abia_gis_bridge_url'); const value = { key: 'abia_gis_bridge_url', url: cleaned }; if (existing) await gisApi("records.replace", { collection: "settings", id: existing.id, value }); else await gisApi("records.create", { collection: "settings", value, idempotency_key: `abia-gis-bridge-${Date.now()}` }); onBridgeUrlChange(cleaned); setError(''); } catch { onBridgeUrlChange(cleaned); } finally { setBridgeSaving(false); } }
  async function runCheck() {
    const latN = Number(lat); const lonN = Number(lon);
    if (!lat.trim() || Number.isNaN(latN) || latN < -90 || latN > 90) { setError('Enter a latitude from -90 to 90.'); return; }
    if (!lon.trim() || Number.isNaN(lonN) || lonN < -180 || lonN > 180) { setError('Enter a longitude from -180 to 180.'); return; }
    if (!claimedVillage.trim()) { setError('Enter the claimed village / autonomous community.'); return; }
    setChecking(true); setError(''); setOverrideReason(''); setOverrideSaved(false); setSavedId('');
    const claimed = { lga: claimedLga, village: claimedVillage.trim() };
    const checkedAt = new Date().toISOString();
    let base: Omit<GisResult, 'checkedAt' | 'overrideReason'>;
    let usedLive = false;
    if (bridgeUrl) {
      const stub = gisStub(latN, lonN, claimed);
      base = { ...stub, message: 'Bridge URL is saved, but a live bridge lookup is not available in this app. This is a stub result. Confirm on the ground.' };
    } else { base = gisStub(latN, lonN, claimed); }
    void usedLive;
    const full: GisResult = { ...base, checkedAt, overrideReason: '' };
    setResult(full);
    try { const created: any = await gisApi("records.create", { collection: "gis_checks", value: { farmerName, farmlandId, lat: latN, lon: lonN, claimed, official: full.official, match: full.match, mode: full.mode, source: full.source, checkedAt, overrideReason: '', parcelId: full.parcelId, landUse: full.landUse, insideAbia: full.insideAbia, message: full.message }, idempotency_key: `gis-check-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }); const nid = created?.id || ''; setSavedId(nid); if (nid) setChecks(prev => [{ id: nid, value: { farmerName, farmlandId, lat: latN, lon: lonN, claimed, official: full.official, match: full.match, mode: full.mode, source: full.source, checkedAt, overrideReason: '', parcelId: full.parcelId, landUse: full.landUse, insideAbia: full.insideAbia, message: full.message } }, ...prev]); } catch { setError('Check shown, but it could not be saved yet. It will not appear in recent checks until the connection returns.'); }
    setChecking(false);
  }
  async function saveOverride() { if (!overrideReason.trim()) { setError('Write why you are overriding the GIS result.'); return; } if (!result || !savedId) { setError('Run a GIS check first, then save the override reason.'); return; } const updated: GisCheckV = { farmerName, farmlandId, lat: result.lat, lon: result.lon, claimed: result.claimed, official: result.official, match: result.match, mode: result.mode, source: result.source, checkedAt: result.checkedAt, overrideReason: overrideReason.trim(), parcelId: result.parcelId, landUse: result.landUse, insideAbia: result.insideAbia, message: result.message }; try { await gisApi("records.replace", { collection: "gis_checks", id: savedId, value: updated }); } catch {} setResult({ ...result, overrideReason: overrideReason.trim() }); setChecks(prev => prev.map(c => c.id === savedId ? { ...c, value: updated } : c)); setOverrideSaved(true); }
  const showWarning = !!result && result.official.lga !== result.claimed.lga;
  const recent = checks.filter(c => c.value.farmerName === farmerName).slice(0, 5);
  const allRecent = checks.slice(0, 5);
  return <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">ABIA GIS CHECK</p><h2 className="mt-2 text-[20px] font-extrabold">Abia GIS Check</h2><p className="mt-1 text-[14px] leading-relaxed text-[#344A3E]">Check the farm pin against Abia GIS. This does not replace a visit or a boundary walk.</p><p className="mt-3 rounded-2xl bg-[#FFF3C4] px-3 py-2 text-[13px] font-bold">Abia GIS: STUB mode until Ministry of Lands provides official API. Announcement: GIS mapping completed 14 Dec 2026.</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="block text-[13px] font-bold">Latitude<input type="number" step="0.000001" value={lat} onChange={e => setLat(e.target.value)} placeholder="5.52" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><label className="block text-[13px] font-bold">Longitude<input type="number" step="0.000001" value={lon} onChange={e => setLon(e.target.value)} placeholder="7.48" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label></div><label className="mt-3 block text-[13px] font-bold">Claimed LGA<select value={claimedLga} onChange={e => setClaimedLga(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3">{ABIA_LGAS.map(l => <option key={l} value={l} disabled={l !== 'Ikwuano'}>{l}{l !== 'Ikwuano' ? ' — Coming Soon' : ' — Active Pilot'}</option>)}</select></label><p className="mt-1 text-[12px] font-bold text-[#5A6E63]">Only Ikwuano is active in the pilot. Other LGAs are Coming Soon.</p><label className="mt-3 block text-[13px] font-bold">Claimed Village / Autonomous Community<input value={claimedVillage} onChange={e => setClaimedVillage(e.target.value)} placeholder="e.g. Awomukwu" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Bridge URL (optional)<input value={bridgeDraft} onChange={e => setBridgeDraft(e.target.value)} placeholder="https://your-render-bridge.onrender.com" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label>{bridgeUrl ? <p className="mt-1 text-[12px] font-bold text-[#1A7A4A] [overflow-wrap:anywhere]">Saved bridge: {bridgeUrl}</p> : <p className="mt-1 text-[12px] font-bold text-[#5A6E63]">No bridge saved — checks run as a stub for demo.</p>}<button onClick={saveBridge} disabled={bridgeSaving} className="mt-2 rounded-full bg-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{bridgeSaving ? 'Saving…' : 'Save Bridge URL'}</button>{error && <p role="status" className="mt-3 rounded-2xl bg-[#FFF3C4] px-3 py-2 text-[13px] font-bold">{error}</p>}<button onClick={runCheck} disabled={checking} className="mt-4 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white disabled:opacity-60">{checking ? 'Checking…' : 'Check Abia GIS'}</button>{result && <div className="mt-4 rounded-2xl border-2 border-[#DCE9DF] p-4"><p className={`inline-block rounded-full px-3 py-1.5 text-[13px] font-extrabold ${result.mode === 'live' ? 'bg-[#1A7A4A] text-white' : 'bg-[#F2C94C] text-[#0E2E1F]'}`}>{result.mode === 'live' ? 'LIVE - Official GIS' : 'STUB - NOT OFFICIAL VERIFICATION'}</p><div className="mt-3 space-y-2 text-[14px]"><p><strong>Official State:</strong> {result.official.state}</p><p><strong>Official LGA:</strong> {result.official.lga}</p><p><strong>Official Ward:</strong> {result.official.ward}</p><p><strong>Official Autonomous Community:</strong> {result.official.autonomousCommunity}</p><p><strong>Official Clan:</strong> {result.official.clan}</p><p><strong>Official Village:</strong> {result.official.village}</p><p><strong>Match status:</strong> <span className={`inline-block rounded-full px-2 py-1 text-[12px] font-bold ${result.match === 'Match' ? 'bg-[#1A7A4A] text-white' : result.match === 'Mismatch' ? 'bg-red-100 text-red-800' : 'bg-[#FFF3C4] text-[#0E2E1F]'}`}>{result.match}</span></p><p><strong>Parcel ID:</strong> {result.parcelId ? String(result.parcelId) : 'Not available in stub'}</p><p><strong>Land Use:</strong> {result.landUse}</p><p><strong>Inside Abia:</strong> {result.insideAbia ? 'Yes' : 'No'}</p><p><strong>Checked At:</strong> {new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(result.checkedAt))}</p><p className="[overflow-wrap:anywhere]"><strong>Source:</strong> {result.source}</p><p className="[overflow-wrap:anywhere]"><strong>Message:</strong> {result.message}</p></div>{showWarning && <div className="mt-3 rounded-2xl bg-[#FFF3C4] p-3"><p className="text-[14px] font-extrabold">You entered {result.claimed.lga}, GIS says {result.official.lga}. Confirm pin and explain.</p><label className="mt-2 block text-[13px] font-bold">Override reason<textarea value={overrideReason} onChange={e => setOverrideReason(e.target.value)} rows={2} placeholder="Why is the pin different? What did the farmer confirm?" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><button onClick={saveOverride} className="mt-2 rounded-full bg-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold text-white">Save override reason</button>{overrideSaved && <p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">Override reason saved.</p>}</div>}</div>}<div className="mt-4"><p className="font-extrabold">Recent GIS checks</p>{(recent.length ? recent : allRecent).length === 0 ? <p className="mt-2 text-[14px] text-[#5A6E63]">No GIS checks yet.</p> : <div className="mt-2 space-y-2">{(recent.length ? recent : allRecent).map(c => <div key={c.id} className="rounded-2xl bg-[#F7FAF8] p-3 text-[13px]"><p className="flex flex-wrap items-center gap-2"><strong className="[overflow-wrap:anywhere]">{c.value.farmerName}</strong><span className={`inline-block rounded-full px-2 py-1 text-[11px] font-bold ${c.value.mode === 'live' ? 'bg-[#1A7A4A] text-white' : 'bg-[#F2C94C] text-[#0E2E1F]'}`}>{c.value.mode === 'live' ? 'LIVE - Official GIS' : 'STUB - NOT OFFICIAL VERIFICATION'}</span><span className="font-bold">{c.value.match}</span></p><p className="mt-1">Claimed {c.value.claimed.lga} / {c.value.claimed.village} → GIS {c.value.official.lga} • {c.value.lat}, {c.value.lon}</p><p className="mt-1 text-[#5A6E63]">{new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(c.value.checkedAt))}{c.value.overrideReason ? ` • Override: ${c.value.overrideReason}` : ''}</p></div>)}</div>}</div></section>;
}
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const DEMO_DATA_ENABLED = import.meta.env.VITE_ENABLE_DEMO_DATA === 'true';
async function api(action: string, args: any) {
  const res = await fetch(`${API_BASE}/actions`, { method: 'POST', credentials: 'omit', cache: 'no-store', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || `Request failed (${res.status})`);
  return json.data;
}
function uid() { return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }

type FarmSpec = { Icon: any; label: string; value: string };
type FarmCardData = { id: string; chip: string; title: string; img: string; alt: string; imgPos: string; hotspot: string; backTitle: string; backSub: string; backBg: string; accent: string; specs: FarmSpec[]; bottomChip: string };
const FARM_CARDS: FarmCardData[] = [
  {
    id: 'rice', chip: 'Pilot crop 01', title: 'Lowland Rice Farm', img: programsRiceImg, alt: 'A FAaaS agent and a farmer standing in a green lowland rice field at golden hour', imgPos: '68% center', hotspot: 'left-[30%] top-[58%]',
    backTitle: '0.5 Hectare Lowland Rice Plot', backSub: 'Suitable for lowland rice farming', backBg: 'linear-gradient(160deg,#06231A 0%,#0E2E1F 45%,#14532D 100%)', accent: '#7EE2A8',
    specs: [
      { Icon: Ruler, label: 'Plot size', value: '0.5 hectare (5,000 m², about 70 m by 70 m).' },
      { Icon: Waves, label: 'Land type', value: 'Lowland valley bottom that holds seasonal water.' },
      { Icon: Droplets, label: 'Water', value: 'Shallow flooding kept around 5 to 10 cm during growth.' },
      { Icon: Layers, label: 'Soil', value: 'Clay loam, rich and water-retentive.' },
      { Icon: ClipboardCheck, label: 'What FAaaS checks', value: 'Polygon boundary, water presence, crop stage, agent confirmation on the ground.' },
      { Icon: BadgeCheck, label: 'Record', value: 'One Plot Passport linking plot, farmer, agent, and crop.' },
    ],
    bottomChip: 'Harvest bags traced back to this plot.',
  },
  {
    id: 'cassava', chip: 'Pilot crop 02', title: 'Cassava Farm', img: programsCassavaImg, alt: 'A FAaaS agent and a farmer beside cassava mounds and ridges at golden hour', imgPos: 'center', hotspot: 'left-[62%] top-[62%]',
    backTitle: '0.5 Hectare Cassava Plot', backSub: 'Suitable for upland cassava farming', backBg: 'linear-gradient(160deg,#5C3410 0%,#8A5A24 34%,#14532D 100%)', accent: '#F2C94C',
    specs: [
      { Icon: Ruler, label: 'Plot size', value: '0.5 hectare (5,000 m², about 70 m by 70 m).' },
      { Icon: Sun, label: 'Land type', value: 'Upland, well drained, full sunlight.' },
      { Icon: Sprout, label: 'Planting', value: 'Ridges or mounds, about 1 m by 1 m spacing, roughly 5,000 stands.' },
      { Icon: Layers, label: 'Soil', value: 'Sandy loam that lets roots swell freely.' },
      { Icon: Timer, label: 'Cycle', value: 'About 9 to 12 months to harvest readiness.' },
      { Icon: ClipboardCheck, label: 'What FAaaS checks', value: 'Stand count, canopy cover, weed pressure, harvest readiness, agent confirmation.' },
      { Icon: BadgeCheck, label: 'Record', value: 'One Plot Passport linking plot, farmer, agent, and crop.' },
    ],
    bottomChip: 'Roots traced from this plot to the buyer or processor.',
  },
];
function FarmFlipCard({ card }: { card: FarmCardData }) {
  const [hover, setHover] = useState(false);
  const [manual, setManual] = useState<boolean | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0, gx: 50, gy: 50 });
  const flipped = manual ?? hover;
  const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onMove(e: React.MouseEvent<HTMLButtonElement>) {
    if (!finePointer() || reduced()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const max = flipped ? 3.5 : 8;
    setTilt({ rx: (0.5 - y) * max * 2 * 0.5, ry: (x - 0.5) * max * 2 * 0.5, px: (x - 0.5) * -14, py: (y - 0.5) * -10, gx: x * 100, gy: y * 100 });
  }
  const polygonPattern = { backgroundImage: 'linear-gradient(30deg, rgba(255,255,255,.13) 1px, transparent 1px), linear-gradient(150deg, rgba(255,255,255,.13) 1px, transparent 1px)', backgroundSize: '46px 46px' } as React.CSSProperties;
  return (
    <div className="farm-scene mx-auto w-full max-w-[520px]">
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={flipped ? `${card.title}, showing plot details. Activate to flip back to the farm photo.` : `${card.title} in Ikwuano, Abia State. Hover or activate to flip and read the 0.5 hectare plot details.`}
        onClick={() => setManual(!flipped)}
        onMouseEnter={() => { if (finePointer()) setHover(true); }}
        onMouseMove={onMove}
        onMouseLeave={() => { setHover(false); setManual(null); setTilt({ rx: 0, ry: 0, px: 0, py: 0, gx: 50, gy: 50 }); }}
        className="block h-[560px] w-full rounded-[28px] text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F2C94C]/70 sm:h-[590px] lg:h-[620px]"
        style={{ transform: `perspective(1400px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`, transition: 'transform 260ms cubic-bezier(.22,.61,.21,1)', transformStyle: 'preserve-3d' }}
      >
        <span className={`flip-inner relative block h-full w-full ${flipped ? 'is-flipped' : ''}`} style={{ transitionDuration: '700ms' }}>
          <span className="flip-face absolute inset-0 overflow-hidden rounded-[28px] shadow-[0_38px_80px_rgba(8,31,19,0.42),0_12px_30px_rgba(8,31,19,0.25)] ring-1 ring-[#C9A227]/60" style={{ transformStyle: 'preserve-3d' }}>
            <img src={card.img} alt={card.alt} loading="lazy" draggable={false} className="farm-idle absolute inset-0 h-full w-full select-none object-cover" style={{ objectPosition: card.imgPos, transform: `scale(1.09) translate(${tilt.px}px, ${tilt.py}px)`, transition: 'transform 300ms cubic-bezier(.22,.61,.21,1)' }} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(34rem 22rem at ${tilt.gx}% ${tilt.gy}%, rgba(255,244,200,0.34), transparent 55%)`, opacity: hover ? 1 : 0.35, transition: 'opacity 300ms ease' }} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(180deg,transparent,rgba(5,22,14,0.42)_48%,rgba(5,22,14,0.92))]" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,rgba(5,22,14,0.42),transparent)]" />
            <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/15 px-3.5 py-2 text-[12px] font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_rgba(5,22,14,0.35)] backdrop-blur-md" style={{ transform: 'translateZ(55px)' }}><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#F2C94C] shadow-[0_0_10px_rgba(242,201,76,0.95)]" />{card.chip}</span>
            <span className="absolute right-5 top-5 rounded-full border border-[#F2C94C]/60 bg-[#0E2E1F]/55 px-3.5 py-2 text-[12.5px] font-extrabold text-[#FDF6E3] shadow-[0_10px_24px_rgba(5,22,14,0.35)] backdrop-blur-md" style={{ transform: 'translateZ(55px)' }}>0.5 hectare plot</span>
            <span aria-hidden="true" className={`farm-hotspot absolute ${card.hotspot} h-4 w-4 rounded-full bg-[#F2C94C] ring-4 ring-[#F2C94C]/35`} style={{ transform: 'translateZ(40px)' }} />
            <span className="absolute inset-x-0 bottom-0 block p-6 sm:p-7" style={{ transform: 'translateZ(48px)' }}>
              <span className="font-display block text-[clamp(2rem,6vw,2.9rem)] font-semibold leading-[1.02] text-white [text-shadow:0_3px_18px_rgba(5,22,14,0.65)]">{card.title}</span>
              <span className="mt-2 flex items-center gap-1.5 text-[14.5px] font-bold text-[#E8F2EB]"><MapPin size={16} aria-hidden="true" className="text-[#F2C94C]" />Ikwuano, Abia State</span>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#F2C94C,#E8A33D)] px-4 py-2.5 text-[13.5px] font-extrabold text-[#0E2E1F] shadow-[0_14px_30px_rgba(5,22,14,0.45)]"><RefreshCcw size={15} aria-hidden="true" /><span className="[@media(hover:none)]:hidden">Hover to flip</span><span className="hidden [@media(hover:none)]:inline">Tap to flip</span></span>
            </span>
          </span>
          <span className="flip-face flip-back absolute inset-0 flex flex-col overflow-hidden rounded-[28px] p-6 text-[#FBF6EC] shadow-[0_38px_80px_rgba(8,31,19,0.45),0_12px_30px_rgba(8,31,19,0.28)] ring-1 ring-[#C9A227]/60 sm:p-7" style={{ background: card.backBg }}>
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50" style={polygonPattern} />
            <span className="relative block">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.14em] ring-1 ring-white/30 backdrop-blur-sm" style={{ color: card.accent }}>{card.chip} · Plot details</span>
              <span className="font-display mt-3.5 block text-[clamp(1.55rem,4.6vw,2.1rem)] font-semibold leading-[1.08]">{card.backTitle}</span>
              <span className="font-display mt-1.5 block text-[16px] italic leading-snug" style={{ color: card.accent }}>{card.backSub}</span>
            </span>
            <span className="relative mt-4 block space-y-2.5">
              {card.specs.map(({ Icon, label, value }) => (
                <span key={label} className="flex gap-3 rounded-2xl bg-white/[0.08] px-3.5 py-2.5 ring-1 ring-white/12 backdrop-blur-sm">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/14 ring-1 ring-white/25" style={{ color: card.accent }}><Icon size={16} strokeWidth={2.3} aria-hidden="true" /></span>
                  <span className="min-w-0 text-[13.5px] leading-[1.42] text-[#F3EFE2]"><strong className="font-extrabold text-white">{label}: </strong>{value}</span>
                </span>
              ))}
            </span>
            <span className="relative mt-auto inline-flex items-center gap-2 self-start rounded-full bg-[#F2C94C] px-4 py-2.5 pt-2.5 text-[13px] font-extrabold leading-snug text-[#0E2E1F] shadow-[0_12px_26px_rgba(5,22,14,0.4)]"><Package size={15} aria-hidden="true" className="shrink-0" />{card.bottomChip}</span>
          </span>
        </span>
      </button>
    </div>
  );
}
function ProgramsSection({ onJoinWaitlist }: { onJoinWaitlist: () => void }) {
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setVisible(true); io.disconnect(); } }, { threshold: 0.06 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const journey = [
    { v: '20 hectares', l: 'First in Ikwuano', c: '#F2C94C' },
    { v: '17 LGAs', l: 'Across Abia State', c: '#7EE2A8' },
    { v: '774 LGAs', l: '20 hectares in each, across Nigeria', c: '#F2C94C' },
  ];
  const counted = [
    { Icon: Shapes, label: 'Farm plot records completed' },
    { Icon: ClipboardCheck, label: 'Planted area checked on the ground' },
    { Icon: Package, label: 'Harvest bags traced back to the farm' },
  ];
  return (
    <section id="pilot" ref={sectionRef} className={`relative overflow-x-clip bg-[radial-gradient(52rem_28rem_at_92%_-4%,rgba(242,201,76,0.22),transparent_60%),radial-gradient(44rem_26rem_at_-8%_42%,rgba(26,122,74,0.14),transparent_58%),linear-gradient(180deg,#FDF9F0_0%,#FBF6EC_48%,#EAF4EC_100%)] text-[#0E2E1F] ${visible ? 'programs-visible' : ''}`}>
      <svg aria-hidden="true" viewBox="0 0 400 300" className="pointer-events-none absolute -right-16 top-40 hidden h-64 w-80 opacity-[0.13] md:block" fill="none" stroke="#1A7A4A" strokeWidth="1.5"><polygon points="40,30 170,18 210,110 120,160 30,120" /><polygon points="170,18 320,30 350,120 210,110" /><polygon points="120,160 210,110 260,220 150,250 60,210" /></svg>
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div id="rice-roots-pilot" className="programs-reveal max-w-3xl">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-[#1A7A4A]/25 bg-white/70 px-4 py-2 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#1A7A4A] shadow-[0_8px_20px_rgba(14,46,31,0.08)] backdrop-blur-md"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#F2C94C] shadow-[0_0_10px_rgba(242,201,76,0.9)]" />Rice &amp; Roots pilot</p>
          <h2 className="font-display mt-5 text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.02]">Programs</h2>
          <p className="font-display mt-3 text-[clamp(1.25rem,3.4vw,1.7rem)] font-medium leading-snug text-[#344A3E]">Rice and cassava are the first pilot crops, <em className="bg-[linear-gradient(100deg,#1A7A4A_10%,#2E9E5B_45%,#C9A227_95%)] bg-clip-text italic text-transparent">not the limit of FAaaS</em>.</p>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#344A3E] sm:text-[17.5px]">First target: 20 hectares in Ikwuano across Oboro, Ibere, Ariam/Usaka, and Oloko, then across Abia State&apos;s 17 LGAs, toward 20 hectares in each of Nigeria&apos;s 774 LGAs. We will count farm plot records completed, planted area checked on the ground, and harvest bags traced back to the farm. Other LGAs join the waitlist and are told when the program reaches them.</p>
          <ul aria-label="The four clans of Ikwuano" className="mt-5 flex flex-wrap gap-2">
            {['Oboro', 'Ibere', 'Ariam/Usaka', 'Oloko'].map(clan => <li key={clan} className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3.5 py-2 text-[13px] font-extrabold text-[#14532D] shadow-[0_6px_18px_rgba(14,46,31,0.10)] backdrop-blur-md"><MapPin size={14} aria-hidden="true" className="text-[#C9A227]" />{clan}</li>)}
          </ul>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0E2E1F] px-4 py-2 text-[13px] font-extrabold text-[#FDF6E3] shadow-[0_10px_24px_rgba(14,46,31,0.25)]"><RefreshCcw size={15} aria-hidden="true" className="text-[#F2C94C]" />Hover or tap a farm to flip it and read the plot details.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {FARM_CARDS.map((card, i) => <div key={card.id} className="programs-reveal" style={{ '--d': `${i * 140}ms` } as React.CSSProperties}><FarmFlipCard card={card} /></div>)}
        </div>
        <div className="programs-reveal relative mt-12 overflow-hidden rounded-[1.6rem] bg-[linear-gradient(140deg,#081F13_0%,#0E2E1F_52%,#14532D_100%)] px-5 py-8 shadow-[0_30px_60px_rgba(8,31,19,0.35)] ring-1 ring-[#F2C94C]/30 sm:px-10 sm:py-10" style={{ '--d': '120ms' } as React.CSSProperties}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(30deg, rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(150deg, rgba(255,255,255,.12) 1px, transparent 1px)', backgroundSize: '46px 46px' }} />
          <div className="relative">
            <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-5 hidden h-[3px] rounded-full bg-white/15 sm:block"><div className="programs-line h-full rounded-full bg-[linear-gradient(90deg,#F2C94C,#7EE2A8,#F2C94C)]" /></div>
            <ol className="relative grid grid-cols-3 gap-3 sm:gap-6">
              {journey.map((node, i) => (
                <li key={node.v} className="flex flex-col items-center text-center">
                  <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full border-2 bg-[#0E2E1F] font-display text-[16px] font-bold shadow-[0_0_0_6px_rgba(242,201,76,0.14)]" style={{ borderColor: node.c, color: node.c }}>{i + 1}</span>
                  <span className="font-display mt-3 text-[clamp(1.25rem,4.4vw,2.4rem)] font-semibold leading-none" style={{ color: node.c }}>{node.v}</span>
                  <span className="mt-1.5 max-w-[13rem] text-[12.5px] font-bold leading-snug text-[#DCE9DF] sm:text-[14px]">{node.l}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {counted.map(({ Icon, label }, i) => (
            <div key={label} className="programs-reveal flex items-center gap-3.5 rounded-[1.3rem] border border-white/70 bg-white/65 px-5 py-4 shadow-[0_14px_34px_rgba(14,46,31,0.10)] backdrop-blur-md transition duration-300 hover:-translate-y-1" style={{ '--d': `${i * 120}ms` } as React.CSSProperties}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#E8F2EB] text-[#1A7A4A] ring-1 ring-[#1A7A4A]/20"><Icon size={20} strokeWidth={2.2} aria-hidden="true" /></span>
              <p className="text-[15px] font-extrabold leading-snug">{label}</p>
            </div>
          ))}
        </div>
        <div className="programs-reveal mt-6 flex flex-col items-stretch gap-4 rounded-[1.6rem] bg-[linear-gradient(135deg,#FFF3C4,#FBE7B8)] px-6 py-6 shadow-[0_20px_44px_rgba(160,110,30,0.20)] ring-1 ring-[#E8C86A]/70 sm:flex-row sm:items-center sm:px-8" style={{ '--d': '160ms' } as React.CSSProperties}>
          <p className="flex-1 text-[16px] font-bold leading-relaxed text-[#4A3410]">Other LGAs join the waitlist and are told when the program reaches them.</p>
          <button type="button" onClick={onJoinWaitlist} className="hero-shine inline-flex min-h-[54px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#0E2E1F] px-7 py-3.5 text-[15.5px] font-extrabold text-[#FDF6E3] shadow-[0_14px_30px_rgba(14,46,31,0.30)] transition duration-300 hover:-translate-y-0.5 active:scale-[0.98] sm:w-auto">Join the waitlist for your LGA<ArrowRight size={17} aria-hidden="true" className="text-[#F2C94C]" /></button>
        </div>
      </div>
    </section>
  );
}
function JourneySection({ onApplyFarmer, onApplyAgent }: { onApplyFarmer: () => void; onApplyAgent: () => void }) {
  const [flipped, setFlipped] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setVisible(true); io.disconnect(); } }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const steps = [
    { n: 1, title: 'Join', teaser: 'Start with a person, not a form.', Icon: Handshake, accent: '#1A7A4A', grad: 'linear-gradient(135deg,#2E9E5B,#1A7A4A)', back: 'linear-gradient(155deg,#14532D 0%,#1A7A4A 100%)', tint: '#E4F3E8', segments: [{ t: 'Join free under a named local agent using their Agent ID.' }], chips: ['Free to join', 'Named local agent', 'Agent ID'] },
    { n: 2, title: 'Map the farm and agree', teaser: 'The model draws. The agent confirms.', Icon: Shapes, accent: '#0F766E', grad: 'linear-gradient(135deg,#0F766E,#14B8A6)', back: 'linear-gradient(155deg,#083F3A 0%,#0F766E 100%)', tint: '#DDF2EF', segments: [{ t: 'Our model draws the farm plot as a polygon from satellite images. The agent walks the farm and confirms it on the ground. The agreement is read aloud in English, Igbo, or Pidgin and accepted by voice or in writing. The plot gets a ' }, { t: 'Plot Passport', hl: true }, { t: ', one record for the plot, farmer, agent, and crop.' }], chips: ['Farm polygon', 'Agreement read aloud', 'Plot Passport'] },
    { n: 3, title: 'Get support in the season', teaser: 'Support you can see and check.', Icon: CalendarCheck, accent: '#B45309', grad: 'linear-gradient(135deg,#E8A33D,#D97706)', back: 'linear-gradient(155deg,#7C4A03 0%,#B45309 100%)', tint: '#FBEDD2', segments: [{ t: 'Agent visits and tasks are recorded, so support can be checked, not just claimed.' }], chips: ['Visits recorded', 'Tasks checked'] },
    { n: 4, title: 'Harvest and sell', teaser: 'From your plot to the buyer.', Icon: Scale, accent: '#C2410C', grad: 'linear-gradient(135deg,#E8A33D,#C2410C)', back: 'linear-gradient(155deg,#7C2D12 0%,#C2410C 100%)', tint: '#FBE7D8', segments: [{ t: 'Harvest is recorded against the farm plot record, so bags stay traceable to their farms even after produce is brought together. You keep ' }, { t: '95%', hl: true }, { t: ' of the sale. ' }, { t: 'No sale, no fee.', hl: true }], chips: ['Traceable bags', '95% stays with you', 'No sale, no fee'] },
  ];
  const drawCheck = (delay: number, ring: string, stroke: string) => (
    <span aria-hidden="true" className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${ring}`}>
      <svg viewBox="0 0 24 24" className="draw-check h-3.5 w-3.5" fill="none" style={{ '--d': `${delay}ms` } as React.CSSProperties}><path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
  const polygonPattern = { backgroundImage: 'linear-gradient(30deg, rgba(255,255,255,.14) 1px, transparent 1px), linear-gradient(150deg, rgba(255,255,255,.14) 1px, transparent 1px)', backgroundSize: '46px 46px' } as React.CSSProperties;
  return (
    <section id="journey" ref={sectionRef} className={`relative overflow-x-clip bg-[linear-gradient(180deg,#FDF9F0_0%,#F6F3E4_42%,#EAF4EC_100%)] text-[#0E2E1F] ${visible ? 'journey-visible' : ''}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'repeating-radial-gradient(circle at 92% 4%, rgba(26,122,74,0.07) 0 1px, transparent 1px 84px), repeating-radial-gradient(circle at 4% 96%, rgba(201,162,39,0.08) 0 1px, transparent 1px 96px)' }} />
      <svg aria-hidden="true" viewBox="0 0 400 300" className="pointer-events-none absolute -right-14 top-24 hidden h-64 w-80 opacity-[0.16] md:block" fill="none" stroke="#1A7A4A" strokeWidth="1.5"><polygon points="40,30 170,18 210,110 120,160 30,120" /><polygon points="170,18 320,30 350,120 210,110" /><polygon points="120,160 210,110 260,220 150,250 60,210" /></svg>
      <svg aria-hidden="true" viewBox="0 0 300 220" className="pointer-events-none absolute -left-16 bottom-40 hidden h-52 w-72 opacity-[0.14] md:block" fill="none" stroke="#C2410C" strokeWidth="1.5"><polygon points="30,40 150,25 190,110 100,160 20,120" /><polygon points="100,160 190,110 230,190 120,205" /></svg>
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="journey-reveal max-w-3xl">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-[#1A7A4A]/25 bg-white/70 px-4 py-2 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#1A7A4A] shadow-[0_8px_20px_rgba(14,46,31,0.08)] backdrop-blur-md"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#F2C94C] shadow-[0_0_10px_rgba(242,201,76,0.9)]" />How it works</p>
          <h2 className="font-display mt-5 text-[clamp(2.1rem,5.5vw,3.6rem)] font-semibold leading-[1.04]">Four steps, <em className="bg-[linear-gradient(100deg,#1A7A4A_10%,#2E9E5B_45%,#C9A227_95%)] bg-clip-text italic text-transparent">one agent beside you</em>.</h2>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#344A3E] sm:text-[17.5px]">From the first meeting to the final sale, you are not walking alone.</p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0E2E1F] px-4 py-2 text-[13px] font-extrabold text-[#FDF6E3] shadow-[0_10px_24px_rgba(14,46,31,0.25)]"><RefreshCcw size={15} aria-hidden="true" className="text-[#F2C94C]" />Tap a card to flip it and read more.</p>
        </div>
        <div className="relative mt-10">
          <svg aria-hidden="true" viewBox="0 0 1000 760" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" fill="none">
            <path className="route-line" d="M120,90 C420,10 620,180 880,110 C1080,60 1060,330 760,380 C460,430 240,330 130,470 C30,600 320,700 560,650 C760,610 840,690 920,640" stroke="#C9A227" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
            {[[120, 90, '#1A7A4A'], [880, 110, '#0F766E'], [130, 470, '#D97706'], [920, 640, '#C2410C']].map(([cx, cy, fill], i) => <circle key={i} className="route-dot" cx={cx as number} cy={cy as number} r="7" fill={fill as string} stroke="#FBF6EC" strokeWidth="2.5" style={{ animationDelay: `${i * 0.55}s` }} />)}
          </svg>
          <ol className="relative grid gap-5 md:grid-cols-2">
            {steps.map((step, i) => {
              const isFlipped = flipped === i;
              return (
                <li key={step.n} className="journey-reveal flip-scene" style={{ '--d': `${i * 130}ms` } as React.CSSProperties}>
                  <button
                    type="button"
                    aria-pressed={isFlipped}
                    aria-label={isFlipped ? `Step ${step.n} ${step.title}, tap to flip back` : `Step ${step.n} ${step.title}, tap to read`}
                    onClick={() => { if (pinned === i) { setPinned(null); setFlipped(null); } else { setPinned(i); setFlipped(i); } }}
                    onMouseEnter={() => { if (finePointer()) setFlipped(i); }}
                    onMouseLeave={() => { if (finePointer() && pinned !== i) setFlipped(null); }}
                    className="flip-btn block h-full min-h-[510px] w-full rounded-[1.6rem] text-left focus-visible:outline-none sm:min-h-[450px] lg:min-h-[430px]"
                  >
                    <span className={`flip-inner relative block h-full min-h-[510px] w-full sm:min-h-[450px] lg:min-h-[430px] ${isFlipped ? 'is-flipped' : ''}`}>
                      <span className="flip-face absolute inset-0 flex flex-col overflow-hidden rounded-[1.6rem] bg-[linear-gradient(160deg,#FFFFFF_0%,#FDF9F0_100%)] p-6 shadow-[0_22px_48px_rgba(14,46,31,0.14)] ring-1 ring-[#0E2E1F]/10 sm:p-8">
                        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ background: step.grad }} />
                        <span aria-hidden="true" className="font-display pointer-events-none absolute -right-3 -top-6 select-none text-[170px] font-bold leading-none" style={{ color: step.tint }}>{step.n}</span>
                        <span className="relative flex items-center gap-3.5">
                          <span className="font-display grid h-14 w-14 shrink-0 place-items-center rounded-full text-[26px] font-bold text-white shadow-[0_12px_26px_rgba(14,46,31,0.25)] ring-4 ring-white" style={{ background: step.grad }}>{step.n}</span>
                          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full" style={{ background: step.tint, color: step.accent }}><step.Icon size={23} strokeWidth={2.2} aria-hidden="true" /></span>
                        </span>
                        <span className="font-display relative mt-9 block text-[clamp(1.7rem,4vw,2.2rem)] font-semibold leading-tight">{step.title}</span>
                        <span className="font-display relative mt-3 block text-[18px] italic leading-snug" style={{ color: step.accent }}>{step.teaser}</span>
                        <span className="relative mt-auto inline-flex items-center gap-2 self-start rounded-full px-4 py-2.5 text-[13.5px] font-extrabold text-white shadow-[0_10px_22px_rgba(14,46,31,0.22)]" style={{ background: step.grad }}><RefreshCcw size={15} aria-hidden="true" />Tap to read</span>
                      </span>
                      <span className="flip-face flip-back absolute inset-0 flex flex-col overflow-hidden rounded-[1.6rem] p-6 text-[#FBF6EC] shadow-[0_26px_54px_rgba(14,46,31,0.30)] ring-1 ring-white/20 sm:p-8" style={{ background: step.back }}>
                        <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60" style={polygonPattern} />
                        <span aria-hidden="true" className="font-display pointer-events-none absolute -right-3 -top-6 select-none text-[150px] font-bold leading-none text-white/10">{step.n}</span>
                        <span className="relative flex items-center gap-3">
                          <span className="font-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F2C94C] text-[19px] font-bold text-[#0E2E1F] ring-4 ring-white/25">{step.n}</span>
                          <span className="font-display text-[clamp(1.35rem,3.4vw,1.7rem)] font-semibold leading-tight">{step.title}</span>
                        </span>
                        <span className="relative mt-5 block text-[15.5px] leading-[1.68] text-[#FDF6E3]">
                          {step.segments.map((seg: { t: string; hl?: boolean }, si) => seg.hl
                            ? <strong key={si} className="rounded-md bg-[#F2C94C] px-1.5 py-0.5 font-extrabold text-[#0E2E1F]">{seg.t}</strong>
                            : <span key={si}>{seg.t}</span>)}
                        </span>
                        <span className="relative mt-auto flex flex-wrap gap-2 pt-6">
                          {step.chips.map(chip => <span key={chip} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[12.5px] font-extrabold text-white ring-1 ring-white/30 backdrop-blur-sm"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#F2C94C]" />{chip}</span>)}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="journey-reveal mt-14 flex items-center gap-4" style={{ '--d': '120ms' } as React.CSSProperties}>
          <span aria-hidden="true" className="h-px flex-1 bg-[linear-gradient(90deg,transparent,#C9A227)]" />
          <p className="inline-flex items-center gap-2 rounded-full border border-[#C9A227]/50 bg-white/70 px-4 py-2 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#7C4A03] backdrop-blur-md"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#1A7A4A]" />Choose your path</p>
          <span aria-hidden="true" className="h-px flex-1 bg-[linear-gradient(90deg,#C9A227,transparent)]" />
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <article className="path-card journey-reveal relative flex flex-col overflow-hidden rounded-[1.6rem] bg-[linear-gradient(155deg,#081F13_0%,#0E2E1F_48%,#1A7A4A_100%)] p-6 text-[#FBF6EC] shadow-[0_30px_60px_rgba(8,31,19,0.35)] ring-1 ring-[#F2C94C]/30 hover:shadow-[0_38px_72px_rgba(8,31,19,0.42)] sm:p-8" style={{ '--d': '200ms' } as React.CSSProperties}>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50" style={polygonPattern} />
            <div className="relative flex items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-[#F2C94C] bg-white/10 text-[#F2C94C] shadow-[0_0_0_5px_rgba(242,201,76,0.15)]"><Sprout size={26} strokeWidth={2.1} aria-hidden="true" /></span>
              <h2 className="font-display text-[clamp(1.8rem,4vw,2.4rem)] font-semibold leading-tight">For Farmers</h2>
            </div>
            <ul className="relative mt-6 flex-1 space-y-3.5 text-[16px] leading-relaxed text-[#EAF4EC]">
              <li className="flex gap-3">{drawCheck(350, 'bg-[#F2C94C]', '#0E2E1F')}<span>A local agent who knows your name.</span></li>
              <li className="flex gap-3">{drawCheck(500, 'bg-[#F2C94C]', '#0E2E1F')}<span>Help that fits your crop and season.</span></li>
              <li className="flex gap-3">{drawCheck(650, 'bg-[#F2C94C]', '#0E2E1F')}<span>A farm record that proves your production to buyers.</span></li>
              <li className="flex gap-3">{drawCheck(800, 'bg-[#F2C94C]', '#0E2E1F')}<span><span className="mr-1 inline-block rounded-full bg-[#F2C94C] px-2.5 py-0.5 font-extrabold text-[#0E2E1F]">95%</span> of your sale stays with you.</span></li>
            </ul>
            <button type="button" onClick={onApplyFarmer} className="hero-shine relative mt-8 inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#F2C94C,#E8A33D)] px-8 py-4 text-[16px] font-extrabold text-[#0E2E1F] shadow-[0_16px_34px_rgba(242,201,76,0.35)] transition duration-300 hover:-translate-y-0.5 active:scale-[0.98] sm:w-auto sm:self-start">Apply as Farmer<ArrowRight size={18} aria-hidden="true" /></button>
          </article>
          <article className="path-card path-card-agent journey-reveal relative flex flex-col overflow-hidden rounded-[1.6rem] bg-[linear-gradient(155deg,#F7C948_0%,#E8A33D_42%,#C2410C_100%)] p-6 text-[#FFF7E6] shadow-[0_30px_60px_rgba(160,90,30,0.35)] ring-1 ring-white/40 hover:shadow-[0_38px_72px_rgba(160,90,30,0.42)] sm:p-8" style={{ '--d': '320ms' } as React.CSSProperties}>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50" style={polygonPattern} />
            <div className="relative flex items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-[#FFF7E6] bg-white/20 text-[#FFF7E6] shadow-[0_0_0_5px_rgba(255,247,230,0.20)]"><MessageSquare size={25} strokeWidth={2.1} aria-hidden="true" /></span>
              <h2 className="font-display text-[clamp(1.8rem,4vw,2.4rem)] font-semibold leading-tight drop-shadow-[0_1px_2px_rgba(92,52,16,0.45)]">For Agents</h2>
            </div>
            <ul className="relative mt-6 flex-1 space-y-3.5 text-[16px] font-semibold leading-relaxed text-[#FFF7E6] [text-shadow:0_1px_2px_rgba(92,52,16,0.35)]">
              <li className="flex gap-3">{drawCheck(450, 'bg-[#FFF7E6]', '#9A3412')}<span>Work in your own community through WhatsApp.</span></li>
              <li className="flex gap-3">{drawCheck(600, 'bg-[#FFF7E6]', '#9A3412')}<span>Your own Agent ID and farmer list.</span></li>
              <li className="flex gap-3">{drawCheck(750, 'bg-[#FFF7E6]', '#9A3412')}<span>Record visits and harvests that buyers and government can trust.</span></li>
            </ul>
            <button type="button" onClick={onApplyAgent} className="hero-shine relative mt-8 inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-[#FFF7E6] px-8 py-4 text-[16px] font-extrabold text-[#9A3412] shadow-[0_16px_34px_rgba(92,52,16,0.35)] transition duration-300 hover:-translate-y-0.5 hover:bg-white active:scale-[0.98] sm:w-auto sm:self-start">Apply as Agent<ArrowRight size={18} aria-hidden="true" /></button>
          </article>
        </div>
      </div>
    </section>
  );
}

type FaqCatKey = 'farmers' | 'tech' | 'trace' | 'gov';
const FAQ_CATEGORIES: { key: FaqCatKey; label: string; bar: string; chipBg: string; chipText: string; hlBg: string }[] = [
  { key: 'farmers', label: 'Farmers and Agents', bar: '#1A7A4A', chipBg: '#E4F3E8', chipText: '#14532D', hlBg: '#D9EEDD' },
  { key: 'tech', label: 'Technology and Trust', bar: '#0F766E', chipBg: '#DDF2EF', chipText: '#083F3A', hlBg: '#CFECE8' },
  { key: 'trace', label: 'Traceability', bar: '#D99A16', chipBg: '#FBEDD2', chipText: '#7C4A03', hlBg: '#FBE3AC' },
  { key: 'gov', label: 'Government and Partners', bar: '#C2410C', chipBg: '#FBE7D8', chipText: '#7C2D12', hlBg: '#FADBC4' },
];
type FaqSeg = { t: string; hl?: boolean };
const PLAIN_TALK_FAQS: { cat: FaqCatKey; q: string; a: FaqSeg[] }[] = [
  { cat: 'farmers', q: 'Who can join FAaaS?', a: [{ t: 'For now, rice and cassava farmers in Ikwuano, and local people who want to work as field agents in their own community. FAaaS is for every farmer, but we are ' }, { t: 'starting small so we can do it well', hl: true }, { t: '.' }] },
  { cat: 'farmers', q: 'What does it cost?', a: [{ t: 'Joining is free. When your harvest is sold through the record, you ' }, { t: 'keep 95% of the sale', hl: true }, { t: '. ' }, { t: 'No sale, no fee', hl: true }, { t: '.' }] },
  { cat: 'farmers', q: 'What does the local agent actually do?', a: [{ t: 'Your agent ' }, { t: 'knows your name', hl: true }, { t: ', walks your farm with you, confirms the farm plot on the ground, reads the agreement aloud, visits during the season, and records your harvest. The agent is a person from your community, ' }, { t: 'not a stranger from far away', hl: true }, { t: '.' }] },
  { cat: 'farmers', q: 'Do I need a smartphone or NIN?', a: [{ t: 'You do not need a smartphone', hl: true }, { t: '. Your agent works through WhatsApp and keeps the record for you. If a government program later needs NIN for a specific support, your agent will ' }, { t: 'explain it clearly before anything is collected', hl: true }, { t: '.' }] },
  { cat: 'farmers', q: 'I am outside Ikwuano. Can I join?', a: [{ t: 'Not yet for the pilot. Join the waitlist for your LGA and we will tell you when the program reaches you. ' }, { t: 'We would rather reach you properly than promise and disappear', hl: true }, { t: '.' }] },
  { cat: 'farmers', q: 'How do agents work day to day?', a: [{ t: 'Agents work through WhatsApp, ' }, { t: 'no dashboard login needed', hl: true }, { t: '. They see ' }, { t: 'only tasks in the community they registered to work in', hl: true }, { t: ', visit farmers, confirm plots and harvests, and send updates that HQ can check.' }] },
  { cat: 'tech', q: 'What is the BLE community device?', a: [{ t: 'It is a small low-energy Bluetooth device placed at an agreed community point, such as a collection point. When the agent\u2019s phone is near it during a visit or delivery, it helps ' }, { t: 'confirm that the work happened there', hl: true }, { t: '. It ' }, { t: 'does not follow the farmer around all day', hl: true }, { t: '.' }] },
  { cat: 'tech', q: 'What is your image segmentation model?', a: [{ t: 'It is our model that reads satellite images and separates the land into cropland, grassland, trees and tall vegetation, built-up areas, bare ground, and water. From that, it ' }, { t: 'draws a farm plot as a polygon shape', hl: true }, { t: '. Think of it as a ' }, { t: 'map that can see farm boundaries', hl: true }, { t: '.' }] },
  { cat: 'tech', q: 'Does the model replace the agent?', a: [{ t: 'No. ' }, { t: 'The model points, the agent confirms, and HQ decides with evidence', hl: true }, { t: '. A picture from the sky cannot shake your hand or hear your side of the story.' }] },
  { cat: 'tech', q: 'Can a satellite image alone decide a farmer\u2019s record or support?', a: [{ t: 'No. ' }, { t: 'A satellite image alone never decides', hl: true }, { t: '. The agent must walk the farm, the farmer must agree, and the record must be ' }, { t: 'checked on the ground', hl: true }, { t: ' before it counts.' }] },
  { cat: 'tech', q: 'Does this record guarantee support or a better buyer?', a: [{ t: 'No record can guarantee that, and ' }, { t: 'anybody who promises you that is not being plain', hl: true }, { t: '. What the record does is ' }, { t: 'prove your farm, your work, and your harvest', hl: true }, { t: ', so support and buyers can trust you faster.' }] },
  { cat: 'trace', q: 'How do we know where produce came from?', a: [{ t: 'Every harvest is recorded against the farm plot record, the ' }, { t: 'Plot Passport', hl: true }, { t: '. So each bag can be ' }, { t: 'traced back to the plot', hl: true }, { t: ', the farmer, the agent, and the harvest date.' }] },
  { cat: 'trace', q: 'How does traceability work, step by step?', a: [{ t: 'The plot is mapped and confirmed, visits are recorded in the season, harvest is weighed and recorded against that plot, and the bags carry a ' }, { t: 'batch record', hl: true }, { t: '. When the buyer receives the bags, the ' }, { t: 'story of the farm travels with them', hl: true }, { t: '.' }] },
  { cat: 'trace', q: 'If produce from many farms is brought together, is the origin lost?', a: [{ t: 'No. When bags are brought together, the batch record ' }, { t: 'keeps the list of source farms inside it', hl: true }, { t: '. ' }, { t: 'Mixing the produce does not erase where each part came from', hl: true }, { t: '.' }] },
  { cat: 'trace', q: 'Can a buyer check the origin before paying?', a: [{ t: 'Yes. The buyer can see the ' }, { t: 'batch summary', hl: true }, { t: ': crop, community, harvest date, quantity, and the agent and HQ checks behind it. The farmer\u2019s ' }, { t: 'private details stay protected', hl: true }, { t: '.' }] },
  { cat: 'trace', q: 'What if a record is wrong or a farmer disagrees?', a: [{ t: 'The farmer can challenge it through the agent. HQ reviews the plot record, visit history, and harvest record, corrects what is wrong, and the ' }, { t: 'correction itself is recorded', hl: true }, { t: '. ' }, { t: 'Nothing is quietly erased', hl: true }, { t: '.' }] },
  { cat: 'gov', q: 'How can a local government partner with FAaaS?', a: [{ t: 'We start with the LGA leadership and community entry, agree the target communities and crops, and work with a ' }, { t: 'named liaison from the LGA', hl: true }, { t: '. FAaaS brings field agents, farm plot records, and clear progress reports. The LGA brings ' }, { t: 'community trust and local coordination', hl: true }, { t: '.' }] },
  { cat: 'gov', q: 'What role can ministries and agencies play?', a: [{ t: 'The Ministry of Agriculture can guide extension, inputs, and farmer programs. The Ministry of Lands can align farm mapping with land-use planning. Agencies for statistics, rural development, and investment can use the verified records to plan and measure. FAaaS supplies the ' }, { t: 'ground-checked evidence', hl: true }, { t: '.' }] },
  { cat: 'gov', q: 'Does partnership mean government owns the farmer\u2019s data?', a: [{ t: 'No. The farmer agrees to the record, and ' }, { t: 'access is by role and purpose', hl: true }, { t: '. Partners normally see ' }, { t: 'combined reports for an area', hl: true }, { t: ', not a farmer\u2019s private details, unless there is a clear agreed reason.' }] },
  { cat: 'gov', q: 'Can FAaaS help stop duplicate or ghost beneficiaries?', a: [{ t: 'It helps a lot. Each farmer is under a named agent, each plot has ' }, { t: 'one Plot Passport', hl: true }, { t: ', and support can be checked against real visits and real harvests. ' }, { t: 'Duplicate records are flagged for review', hl: true }, { t: ' instead of quietly passing.' }] },
  { cat: 'gov', q: 'What reports can a ministry or LGA see?', a: [{ t: 'Hectares mapped and checked by clan and community, farm plot records completed, agent visits done, harvest bags traced, and waitlist demand by LGA. Reports show ' }, { t: 'progress that can be verified, not just numbers on paper', hl: true }, { t: '.' }] },
  { cat: 'gov', q: 'How does a partnership start?', a: [{ t: 'With a short meeting, a clear pilot scope, community sensitization, and a ' }, { t: 'simple data-sharing agreement', hl: true }, { t: '. Then agents are trained, farmers are onboarded, and ' }, { t: 'both sides review the same numbers together', hl: true }, { t: '.' }] },
];
function PlainTalkFaqSection({ onApplyFarmer, onApplyAgent }: { onApplyFarmer: () => void; onApplyAgent: () => void }) {
  const [category, setCategory] = useState<'all' | FaqCatKey>('all');
  const [query, setQuery] = useState('');
  const [openQ, setOpenQ] = useState<number | null>(0);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setVisible(true); io.disconnect(); } }, { threshold: 0.04 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const catOf = (key: FaqCatKey) => FAQ_CATEGORIES.find(c => c.key === key) || FAQ_CATEGORIES[0];
  const matches = (item: (typeof PLAIN_TALK_FAQS)[number], cat: 'all' | FaqCatKey, q: string) => {
    if (cat !== 'all' && item.cat !== cat) return false;
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    const hay = `${item.q} ${item.a.map(s => s.t).join('')} ${catOf(item.cat).label}`.toLowerCase();
    return needle.split(/\s+/).every(word => hay.includes(word));
  };
  const filtered = PLAIN_TALK_FAQS.map((item, i) => ({ item, i })).filter(({ item }) => matches(item, category, query));
  function pickCategory(cat: 'all' | FaqCatKey) {
    setCategory(cat);
    const first = PLAIN_TALK_FAQS.findIndex(item => matches(item, cat, query));
    setOpenQ(first >= 0 ? first : null);
  }
  function onSearch(value: string) {
    setQuery(value);
    if (value.trim()) {
      const list = PLAIN_TALK_FAQS.map((item, i) => ({ item, i })).filter(({ item }) => matches(item, category, value));
      if (list.length && !list.some(({ i }) => i === openQ)) setOpenQ(list[0].i);
    }
  }
  const filterButtons: { key: 'all' | FaqCatKey; label: string; count: number }[] = [
    { key: 'all', label: 'All questions', count: PLAIN_TALK_FAQS.length },
    ...FAQ_CATEGORIES.map(c => ({ key: c.key as 'all' | FaqCatKey, label: c.label, count: PLAIN_TALK_FAQS.filter(f => f.cat === c.key).length })),
  ];
  return (
    <section id="faq" ref={sectionRef} className={`relative overflow-x-clip text-[#0E2E1F] ${visible ? 'faq-visible' : ''}`} style={{ background: 'radial-gradient(rgba(26,122,74,0.13) 1.2px, transparent 1.3px) 0 0 / 26px 26px, repeating-radial-gradient(circle at 96% 2%, rgba(201,162,39,0.10) 0 1px, transparent 1px 88px), repeating-radial-gradient(circle at 2% 98%, rgba(26,122,74,0.09) 0 1px, transparent 1px 96px), linear-gradient(180deg,#FDF9F0 0%,#FBF6EC 55%,#F3EEDF 100%)' }}>
      <svg aria-hidden="true" viewBox="0 0 400 300" className="pointer-events-none absolute -left-16 top-36 hidden h-64 w-80 opacity-[0.14] md:block" fill="none" stroke="#1A7A4A" strokeWidth="1.5"><polygon points="40,30 170,18 210,110 120,160 30,120" /><polygon points="170,18 320,30 350,120 210,110" /><polygon points="120,160 210,110 260,220 150,250 60,210" /></svg>
      <svg aria-hidden="true" viewBox="0 0 300 220" className="pointer-events-none absolute -right-14 bottom-32 hidden h-52 w-72 opacity-[0.13] md:block" fill="none" stroke="#C2410C" strokeWidth="1.5"><polygon points="30,40 150,25 190,110 100,160 20,120" /><polygon points="100,160 190,110 230,190 120,205" /></svg>
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="faq-reveal max-w-3xl">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-[#1A7A4A]/25 bg-white/70 px-4 py-2 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#1A7A4A] shadow-[0_8px_20px_rgba(14,46,31,0.08)] backdrop-blur-md"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#F2C94C] shadow-[0_0_10px_rgba(242,201,76,0.9)]" />Plain talk, no big grammar</p>
          <h2 className="font-display mt-5 text-[clamp(2.2rem,5.5vw,3.8rem)] font-semibold leading-[1.04]">Questions, <em className="bg-[linear-gradient(100deg,#1A7A4A_10%,#2E9E5B_45%,#C9A227_95%)] bg-clip-text italic text-transparent">answered plainly</em>.</h2>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#344A3E] sm:text-[17.5px]">Farmers, agents, buyers, and government partners all ask us these. Here are the clear answers.</p>
        </div>
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[370px_minmax(0,1fr)] lg:gap-8">
          <div className="faq-reveal relative min-w-0 overflow-hidden rounded-[1.6rem] bg-[linear-gradient(160deg,#081F13_0%,#0E2E1F_52%,#14532D_100%)] p-6 text-[#FBF6EC] shadow-[0_30px_60px_rgba(8,31,19,0.35)] ring-1 ring-[#F2C94C]/30 sm:p-7 lg:sticky lg:top-28" style={{ '--d': '120ms' } as React.CSSProperties}>
            <span aria-hidden="true" className="font-display pointer-events-none absolute -right-4 -top-10 select-none text-[210px] font-bold leading-none text-white/[0.07]">?</span>
            <span aria-hidden="true" className="font-display pointer-events-none absolute -left-6 bottom-16 select-none text-[120px] font-bold leading-none text-white/[0.05]">?</span>
            <div className="relative">
              <div className="relative max-w-[17rem] rounded-[1.3rem] rounded-bl-md bg-[#FDF6E3] px-5 py-4 shadow-[0_16px_34px_rgba(5,22,14,0.35)]">
                <p className="font-display text-[19px] font-semibold italic leading-snug text-[#0E2E1F]">Ask me anything. I will answer you plainly.</p>
                <span aria-hidden="true" className="absolute -bottom-2 left-7 h-5 w-5 rotate-45 rounded-[4px] bg-[#FDF6E3]" />
              </div>
              <label htmlFor="faq-search" className="mt-8 block text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#F2C94C]">Search questions</label>
              <div className="relative mt-2">
                <Search size={19} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#5A6E63]" />
                <input id="faq-search" type="search" value={query} onChange={e => onSearch(e.target.value)} placeholder="Try “buyer”, “NIN”, “ministry” …" className="w-full rounded-full border border-white/25 bg-white py-3.5 pl-11 pr-11 text-[15.5px] font-semibold text-[#0E2E1F] shadow-[inset_0_2px_8px_rgba(14,46,31,0.08)] placeholder:font-medium placeholder:text-[#8A9A90]" />
                {query && <button type="button" onClick={() => onSearch('')} aria-label="Clear search" className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-[#EEF2EF] text-[#344A3E] transition hover:bg-[#E4F3E8] active:scale-95"><X size={16} aria-hidden="true" /></button>}
              </div>
              <div role="group" aria-label="Filter questions by category" className="no-scrollbar -mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
                {filterButtons.map(btn => {
                  const active = category === btn.key;
                  return (
                    <button key={btn.key} type="button" aria-pressed={active} onClick={() => pickCategory(btn.key)} className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-3 text-[14px] font-extrabold transition duration-300 active:scale-[0.98] lg:w-full lg:justify-between lg:rounded-2xl ${active ? 'bg-[linear-gradient(135deg,#F2C94C,#E8A33D)] text-[#0E2E1F] shadow-[0_12px_26px_rgba(242,201,76,0.35)]' : 'bg-white/10 text-[#EAF4EC] ring-1 ring-white/20 backdrop-blur-sm hover:bg-white/20'}`}>
                      <span className="inline-flex items-center gap-2.5">{btn.key !== 'all' && <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/40" style={{ background: catOf(btn.key as FaqCatKey).bar }} />}{btn.label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[12px] font-extrabold ${active ? 'bg-[#0E2E1F] text-[#F2C94C]' : 'bg-white/15 text-[#DCE9DF]'}`}>{btn.count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div key={category} className="min-w-0">
            {filtered.length === 0 ? (
              <div className="faq-card rounded-[1.4rem] bg-white/80 px-6 py-12 text-center shadow-[0_18px_40px_rgba(14,46,31,0.10)] ring-1 ring-[#0E2E1F]/10 backdrop-blur-md">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FBEDD2] text-[#B45309]"><Search size={24} aria-hidden="true" /></span>
                <p className="font-display mx-auto mt-4 max-w-sm text-[20px] font-semibold leading-snug">No question matches that word yet. Try another word.</p>
                <button type="button" onClick={() => { setQuery(''); pickCategory('all'); }} className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0E2E1F] px-6 py-3 text-[14.5px] font-extrabold text-[#FDF6E3] shadow-[0_12px_26px_rgba(14,46,31,0.28)] transition hover:-translate-y-0.5 active:scale-[0.98]">Show all questions<ArrowRight size={16} aria-hidden="true" className="text-[#F2C94C]" /></button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filtered.map(({ item, i }, idx) => {
                  const cat = catOf(item.cat);
                  const open = openQ === i;
                  return (
                    <article key={item.q} className={`faq-card relative overflow-hidden rounded-[1.35rem] bg-white/85 backdrop-blur-md transition-shadow duration-300 ${open ? 'shadow-[0_24px_48px_rgba(14,46,31,0.16)] ring-2' : 'shadow-[0_12px_30px_rgba(14,46,31,0.08)] ring-1 ring-[#0E2E1F]/10 hover:shadow-[0_18px_38px_rgba(14,46,31,0.13)]'}`} style={{ animationDelay: `${Math.min(idx, 8) * 45}ms`, ...(open ? { ['--tw-ring-color' as string]: `${cat.bar}66` } : {}) }}>
                      <span aria-hidden="true" className="absolute inset-y-0 left-0 transition-all duration-300" style={{ width: open ? 7 : 5, background: `linear-gradient(180deg, ${cat.bar}, ${cat.bar}B3)` }} />
                      <h3>
                        <button type="button" aria-expanded={open} aria-controls={`faq-answer-${i}`} id={`faq-button-${i}`} onClick={() => setOpenQ(open ? null : i)} className="flex w-full items-start gap-3.5 py-5 pl-6 pr-5 text-left sm:gap-4 sm:pl-7">
                          <span aria-hidden="true" className="font-display mt-0.5 shrink-0 text-[14px] font-bold italic" style={{ color: cat.bar }}>Q{String(i + 1).padStart(2, '0')}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[16.5px] font-extrabold leading-snug [overflow-wrap:anywhere]">{item.q}</span>
                            <span className="mt-2 inline-block rounded-full px-2.5 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.08em]" style={{ background: cat.chipBg, color: cat.chipText }}>{cat.label}</span>
                          </span>
                          <span aria-hidden="true" className="relative mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-300" style={{ background: open ? cat.bar : cat.chipBg }}>
                            <span className="absolute h-[2.5px] w-4 rounded-full transition-colors duration-300" style={{ background: open ? '#FFFFFF' : cat.chipText }} />
                            <span className="absolute h-[2.5px] w-4 rounded-full transition-all duration-300" style={{ background: open ? '#FFFFFF' : cat.chipText, transform: open ? 'rotate(0deg)' : 'rotate(90deg)', opacity: open ? 0 : 1 }} />
                          </span>
                        </button>
                      </h3>
                      <div id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-button-${i}`} className="faq-answer" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
                        <div className="min-h-0 overflow-hidden">
                          <p className="pb-6 pl-6 pr-5 text-[15.5px] leading-[1.68] text-[#344A3E] sm:pl-[4.4rem] sm:pr-8">
                            {item.a.map((seg, si) => seg.hl
                              ? <strong key={si} className="rounded-md px-1 py-0.5 font-extrabold text-[#0E2E1F]" style={{ background: cat.hlBg }}>{seg.t}</strong>
                              : <span key={si}>{seg.t}</span>)}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div className="faq-reveal mt-8 flex flex-col items-stretch gap-4 rounded-[1.6rem] bg-[linear-gradient(135deg,#FFF3C4,#FBE7B8)] px-6 py-6 shadow-[0_20px_44px_rgba(160,110,30,0.20)] ring-1 ring-[#E8C86A]/70 sm:px-8 lg:flex-row lg:items-center" style={{ '--d': '160ms' } as React.CSSProperties}>
          <p className="flex-1 text-[16px] font-bold leading-relaxed text-[#4A3410]">Still not clear? Your local agent can explain it face to face, in English, Igbo, or Pidgin.</p>
          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
            <button type="button" onClick={onApplyFarmer} className="hero-shine inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#0E2E1F] px-6 py-3 text-[15px] font-extrabold text-[#FDF6E3] shadow-[0_14px_30px_rgba(14,46,31,0.30)] transition duration-300 hover:-translate-y-0.5 active:scale-[0.98]"><Sprout size={17} aria-hidden="true" className="text-[#F2C94C]" />Apply as Farmer</button>
            <button type="button" onClick={onApplyAgent} className="hero-shine inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-extrabold text-[#9A3412] shadow-[0_14px_30px_rgba(160,90,30,0.22)] ring-1 ring-[#E8C86A] transition duration-300 hover:-translate-y-0.5 active:scale-[0.98]"><MessageSquare size={16} aria-hidden="true" />Apply as Agent</button>
          </div>
        </div>
      </div>
    </section>
  );
}
type GovLevelKey = 'ward' | 'lga' | 'state' | 'federal';
const GOV_LEVELS: { key: GovLevelKey; label: string; heading: string; intro: string; points: string[]; note: string }[] = [
  {
    key: 'ward', label: 'Ward', heading: 'Ward level: see every community, miss nobody',
    intro: 'Ward leaders can see, community by community, where farmers have been reached and where help is still needed.',
    points: [
      'Clear view of coverage: which farmers and plots have been visited, and which still need a visit.',
      'Follow-up is easy to spot, so no village or hamlet is quietly left behind.',
      'Fair inclusion across villages and hamlets, not only the places nearest the road.',
      'Each local agent is accountable for named farmers in their own community.',
    ],
    note: 'Ward users see progress and gaps for their area. Private farmer details stay limited to the role that needs them.',
  },
  {
    key: 'lga', label: 'LGA', heading: 'LGA level: a proud, provable Ikwuano name',
    intro: 'For the Mayor of Ikwuano and the LGA team, GreenScape turns field work into a record the whole LGA can stand behind.',
    points: [
      'A credible Ikwuano produce identity: buyers can be shown where a lot truly came from.',
      'Local agent jobs for people who live in the communities they serve.',
      'Fair visibility across Oboro, Ibere, Ariam/Usaka, and Oloko — no clan left in the dark.',
      'Pilot reporting by clan and community, and fast answers when a buyer asks where a lot came from.',
    ],
    note: 'When a buyer asks a hard question, the LGA answers with evidence, not guesswork.',
  },
  {
    key: 'state', label: 'State', heading: 'State level: plan with evidence you can defend',
    intro: 'Abia State ministries get ground-checked evidence for agriculture and land decisions.',
    points: [
      'Ministry of Agriculture: a verified farmer registry, crop-area evidence, better extension targeting, input accountability, and measurable reporting by LGA, clan, and community.',
      'Ministry of Lands: a living inventory of agricultural plots, cropland, and vegetation change to support land-use planning.',
      'Support can be aimed at real farms and real needs, and progress can be reported with confidence.',
    ],
    note: 'This complements official mapping and survey work. It does not replace legal title or cadastral survey.',
  },
  {
    key: 'federal', label: 'Federal', heading: 'Federal level: one clear picture, LGA by LGA',
    intro: 'Federal teams can compare progress across LGAs and states using the same simple evidence chain.',
    points: [
      'Comparable combined reporting across LGAs and states, built the same way everywhere.',
      'Better targeting of national agriculture and land programmes, so support reaches real farmers.',
      'Traceability evidence that strengthens food security planning and market confidence.',
      'A repeatable model that can grow carefully, one LGA at a time.',
    ],
    note: 'Federal reporting is combined totals by default — not farmer phone numbers or exact private plot details.',
  },
];
function GreenScapeGovSection() {
  const [active, setActive] = useState<GovLevelKey>('ward');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const level = GOV_LEVELS.find(l => l.key === active) || GOV_LEVELS[0];
  const chain = ['Farmer', 'Agent', 'Plot Passport', 'GreenScape evidence', 'Human review', 'Harvest lot', 'Buyer'];
  const questions = ['Who grew it?', 'Where was it grown?', 'Who verified the farm during the season?', 'Which plot did this exact lot come from?'];
  const indicators = ['Farmers onboarded by clan and community', 'Plot Passports completed', 'Verified hectares by crop', 'Analysis jobs reviewed', 'Low-confidence cases resolved by field visit', 'Lots traceable to their plot', 'Time taken to trace one lot'];
  function onTabKeyDown(e: React.KeyboardEvent) {
    const idx = GOV_LEVELS.findIndex(l => l.key === active);
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % GOV_LEVELS.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + GOV_LEVELS.length) % GOV_LEVELS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = GOV_LEVELS.length - 1;
    if (next >= 0) { e.preventDefault(); setActive(GOV_LEVELS[next].key); tabRefs.current[next]?.focus(); }
  }
  return (
    <section id="greenscape-government" className="relative overflow-x-clip bg-[radial-gradient(48rem_26rem_at_94%_-6%,rgba(242,201,76,0.18),transparent_60%),radial-gradient(42rem_24rem_at_-8%_40%,rgba(26,122,74,0.12),transparent_58%),linear-gradient(180deg,#FDF9F0_0%,#F4F7EC_100%)] text-[#0E2E1F]">
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="font-display max-w-3xl text-[clamp(2rem,5.5vw,3.4rem)] font-semibold leading-[1.08]">GreenScape evidence for government, <em className="bg-[linear-gradient(100deg,#1A7A4A_10%,#2E9E5B_45%,#C9A227_95%)] bg-clip-text italic text-transparent">from ward to federal</em>.</h2>
        <p className="mt-4 max-w-3xl text-[16.5px] leading-relaxed text-[#344A3E] sm:text-[17.5px]">Good decisions need steady evidence. GreenScape links each farmer to a local agent, each plot to a Plot Passport, each imagery job to vegetation evidence, and each harvest lot back to its plot — so every level of government can plan, support, and report with confidence.</p>
        <ol aria-label="The evidence chain" className="mt-6 flex flex-wrap items-center gap-x-1.5 gap-y-2">
          {chain.map((step, i) => (
            <li key={step} className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-extrabold sm:text-[13.5px] ${step === 'GreenScape evidence' ? 'bg-[linear-gradient(120deg,#F2C94C,#E8A33D)] text-[#0E2E1F] shadow-[0_10px_22px_rgba(201,162,39,0.32)]' : 'border border-[#1A7A4A]/25 bg-white/75 text-[#14532D] shadow-[0_6px_16px_rgba(14,46,31,0.08)]'}`}>{step}</span>
              {i < chain.length - 1 && <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-[#C9A227]" />}
            </li>
          ))}
        </ol>
        <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 rounded-[1.6rem] bg-white/85 p-5 shadow-[0_20px_46px_rgba(14,46,31,0.10)] ring-1 ring-[#0E2E1F]/10 backdrop-blur-md sm:p-7">
            <div role="tablist" aria-label="Government level" onKeyDown={onTabKeyDown} className="grid grid-cols-4 gap-1.5 rounded-full bg-[#EAF2EA] p-1.5">
              {GOV_LEVELS.map((l, i) => (
                <button key={l.key} ref={el => { tabRefs.current[i] = el; }} type="button" role="tab" id={`gov-tab-${l.key}`} aria-selected={active === l.key} aria-controls={`gov-panel-${l.key}`} tabIndex={active === l.key ? 0 : -1} onClick={() => setActive(l.key)} className={`min-h-[48px] rounded-full px-2 py-2.5 text-[14.5px] font-extrabold transition duration-300 active:scale-[0.98] sm:text-[15.5px] ${active === l.key ? 'bg-[#0E2E1F] text-[#F2C94C] shadow-[0_10px_22px_rgba(14,46,31,0.28)]' : 'text-[#344A3E] hover:bg-white'}`}>{l.label}</button>
              ))}
            </div>
            <div key={level.key} role="tabpanel" id={`gov-panel-${level.key}`} aria-labelledby={`gov-tab-${level.key}`} className="gs-panel pt-6">
              <h3 className="font-display text-[clamp(1.45rem,3.6vw,1.9rem)] font-semibold leading-tight">{level.heading}</h3>
              <p className="mt-2.5 text-[16px] leading-relaxed text-[#344A3E]">{level.intro}</p>
              <ul className="mt-4 space-y-3">
                {level.points.map(point => (
                  <li key={point} className="flex gap-3 text-[15.5px] leading-relaxed text-[#24382E]"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1A7A4A] text-white"><Check size={14} strokeWidth={3.5} aria-hidden="true" /></span><span>{point}</span></li>
                ))}
              </ul>
              <p className="mt-5 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[15px] font-bold leading-relaxed text-[#4A3410]">{level.note}</p>
            </div>
          </div>
          <div className="grid gap-5">
            <div className="rounded-[1.6rem] bg-[linear-gradient(155deg,#081F13_0%,#0E2E1F_55%,#14532D_100%)] p-6 text-[#FBF6EC] shadow-[0_26px_52px_rgba(8,31,19,0.30)] ring-1 ring-[#F2C94C]/30">
              <h3 className="font-display text-[20px] font-semibold leading-snug">Four questions, answered with evidence</h3>
              <ol className="mt-4 space-y-3">
                {questions.map((q, i) => (
                  <li key={q} className="flex items-start gap-3 text-[15.5px] font-semibold leading-relaxed"><span aria-hidden="true" className="font-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#F2C94C] text-[14px] font-bold text-[#0E2E1F]">{i + 1}</span><span>{q}</span></li>
                ))}
              </ol>
              <p className="mt-4 border-t border-white/15 pt-4 text-[15px] leading-relaxed text-[#DCE9DF]">One rice lot, for example: instead of only saying “this rice came from Ikwuano”, HQ can show the full chain — farmer, agent, plot, evidence, harvest, lot, buyer.</p>
            </div>
            <div className="rounded-[1.6rem] bg-white/85 p-6 shadow-[0_18px_40px_rgba(14,46,31,0.10)] ring-1 ring-[#0E2E1F]/10 backdrop-blur-md">
              <h3 className="text-[16.5px] font-extrabold">How we keep it honest</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-[#344A3E]">GreenScape points, the agent confirms on the ground, and HQ decides with evidence. Imagery alone never decides land ownership, legal boundaries, a farmer&apos;s record, or exact yield. When grassland and cropland look alike and confidence is low, the case goes to human review and a field visit.</p>
            </div>
          </div>
        </div>
        <div className="mt-5 rounded-[1.6rem] bg-white/70 px-5 py-5 shadow-[0_14px_34px_rgba(14,46,31,0.08)] ring-1 ring-[#0E2E1F]/10 backdrop-blur-md sm:px-7">
          <p className="text-[16px] font-extrabold">What the Ikwuano pilot will measure</p>
          <ul aria-label="Pilot measures" className="mt-3 flex flex-wrap gap-2">
            {indicators.map(item => <li key={item} className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F2EB] px-3 py-1.5 text-[13.5px] font-bold text-[#14532D]"><span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9A227]" />{item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
export default function MetaPrototypeApp() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [now, setNow] = useState(() => new Date());
  const greeting = getGreeting(now);
  const currentDateTime = formatCurrentDateTime(now);
  const [menuOpen, setMenuOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState<PolicyKey | null>(null);
  const [recordsLoading, setRecordsLoading] = useState(true);
  const [recordsRetry, setRecordsRetry] = useState(0);
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const [menuGroup, setMenuGroup] = useState<string | null>('discover');
  const [activeSection, setActiveSection] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);
  useEffect(() => {
    if (view !== 'landing') return;
    const ids = ['journey', 'pilot', 'rice-roots-pilot', 'faq'];
    const onScroll = () => { let current = ''; for (const id of ids) { const el = document.getElementById(id); if (!el) continue; const r = el.getBoundingClientRect(); if (r.top <= 160 && r.bottom > 160) current = id; } setActiveSection(current); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [view]);
  useEffect(() => {
    if (view !== 'landing') return;
    const onScroll = () => { const doc = document.documentElement; const max = doc.scrollHeight - window.innerHeight; setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [view]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistName, setWaitlistName] = useState('');
  const [waitlistPhone, setWaitlistPhone] = useState('');
  const [waitlistLga, setWaitlistLga] = useState('');
  const [waitlistState, setWaitlistState] = useState('');
  const [waitlistCrop, setWaitlistCrop] = useState('Rice');
  const [waitlistCommunity, setWaitlistCommunity] = useState('');
  const [waitlistClan, setWaitlistClan] = useState('');
  const [waitlistWard, setWaitlistWard] = useState('');
  const [waitlistAutonomous, setWaitlistAutonomous] = useState('');
  const [waitlistVillage, setWaitlistVillage] = useState('');
  const [waitlistLanguage, setWaitlistLanguage] = useState('Igbo');
  const [waitlistFormSaved, setWaitlistFormSaved] = useState(false);
  const [waitlistSuccessName, setWaitlistSuccessName] = useState('');
  const [waitlistSuccessLga, setWaitlistSuccessLga] = useState('');
  const [waitlistEntries, setWaitlistEntries] = useState<Stored<WaitlistV>[]>(() => []);
  const [wizardLga, setWizardLga] = useState('');
  const [menuLga, setMenuLga] = useState('');
  const [menuState, setMenuState] = useState('');
  const [hqWaitlistOnly, setHqWaitlistOnly] = useState(false);
  const [appMenuOpen, setAppMenuOpen] = useState(false);
  const [headerCompact, setHeaderCompact] = useState(false);
  const [headerExpanded, setHeaderExpanded] = useState(() => typeof window !== 'undefined' ? window.innerWidth > 768 : false);
  const [openFaq, setOpenFaq] = useState(-1);
  const [appTab, setAppTab] = useState<'home' | 'farmers' | 'verify' | 'delivery' | 'payments' | 'programs' | 'tasks' | 'broadcast' | 'harvest' | 'complaints' | 'faq' | 'add' | 'journey' | 'aggregators' | 'insights' | 'record' | 'hq' | 'whatsapp' | 'whatsapp-setup' | 'agent-onboarding'>('home');
  const [agreements, setAgreements] = useState<Stored<AgreementV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleAgreements, 'sample-agreement') : []);
  const [hqTab, setHqTab] = useState<'overview' | 'agents' | 'farmers' | 'programs' | 'payments' | 'verification' | 'complaints' | 'reports' | 'settings' | 'tasks' | 'opportunities' | 'integrations'>('overview');
  const [agentMode, setAgentMode] = useState(false);
  const [showDemoData, setShowDemoData] = useState(false);
  const [hqTasksFilter, setHqTasksFilter] = useState<'All' | 'New Agents'>('All');
  const [hqSearch, setHqSearch] = useState('');
  const [hqCommunity, setHqCommunity] = useState('All');
  const [hqCrop, setHqCrop] = useState('All');
  const [hqAgreement, setHqAgreement] = useState('All');
  const [hqAddsFilter, setHqAddsFilter] = useState<'All' | 'Verified' | 'Pending' | 'Not registered' | 'Not found'>('All');
  const [hqHealthFilter, setHqHealthFilter] = useState<'All' | 'Healthy' | 'Growing' | 'Early-Weak' | 'Bare-Stressed' | 'No check'>('All');
  const [hqAfanFilter, setHqAfanFilter] = useState<'All' | 'Has AFAN ID' | 'No AFAN ID'>('All');
  const [addsTaskId, setAddsTaskId] = useState<string | null>(null);
  const [hqProgram, setHqProgram] = useState('All');
  const [hqRange, setHqRange] = useState('Season');
  const [hqReport, setHqReport] = useState<'none' | 'government' | 'investor'>('none');
  const [hqAgentName, setHqAgentName] = useState<string | null>(null);
  const [hqAgentFilter, setHqAgentFilter] = useState<string>('All');
  const [wizardAgentCustom, setWizardAgentCustom] = useState(false);
  const [hqAgentsList, setHqAgentsList] = useState<HqAgent[]>(DEMO_DATA_ENABLED ? hqAgents : []);
  // --- Agent onboarding (landing -> prototype, end-to-end) ---
  const agentDefaults: AgentOnboardingV = { name: '', agentId: '', phone: '', community: '', ward: '', clan: '', village: '', autonomousCommunity: '', lga: '', state: '', livesHere: 'Yes', hasPhone: 'Yes', canWalk: 'Yes', languages: ['Igbo'], guarantorName: '', guarantorPhone: '', agreementMethod: 'Verbal', joinedAt: 'Just joined' };
  const [joinedAgent, setJoinedAgent] = useState<AgentOnboardingV | null>(null);
  const [agentForm, setAgentForm] = useState<AgentOnboardingV>(agentDefaults);
  const [agentStep, setAgentStep] = useState(1);
  const [agentPin, setAgentPin] = useState('');
  const [agentPinConfirm, setAgentPinConfirm] = useState('');
  const [agentRead, setAgentRead] = useState(false);
  const [agentSigned, setAgentSigned] = useState(false);
  const [agentThumb, setAgentThumb] = useState(false);
  const [agentVerbal, setAgentVerbal] = useState(false);
  const agentInitials = joinedAgent ? joinedAgent.name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() : 'CO';
  const agentStarterTasks: { title: string; detail: string }[] = [];
  function buildAutoTasks(agent: AgentOnboardingV, agentId?: string): TaskV[] {
    const village = (agent as any).village || agent.community.trim() || 'Awomukwu';
    const community = village;
    const language = (agent.languages && agent.languages[0]) || 'Igbo';
    const languages = (agent.languages && agent.languages.length ? agent.languages.join(', ') : language);
    const base = { assignedAgent: agent.name, agentName: agent.name, agentId: agentId || '', ward: (agent as any).ward || '', clan: (agent as any).clan || '', village, autonomousCommunity: (agent as any).autonomousCommunity || '', state: 'Abia', lga: 'Ikwuano' } as const;
    const walkTask: TaskV = agent.canWalk === 'No'
      ? { title: `Phone-first: call farmers in ${village} to introduce FAaaS`, detail: `Phone-first because canWalk is No. Call farmers in ${village} (${(agent as any).autonomousCommunity || ''}) in ${languages} and introduce FAaaS.`, time: 'This week', group: 'Today', done: false, community, forAgent: agent.name, isAuto: true, ...base }
      : { title: `Walking visit in ${village} — meet farmers and walk one farm`, detail: `Walk in ${village}, ${agentLocationLine(agent as any)}. Meet farmers, walk one farm boundary and note tenure.`, time: 'This week', group: 'Today', done: false, community, forAgent: agent.name, isAuto: true, ...base };
    return [
      { title: `Introduce yourself to community / Eze contacts in ${village}, ${(agent as any).autonomousCommunity || ''}`, detail: `Introduce FAaaS to community / Eze contacts in ${village} — ${(agent as any).autonomousCommunity || ''}, ${(agent as any).clan || ''}, ${(agent as any).ward || ''}.`, time: 'Tomorrow', group: 'Today', done: false, community, forAgent: agent.name, isAuto: true, ...base },
      { title: `Verify / onboard farmers in ${village}, ${(agent as any).ward || ''}`, detail: `Verify and onboard farmers in ${village}, ${(agent as any).ward || ''} — full onboarding and agreement, in ${languages}.`, time: 'This week', group: 'Today', done: false, community, forAgent: agent.name, isAuto: true, ...base },
      { title: `Confirm farmer contacts in ${village} in ${languages}`, detail: `Confirm farmer contacts in ${village} in ${languages}. Record names, phones and language for each farmer.`, time: 'This week', group: 'Today', done: false, community, forAgent: agent.name, isAuto: true, ...base },
      walkTask,
    ];
  }
  const [hqTaskTitle, setHqTaskTitle] = useState('');
  const [hqTaskDetail, setHqTaskDetail] = useState('');
  const [hqTaskAgent, setHqTaskAgent] = useState('');
  async function createHqTaskForAgent() {
    const agent = hqAgentsList.find(a => a.name === hqTaskAgent);
    if (!agent) { setNotice('Choose an agent to assign this task to.'); return; }
    if (!hqTaskTitle.trim()) { setNotice('Enter a task title for HQ to assign.'); return; }
    const value: TaskV = { title: hqTaskTitle.trim(), detail: hqTaskDetail.trim() || `Assigned by HQ to ${agent.name}.`, time: 'This week', group: 'Today', done: false, community: agent.community, forAgent: agent.name, isAuto: false, assignedAgent: agent.name, agentName: agent.name, agentId: agent.agentId || '', ward: agent.ward || '', clan: agent.clan || '', village: agent.village || agent.community, autonomousCommunity: agent.autonomousCommunity || '', state: 'Abia', lga: 'Ikwuano' };
    setBusy(true);
    try { await createRow('tasks', value, `hq-task-${uid()}`); setTasks(prev => [{ id: uid(), value }, ...prev]); setHqTaskTitle(''); setHqTaskDetail(''); setNotice(`HQ assigned “${value.title}” to ${agent.name} only. It appears in HQ > Tasks and in that agent’s dashboard.`); } catch { setTasks(prev => [{ id: uid(), value }, ...prev]); setApiNotice('Saved data is unavailable right now. This HQ task is shown locally.'); } finally { setBusy(false); }
  }
  function joinAsAgent() {
    setAgentMode(true); setShowDemoData(false);
    if (joinedAgent) { setView('app'); setAppTab('agent-onboarding'); setAgentStep(0); setMenuOpen(false); setAppMenuOpen(false); window.scrollTo({ top: 0 }); return; }
    setAgentForm(agentDefaults); setAgentPin(''); setAgentPinConfirm(''); setAgentRead(false); setAgentSigned(false); setAgentThumb(false); setAgentVerbal(false); setAgentStep(1); setView('app'); setAppTab('agent-onboarding'); setMenuOpen(false); setAppMenuOpen(false); window.scrollTo({ top: 0 });
  }
  async function finishAgentOnboarding() {
    if (!agentForm.name.trim() || !agentForm.phone.trim()) { setNotice('Enter your full name and phone number.'); setAgentStep(1); return; }
    if (!agentForm.guarantorName.trim() || !agentForm.guarantorPhone.trim()) { setNotice('Fill in your guarantor.'); setAgentStep(3); return; }
    if (!agentRead) { setNotice('Tick “I have read it / Agent read it to me” before you agree.'); setAgentStep(4); return; }
    if (agentForm.agreementMethod === 'Written' && !agentSigned) { setNotice('Sign on screen before you agree.'); setAgentStep(4); return; }
    if (agentForm.agreementMethod === 'Thumbprint' && !agentThumb) { setNotice('Capture your thumbprint before you agree.'); setAgentStep(4); return; }
    if (agentForm.agreementMethod === 'Verbal' && !agentVerbal) { setNotice('Say your verbal YES before you agree.'); setAgentStep(4); return; }
    if (agentPin.length !== 4 || !/^\d{4}$/.test(agentPin)) { setNotice('Create a 4-digit PIN.'); setAgentStep(5); return; }
    if (agentPin !== agentPinConfirm) { setNotice('The two PINs do not match. Type them again.'); setAgentStep(5); return; }
    if (!agentForm.state || agentForm.state !== 'Abia' || agentForm.lga !== 'Ikwuano' || !agentForm.ward || !agentForm.clan || !agentForm.autonomousCommunity || !agentForm.village) { setNotice('Start with your State, then LGA, Clan, Ward, Autonomous Community and Village / Hamlet. Rice & Roots starts in Ikwuano, Abia State.'); setAgentStep(1); return; }
    const agentLocErr = validateLocation(agentForm); if (agentLocErr) { setNotice(agentLocErr); setAgentStep(1); return; }
    let value: AgentOnboardingV = { ...agentForm, name: agentForm.name.trim(), agentId: (agentForm.agentId || '').trim().toUpperCase(), phone: agentForm.phone.trim(), community: agentForm.village || agentForm.community.trim() || 'Awomukwu', state: 'Abia', lga: 'Ikwuano', joinedAt: 'Just joined' };
    setBusy(true);
    let agentRecordId = '';
    try {
      const listed: any = await api("records.list", { collection: "agents" });
      const existing = (listed?.records || []).filter((r: any) => !isDemoAgentName(r?.value?.name)).find((r: any) => r?.value?.name === value.name && r?.value?.phone === value.phone);
      const usedCodes = [...(listed?.records || []).map((r: any) => r?.value?.agentId), ...hqAgentsList.map(a => a.agentCode)];
      if (existing) { if (existing?.value?.agentId) value = { ...value, agentId: String(existing.value.agentId).toUpperCase() }; else value = { ...value, agentId: nextAgentId(usedCodes, value.lga) }; await api("records.replace", { collection: "agents", id: existing.id, value }); agentRecordId = existing.id; }
      else { if (!value.agentId) value = { ...value, agentId: nextAgentId(usedCodes, value.lga) }; const created: any = await api("records.create", { collection: "agents", value, idempotency_key: `agent-${uid()}` }); agentRecordId = created?.id || ''; }
    } catch (error) { setApiNotice(error instanceof Error ? error.message : 'The staging API is unavailable.'); setNotice('Your application was not saved. Check your connection and try again.'); setBusy(false); return; }
    setJoinedAgent(value);
    setAgentMode(true); setShowDemoData(false);
    setNotice(`Welcome, Agent ${value.name}! Your Agent ID is ${value.agentId || ''}. Share it with farmers so they can register under you.`);
    const autoTasks = buildAutoTasks(value, agentRecordId);
    try { for (const row of autoTasks) { await createRow('tasks', row, `auto-task-${uid()}`); } } catch {}
    setTasks(prev => {
      const withoutOld = prev.filter(t => !(t.value.isAuto && t.value.forAgent === value.name));
      return [...autoTasks.map(v => ({ id: uid(), value: v })), ...withoutOld];
    });
    const hqAgentEntry: HqAgent = { name: value.name, agentCode: value.agentId || '', community: value.community, farmers: 0, visits: 0, tasksDone: 0, verified: 0, status: 'New Agent', score: 0, phone: value.phone, language: value.languages[0] || 'Igbo', languages: value.languages, tasksAutoCreated: 4, joinedLabel: 'Just joined - Tasks created', ward: (value as any).ward || '', clan: (value as any).clan || '', village: (value as any).village || value.community, autonomousCommunity: (value as any).autonomousCommunity || '', state: 'Abia', lga: 'Ikwuano', canWalk: (value as any).canWalk || '', livesHere: (value as any).livesHere || '', guarantorName: (value as any).guarantorName || '', guarantorPhone: (value as any).guarantorPhone || '', agreementMethod: (value as any).agreementMethod || '', agentId: agentRecordId };
    setHqAgentsList(prev => { const clean = prev.filter(a => !isDemoAgentName(a.name)); return clean.some(a => a.name === value.name) ? clean.map(a => a.name === value.name ? { ...a, ...hqAgentEntry } : a) : [hqAgentEntry, ...clean]; });
    setBusy(false); setAgentStep(6); setNotice(`Welcome, Agent ${value.name}! Your Agent ID is ${value.agentId || ''}. You are now a FAaaS Agent in ${agentLocationLine(hqAgentEntry)}. HQ has created 4 starter tasks for you in ${hqAgentEntry.village}. Your dashboard starts with only those HQ tasks — no demo data. ${BIGIN_PENDING_NOTE}`); window.scrollTo({ top: 0 });
  }
  function goToJoinedAgentDashboard() { setAgentMode(true); setAppTab('home'); setHomeView('agent'); setHeaderExpanded(true); setNotice(joinedAgent ? `Welcome back, ${joinedAgent.name}. This is your agent dashboard for ${joinedAgent.community}.` : 'Your agent dashboard.'); window.scrollTo({ top: 0 }); }
  const [hqAggregatorsList, setHqAggregatorsList] = useState(DEMO_DATA_ENABLED ? hqAggregators : []);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentCommunity, setNewAgentCommunity] = useState('Umudim');
  const [viewingAgreement, setViewingAgreement] = useState<string | null>(null);
  const [agreementLang, setAgreementLang] = useState<AgreementLang>('English');
  const [agreementReadAloud, setAgreementReadAloud] = useState(false);
  const [agreementMethod, setAgreementMethod] = useState<'Written' | 'Thumbprint' | 'Verbal'>('Verbal');
  const [agreementTypedName, setAgreementTypedName] = useState('');
  const [agreementSignature, setAgreementSignature] = useState(false);
  const [agreementThumb, setAgreementThumb] = useState(false);
  const [agreementVerbal, setAgreementVerbal] = useState(false);
  const [agreementWitness, setAgreementWitness] = useState('Chiamaka Okafor');
  const agreementFor = (name: string) => agreements.find(a => a.value.farmer === name)?.value || null;
  const hasAgreement = (name: string) => !!agreementFor(name);
  function openHQ() { setView('app'); setAppTab('hq'); setHqTab('overview'); setMenuOpen(false); setAppMenuOpen(false); setNotice('DEMO PROTOTYPE — illustrative HQ dashboard. Live farm picture reviews are at /hq.'); window.scrollTo({ top: 0 }); }
  function resetAgreementForm(farmerName = '', lang: string = 'English') { setAgreementLang((['English', 'Igbo', 'Pidgin'].includes(lang) ? lang : 'English') as AgreementLang); setAgreementReadAloud(false); setAgreementMethod('Verbal'); setAgreementTypedName(farmerName); setAgreementSignature(false); setAgreementThumb(false); setAgreementVerbal(false); setAgreementWitness('Chiamaka Okafor'); }
  const [notice, setNotice] = useState('');
  const [apiNotice, setApiNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [farmers, setFarmers] = useState<Stored<FarmerV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleFarmers, 'sample-farmer') : []);
  const [tasks, setTasks] = useState<Stored<TaskV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleTasks, 'sample-task') : []);
  const [broadcasts, setBroadcasts] = useState<Stored<BroadcastV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleBroadcasts, 'sample-broadcast') : []);
  const [replies, setReplies] = useState<Stored<ReplyV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleReplies, 'sample-reply') : []);
  const [harvests, setHarvests] = useState<Stored<HarvestV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleHarvests, 'sample-harvest') : []);
  const [verifications, setVerifications] = useState<Stored<VerificationV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleVerifications, 'sample-verification') : []);
  const [farmlands, setFarmlands] = useState<Stored<FarmlandV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleFarmlands, 'sample-farmland') : []);
  const [satelliteChecks, setSatelliteChecks] = useState<Stored<SatelliteCheckV>[]>(() => []);
  const [satFormFor, setSatFormFor] = useState<string | null>(null);
  const [satDate, setSatDate] = useState(todayISO());
  const [satNdvi, setSatNdvi] = useState('');
  const [satCloud, setSatCloud] = useState('');
  const [satSize, setSatSize] = useState('');
  const [satNotes, setSatNotes] = useState('');
  const [bridgeUrl, setBridgeUrl] = useState('');
  const [gisBridgeUrl, setGisBridgeUrl] = useState('');
  const [biginBridgeUrl, setBiginBridgeUrl] = useState('');
  const [biginBridgeDraft, setBiginBridgeDraft] = useState('');
  const [biginAutoSend, setBiginAutoSend] = useState(false);
  const [biginConnected, setBiginConnected] = useState(false);
  const [biginMsg, setBiginMsg] = useState('');
  const [biginTesting, setBiginTesting] = useState(false);
  const [bridgeUrlDraft, setBridgeUrlDraft] = useState('');
  const [bridgeEditing, setBridgeEditing] = useState(false);
  const [bridgeSaved, setBridgeSaved] = useState(false);
  const [liveRefreshFor, setLiveRefreshFor] = useState<string | null>(null);
  const [liveRefreshMsg, setLiveRefreshMsg] = useState('');
  const [liveRefreshing, setLiveRefreshing] = useState(false);
  const [coordFor, setCoordFor] = useState<string | null>(null);
  const [coordLat, setCoordLat] = useState('');
  const [coordLon, setCoordLon] = useState('');
  const [coordSavedMsg, setCoordSavedMsg] = useState('');
  const [deliveries, setDeliveries] = useState<Stored<DeliveryV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleDeliveries, 'sample-delivery') : []);
  const [payments, setPayments] = useState<Stored<PaymentV>[]>(() => DEMO_DATA_ENABLED ? toStored(samplePayments, 'sample-payment') : []);
  const [complaints, setComplaints] = useState<Stored<ComplaintV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleComplaints, 'sample-complaint') : []);
  const [nextSeason, setNextSeason] = useState<Stored<NextSeasonV>[]>(() => []);
  const [visits, setVisits] = useState<Stored<VisitV>[]>(() => DEMO_DATA_ENABLED ? toStored([{ farmer: 'Sample Farmer', type: 'Verification', note: 'Synthetic local-only visit record.', recordedAt: 'Sample date', photo: false, signed: false, agent: 'Sample Agent' }], 'sample-visit') : []);
  const [homeView, setHomeView] = useState<'agent' | 'farmer' | 'aggregator'>('agent');
  const [journeyStep, setJourneyStep] = useState(0);
  const [journeyFarmer, setJourneyFarmer] = useState('Sample Farmer 1');
  const [aggregatorPaid, setAggregatorPaid] = useState(false);
  const [weighings, setWeighings] = useState<WeighingV[]>([
    { farmer: 'Sample Farmer 1', kg: 420, grade: 'Good', pricePerKg: 180 },
    { farmer: 'Sample Farmer 7', kg: 380, grade: 'Good', pricePerKg: 180 },
    { farmer: 'Sample Farmer 4', kg: 360, grade: 'Average', pricePerKg: 180 },
    { farmer: 'Sample Farmer 6', kg: 380, grade: 'Good', pricePerKg: 180 },
  ]);
  const [weighFarmer, setWeighFarmer] = useState('Sample Farmer 3');
  const [weighKg, setWeighKg] = useState(300);
  const [weighGrade, setWeighGrade] = useState('Good');
  const [recordFarmer, setRecordFarmer] = useState('Sample Farmer 1');
  const [recordType, setRecordType] = useState('Verification');
  const [recordNote, setRecordNote] = useState('');
  const [recordPhoto, setRecordPhoto] = useState(false);
  const [recordSigned, setRecordSigned] = useState(false);
  const [recordSaved, setRecordSaved] = useState(false);
  const [recordSavedAt, setRecordSavedAt] = useState('');
  const [programRecords, setProgramRecords] = useState<Stored<ProgramV>[]>(() => DEMO_DATA_ENABLED ? toStored(samplePrograms, 'sample-program') : []);
  const [opportunities, setOpportunities] = useState<Stored<OpportunityV>[]>(() => DEMO_DATA_ENABLED ? toStored(sampleOpportunities, 'sample-opportunity') : []);
  const [oppSourceFilter, setOppSourceFilter] = useState<'All' | 'Ministry' | 'BOA' | 'NADF'>('All');
  const [oppTypeFilter, setOppTypeFilter] = useState('All');
  const [oppCropFilter, setOppCropFilter] = useState('All');
  const [oppStatusFilter, setOppStatusFilter] = useState<'All' | 'Open' | 'Watch' | 'Closed'>('All');
  const [oppSearch, setOppSearch] = useState('');
  const [oppShowArchived, setOppShowArchived] = useState(false);
  const [oppDetailId, setOppDetailId] = useState<string | null>(null);
  const [oppFormOpen, setOppFormOpen] = useState(false);
  const [oppEditingId, setOppEditingId] = useState<string | null>(null);
  const [oppForm, setOppForm] = useState<OpportunityV>({ title: '', source: 'BOA', sourceShort: 'BOA', type: '', value: '', crops: ['Rice'], eligibility: '', deadlineLabel: 'Rolling', applyVia: 'via FAC', requirements: ['NIN', 'BVN'], officialUrl: '', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Verify NIN + BVN', 'Confirm FAC registration'], isPublished: false, createdAt: todayISO(), syncedAt: todayISO() });
  const [oppSyncMsg, setOppSyncMsg] = useState('');
  const [oppSyncing, setOppSyncing] = useState(false);
  const [oppLastSyncAttempt, setOppLastSyncAttempt] = useState('');
  const [oppAgentFilter, setOppAgentFilter] = useState('All');
  const [oppAgentStatus, setOppAgentStatus] = useState<'All' | 'Pending' | 'Done'>('All');
  const oppTypeOptions = Array.from(new Set(opportunities.map(o => o.value.type)));
  const oppEligibleFarmers = (opp: OpportunityV) => farmers.filter(f => (f.value.lga || 'Ikwuano') === 'Ikwuano' && (opp.crops.includes('All') || opp.crops.includes(f.value.crop)));
  const oppTasksFor = (oppId: string) => tasks.filter(t => t.value.opportunityId === oppId);
  const oppTasksForFarmer = (oppId: string, farmerName: string) => tasks.filter(t => t.value.opportunityId === oppId && (t.value.farmerName === farmerName || t.value.farmer === farmerName));
  async function syncOpportunities() {
    setOppSyncing(true);
    const attempt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());
    setOppLastSyncAttempt(attempt);
    try {
      const listed: any = await api("records.list", { collection: "opportunities" });
      if ((listed?.records || []).length) setOpportunities(listed.records);
      const listedTasks: any = await api("records.list", { collection: "tasks" });
      if ((listedTasks?.records || []).length) setTasks(listedTasks.records);
    } catch { /* keep last verified list */ }
    const msg = bridgeUrl ? `Bridge check attempted at ${attempt} via the bridge setting. No live data returned in this deployment — agriculture.gov.ng and boanig.com were not claimed as reachable. Showing last verified list — 2026-12-15 — connect bridge to re-check.` : `Showing last verified list — 2026-12-15 — connect bridge to re-check. Bridge URL is empty.`;
    setOppSyncMsg(msg);
    setNotice(msg);
    setOppSyncing(false);
  }
  async function publishOpportunity(item: Stored<OpportunityV>) {
    const opp = item.value;
    const eligible = oppEligibleFarmers(opp);
    if (!eligible.length) { setNotice('No eligible farmers for this opportunity in Ikwuano yet.'); return; }
    if (opp.status === 'Watch') { /* Watch items can still be prepared; HQ confirms before promising */ }
    setBusy(true);
    let saved = 0; let error: string | null = null;
    const rows: TaskV[] = [];
    eligible.forEach(fr => { opp.nextSteps.forEach((step, i) => { const exists = tasks.some(t => t.value.opportunityId === item.id && (t.value.farmerName === fr.value.name || t.value.farmer === fr.value.name) && t.value.stepNumber === i + 1); if (!exists) rows.push({ title: `${opp.title} — Step ${i + 1}: ${step}`, detail: `Government opportunity • ${opp.applyVia} • ${opp.deadlineLabel} • Farmer ${fr.value.name} • ${locationLine(fr.value)}`, time: 'This week', group: 'Today', done: false, community: fr.value.community, forAgent: fr.value.agentName || fr.value.assignedAgent || '', isAuto: false, farmer: fr.value.name, assignedAgent: fr.value.agentName || fr.value.assignedAgent || '', agentName: fr.value.agentName || fr.value.assignedAgent || '', agentId: fr.value.agentId || '', ward: fr.value.ward || '', clan: fr.value.clan || '', village: fr.value.village || '', autonomousCommunity: fr.value.autonomousCommunity || '', state: 'Abia', lga: 'Ikwuano', opportunityId: item.id, opportunityTitle: opp.title, farmerId: fr.id, farmerName: fr.value.name, stepNumber: i + 1, stepTitle: step, status: 'Pending', dueDate: '' }); }); });
    try { for (const row of rows) { await createRow('tasks', row, `opp-task-${item.id}-${row.farmerId}-${row.stepNumber}`); saved += 1; } } catch (e) { error = e instanceof Error ? e.message : String(e); }
    let reloadError: string | null = null;
    try { const listed: any = await api("records.list", { collection: "tasks" }); if ((listed?.records || []).length) setTasks(listed.records); } catch (e) { reloadError = e instanceof Error ? e.message : String(e); }
    if (error) { const created = rows.slice(0, saved).map(v => ({ id: uid(), value: v })); setTasks(prev => [...created, ...prev]); }
    const updated: OpportunityV = { ...opp, isPublished: true, syncedAt: todayISO() };
    try { await api("records.replace", { collection: "opportunities", id: item.id, value: updated }); } catch { /* local fallback below */ }
    setOpportunities(prev => prev.map(o => o.id === item.id ? { ...o, value: updated } : o));
    setBusy(false);
    setNotice(error ? `Created ${saved} tasks for ${eligible.length} farmers. ${error}` : `Created ${saved} tasks for ${eligible.length} farmers.`);
  }
  async function setOpportunityPublished(item: Stored<OpportunityV>, published: boolean) {
    if (published) { await publishOpportunity(item); return; }
    const updated: OpportunityV = { ...item.value, isPublished: false };
    try { await api("records.replace", { collection: "opportunities", id: item.id, value: updated }); } catch {}
    setOpportunities(prev => prev.map(o => o.id === item.id ? { ...o, value: updated } : o));
    setNotice(`${item.value.title} unpublished — existing tasks stay, no new tasks will be created.`);
  }
  async function archiveOpportunity(item: Stored<OpportunityV>) {
    const updated: OpportunityV = { ...item.value, archived: true, isPublished: false };
    try { await api("records.replace", { collection: "opportunities", id: item.id, value: updated }); } catch {}
    setOpportunities(prev => prev.map(o => o.id === item.id ? { ...o, value: updated } : o));
    setNotice(`${item.value.title} archived.`);
  }
  async function saveOpportunity(e?: React.FormEvent) {
    e?.preventDefault();
    if (!oppForm.title.trim() || !oppForm.type.trim() || !oppForm.value.trim()) { setNotice('Enter title, type and value for the opportunity.'); return; }
    if (!oppForm.crops.length) { setNotice('Pick at least one crop, or All.'); return; }
    setBusy(true);
    const value: OpportunityV = { ...oppForm, title: oppForm.title.trim(), crops: oppForm.crops, requirements: oppForm.requirements.filter(r => r.trim()), nextSteps: oppForm.nextSteps.filter(s => s.trim()), lastVerified: oppForm.lastVerified || '2026-12-15', syncedAt: todayISO() };
    try {
      if (oppEditingId) { await api("records.replace", { collection: "opportunities", id: oppEditingId, value }); setOpportunities(prev => prev.map(o => o.id === oppEditingId ? { ...o, value } : o)); }
      else { const created: any = await api("records.create", { collection: "opportunities", value, idempotency_key: `opportunity-${uid()}` }); setOpportunities(prev => [{ id: created?.id || uid(), value }, ...prev]); }
      setNotice(`Opportunity saved: ${value.title}.`);
    } catch { const id = oppEditingId || uid(); if (oppEditingId) setOpportunities(prev => prev.map(o => o.id === id ? { ...o, value } : o)); else setOpportunities(prev => [{ id, value }, ...prev]); setApiNotice('Saved data is unavailable right now. This opportunity is shown locally.'); }
    setBusy(false); setOppFormOpen(false); setOppEditingId(null);
  }
  function openOppEdit(item: Stored<OpportunityV>) { setOppEditingId(item.id); setOppForm({ ...item.value, crops: [...item.value.crops], requirements: [...item.value.requirements], nextSteps: [...item.value.nextSteps] }); setOppFormOpen(true); window.scrollTo({ top: 0 }); }
  const [programFilter, setProgramFilter] = useState('All');
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'steps' | 'tasks' | 'rollout'>('steps');
  const [showHqRollout, setShowHqRollout] = useState(false);
  const [waitlistSaved, setWaitlistSaved] = useState(false);
  const [detailFarmer, setDetailFarmer] = useState('Sample Farmer 1');
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [intakeStep, setIntakeStep] = useState(1);
  const [intakePartner, setIntakePartner] = useState('Federal Ministry of Agriculture');
  const [intakeName, setIntakeName] = useState('Fertilizer Subsidy 2026');
  const [intakeDate, setIntakeDate] = useState('2026-02-02');
  const [intakeSource, setIntakeSource] = useState('PDF');
  const [intakeRaw, setIntakeRaw] = useState(demoRawText);
  const [intakePdf, setIntakePdf] = useState(false);
  const [converting, setConverting] = useState(false);
  const [converted, setConverted] = useState(false);
  const [exWho, setExWho] = useState('Smallholder farmers 0.5 - 2 ha');
  const [exBenefit, setExBenefit] = useState('2 bags NPK at 50% off - Farmer pays ₦15,000');
  const [exDeadline, setExDeadline] = useState('30th March');
  const [exDocs, setExDocs] = useState('ID + Farm Photo + Verified Farmland');
  const [exWhere, setExWhere] = useState('Umudim Hall');
  const [exVerified, setExVerified] = useState(true);
  const [draftFarmerSteps, setDraftFarmerSteps] = useState<string[]>([...defaultFarmerSteps]);
  const [draftAgentTasks, setDraftAgentTasks] = useState<string[]>([...defaultAgentTasks]);
  const [intakeLang, setIntakeLang] = useState('English');
  const [editingStep, setEditingStep] = useState<{ kind: 'farmer' | 'agent'; index: number } | null>(null);
  const [editingText, setEditingText] = useState('');
  const [publishResult, setPublishResult] = useState<{ saved: number; remaining: number; error: string | null; reloadError: string | null } | null>(null);
  const [broadcastReadyProgram, setBroadcastReadyProgram] = useState('');
  const [broadcastReadyMsg, setBroadcastReadyMsg] = useState('');
  // --- WhatsApp Bot (no login) ---
  type WaMsg = { id: string; from: 'bot' | 'agent'; text: string; image?: string; actions?: { label: string; cmd: string }[] };
  const [whatsappVerified, setWhatsappVerified] = useState(false);
  const [whatsappMessages, setWhatsappMessages] = useState<WaMsg[]>([{ id: 'wa-welcome', from: 'bot', text: 'Welcome Chiamaka! Enter your 4-digit PIN to verify' }]);
  const [whatsappInput, setWhatsappInput] = useState('');
  const [whatsappTyping, setWhatsappTyping] = useState(false);
  const [whatsappVisitStage, setWhatsappVisitStage] = useState<'idle' | 'location' | 'photo' | 'note'>('idle');
  const [whatsappLog, setWhatsappLog] = useState<{ text: string; time: string }[]>([{ text: 'Chiamaka marked Task 1 Done via WhatsApp at 10:14am', time: '10:14am' }, { text: 'Visit recorded via WhatsApp — Adaeze', time: '10:02am' }]);
  const [whatsappTaskIds, setWhatsappTaskIds] = useState<Record<string, string>>({});
  const [whatsappHowOpen, setWhatsappHowOpen] = useState(false);
  const [whatsappBotNumber, setWhatsappBotNumber] = useState(import.meta.env.VITE_WHATSAPP_BOT_NUMBER || '');
  const [whatsappBotDraft, setWhatsappBotDraft] = useState('+234 800 000 0000');
  const [whatsappBotEditing, setWhatsappBotEditing] = useState(false);
  const [whatsappPreviewOpen, setWhatsappPreviewOpen] = useState(false);
  // --- WhatsApp Bot FREE setup (server.js logic mirrored in waHandleInput) ---
  const [waSetupStep, setWaSetupStep] = useState(0);
  const [waWebhookUrl, setWaWebhookUrl] = useState('https://faaas-bot.onrender.com/webhook');
  const [waVerifyToken, setWaVerifyToken] = useState('faaas-verify-123');
  const [waConnected, setWaConnected] = useState(false);
  const [waCopied, setWaCopied] = useState(false);
  const [waSetupSaved, setWaSetupSaved] = useState(false);
  const [waWebhookOpen, setWaWebhookOpen] = useState(false);
  const [waActionCount, setWaActionCount] = useState(0);
  const waChannelPct = Math.min(92, 60 + waActionCount * 4);
  const [waWebhookLog, setWaWebhookLog] = useState<string[]>(['Webhook ready — waiting for the first message from the Meta test number.']);
  function waLogWebhook(cmd: string) { const t = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).format(new Date()); setWaWebhookLog(prev => [`Incoming ${cmd} from +234 803 555 0142 → Server processed → Replied in 0.8s → Saved to DB • ${t}`, ...prev].slice(0, 12)); }
  function copyWebhookUrl() { const ta = document.createElement('textarea'); ta.value = waWebhookUrl; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch {} document.body.removeChild(ta); setWaCopied(true); setNotice('Copied — Webhook URL copied. Paste it as the Callback URL in Meta.'); window.setTimeout(() => setWaCopied(false), 2500); }
  async function saveWaSetup() {
    setBusy(true);
    try { const listed: any = await api("records.list", { collection: "settings" }); const existing = (listed?.records || []).find((r: any) => r?.value?.key === 'whatsapp_setup'); const value = { key: 'whatsapp_setup', bot_number: whatsappBotNumber, webhook_url: waWebhookUrl, verify_token: waVerifyToken, connected: waConnected }; if (existing) await api("records.replace", { collection: "settings", id: existing.id, value }); else await api("records.create", { collection: "settings", value, idempotency_key: `whatsapp-setup-${uid()}` }); setWaSetupSaved(true); setNotice(waConnected ? 'WhatsApp Bot setup saved — Status: Connected.' : 'WhatsApp Bot setup saved — Status: Not Connected. Finish the 5 steps, then switch Status to Connected.'); }
    catch { setWaSetupSaved(true); setApiNotice('Saved data is unavailable right now. This setup is shown locally and will not persist until the connection returns.'); }
    finally { setBusy(false); }
  }
  const whatsappBotDigits = whatsappBotNumber.replace(/\D/g, '');
  const waLink = (message: string) => `https://wa.me/${whatsappBotDigits}?text=${encodeURIComponent(message)}`;
  useEffect(() => { let cancelled = false; api("records.list", { collection: "settings" }).then((listed: any) => { if (cancelled) return; const rec = (listed?.records || []).find((r: any) => r?.value?.key === 'whatsapp_bot_number'); if (rec?.value?.number) { setWhatsappBotNumber(rec.value.number); setWhatsappBotDraft(rec.value.number); } const bridgeRec = (listed?.records || []).find((r: any) => r?.value?.key === 'sentinel2_bridge_url'); if (bridgeRec?.value?.url) { const cleaned = normalizeBridgeUrl(String(bridgeRec.value.url)); setBridgeUrl(cleaned); setBridgeUrlDraft(cleaned); } const gisBridgeRec = (listed?.records || []).find((r: any) => r?.value?.key === 'abia_gis_bridge_url'); if (gisBridgeRec?.value?.url) setGisBridgeUrl(normalizeBridgeUrl(String(gisBridgeRec.value.url))); const biginRec = (listed?.records || []).find((r: any) => r?.value?.key === 'zoho_bigin'); if (biginRec?.value) { const u = normalizeBridgeUrl(String(biginRec.value.bridge_url || '')); setBiginBridgeUrl(u); setBiginBridgeDraft(u); setBiginAutoSend(!!biginRec.value.auto_send); setBiginConnected(false); } }).catch(() => {}); return () => { cancelled = true; }; }, []);
  async function saveWhatsappBotNumber() {
    const number = whatsappBotDraft.trim();
    if (!number) { setNotice('Enter the FAaaS WhatsApp Bot number.'); return; }
    if (number.replace(/\D/g, '').length < 7) { setNotice('Enter a valid WhatsApp Bot number, including country code.'); return; }
    setBusy(true);
    try {
      const listed: any = await api("records.list", { collection: "settings" });
      const existing = (listed?.records || []).find((r: any) => r?.value?.key === 'whatsapp_bot_number');
      if (existing) await api("records.replace", { collection: "settings", id: existing.id, value: { key: 'whatsapp_bot_number', number } });
      else await api("records.create", { collection: "settings", value: { key: 'whatsapp_bot_number', number }, idempotency_key: `whatsapp-bot-number-${uid()}` });
      setWhatsappBotNumber(number); setWhatsappBotEditing(false); setNotice(`FAaaS WhatsApp Bot number saved: ${number}. All Open in WhatsApp buttons now use this number.`);
    } catch (e) { setWhatsappBotNumber(number); setWhatsappBotEditing(false); setApiNotice('Saved data is unavailable right now. This number is shown locally and will not persist until the connection returns.'); }
    finally { setBusy(false); }
  }
  async function saveBridgeUrl() {
    const cleaned = normalizeBridgeUrl(bridgeUrlDraft);
    if (!cleaned) { setNotice('Enter the Sentinel-2 Bridge URL first.'); return; }
    if (!isValidBridgeUrl(cleaned)) { setNotice('Enter a valid Bridge URL starting with https://, with no spaces and no trailing slash.'); return; }
    setBusy(true);
    try {
      const listed: any = await api("records.list", { collection: "settings" });
      const existing = (listed?.records || []).find((r: any) => r?.value?.key === 'sentinel2_bridge_url');
      const value = { key: 'sentinel2_bridge_url', url: cleaned };
      if (existing) await api("records.replace", { collection: "settings", id: existing.id, value });
      else await api("records.create", { collection: "settings", value, idempotency_key: `sentinel2-bridge-url-${uid()}` });
      setBridgeUrl(cleaned); setBridgeUrlDraft(cleaned); setBridgeEditing(false); setBridgeSaved(true);
      setNotice(`Sentinel-2 Bridge URL saved: ${cleaned}. Live refresh will use this bridge through the server action only.`);
    } catch (e) { setBridgeUrl(cleaned); setBridgeUrlDraft(cleaned); setBridgeEditing(false); setBridgeSaved(true); setApiNotice('Saved data is unavailable right now. This Bridge URL is shown locally and will not persist until the connection returns.'); }
    finally { setBusy(false); }
  }
  async function saveBiginSettings(url: string, autoSend: boolean) {
    const cleaned = normalizeBridgeUrl(url);
    if (cleaned && !isValidBridgeUrl(cleaned)) { setBiginMsg('Bridge URL must start with https://, with no spaces. Zoho Bigin is still Not connected.'); return false; }
    setBusy(true);
    try {
      const listed: any = await api("records.list", { collection: "settings" });
      const existing = (listed?.records || []).find((r: any) => r?.value?.key === 'zoho_bigin');
      const value = { key: 'zoho_bigin', bridge_url: cleaned, auto_send: autoSend, connected: false };
      if (existing) await api("records.replace", { collection: "settings", id: existing.id, value });
      else await api("records.create", { collection: "settings", value, idempotency_key: `zoho-bigin-${uid()}` });
    } catch { setApiNotice('Saved data is unavailable right now. This Bigin setting is shown locally and will not persist until the connection returns.'); }
    setBiginBridgeUrl(cleaned); setBiginBridgeDraft(cleaned); setBiginAutoSend(autoSend); setBiginConnected(false); setBusy(false);
    setBiginMsg(cleaned ? 'Bridge URL saved. Zoho Bigin is still Not connected until Test Connection gets a successful bridge response. Farmer and agent records stay Pending sync.' : 'No Bridge URL saved. Zoho Bigin is Not connected. Farmer and agent records stay Pending sync.');
    return true;
  }
  async function testBiginConnection() {
    const cleaned = normalizeBridgeUrl(biginBridgeDraft);
    if (!cleaned || !isValidBridgeUrl(cleaned)) { setBiginConnected(false); setBiginMsg('Not connected — enter a valid https Bridge URL first, then test again. Nothing has been sent to Zoho Bigin.'); return; }
    setBiginTesting(true);
    await saveBiginSettings(cleaned, biginAutoSend);
    setBiginTesting(false); setBiginConnected(false);
    setBiginMsg('Not connected — the bridge did not respond successfully from this app, so nothing was sent to Zoho Bigin. Records remain Pending sync. Connect the bridge on the server side, then test again; a record only changes to Sent to Bigin after a successful bridge response.');
  }
  const waChatRef = useRef<HTMLDivElement>(null);
  useEffect(() => { waChatRef.current?.scrollTo({ top: waChatRef.current.scrollHeight, behavior: 'smooth' }); }, [whatsappMessages, whatsappTyping]);
  function waPushBot(msgs: { text: string; image?: string; actions?: { label: string; cmd: string }[] }[]) {
    setWhatsappTyping(true);
    window.setTimeout(() => { setWhatsappTyping(false); setWhatsappMessages(prev => [...prev, ...msgs.map(m => ({ ...m, id: uid(), from: 'bot' as const }))]); }, 900);
  }
  function waHandleInput(raw: string) {
    const text = raw.trim(); if (!text) return;
    setWhatsappMessages(prev => [...prev, { id: uid(), from: 'agent', text }]);
    setWhatsappInput('');
    const lower = text.toLowerCase();
    if (!whatsappVerified) {
      if (text.trim() === '1234') { setWhatsappVerified(true); waPushBot([{ text: 'Verified ✓ You can now work from WhatsApp.' }, { text: 'Good morning, Chiamaka. You have 6 tasks today. Type TASKS to see them, or HELP for commands.', actions: [{ label: 'TASKS', cmd: 'TASKS' }, { label: 'MY FARMERS', cmd: 'FARMERS' }, { label: 'RECORD VISIT', cmd: 'RECORD VISIT' }, { label: 'HELP', cmd: 'HELP' }] }]); }
      else waPushBot([{ text: 'That PIN did not match. Enter your 4-digit PIN to verify. Try 1234 in this demo.' }]);
      return;
    }
    if (whatsappVisitStage === 'note' && !['tasks', 'help', 'farmers', 'harvest', 'payment', 'done', 'record', 'send'].some(k => lower.includes(k))) {
      waLogWebhook('VISIT NOTE'); setWaActionCount(c => c + 1);
      const note = text; setWhatsappVisitStage('idle');
      const at = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());
      const visit: VisitV = { farmer: 'Sample Farmer 1', type: 'Follow-up', note, gps: '5.123, 7.456', recordedAt: at, photo: true, signed: true, agent: 'Chiamaka' };
      saveWithApi('visits', visit, (nid) => setVisits(prev => [{ id: nid, value: visit }, ...prev]));
      setWhatsappLog(prev => [{ text: `Visit recorded via WhatsApp — Adaeze: ${note}`, time: at }, ...prev]);
      waPushBot([{ text: `Visit recorded ✓ Synced to Dashboard + Farmer Timeline + HQ Proof Gallery. No login needed. Note: ${note}` }]);
      return;
    }
    if (lower === 'send location' || lower === 'send location 📍') {
      if (whatsappVisitStage === 'location') { setWhatsappVisitStage('photo'); waPushBot([{ text: 'Location received: GPS 5.123, 7.456, Umudim Farm' }, { text: 'Send farm photo', actions: [{ label: 'Send Photo', cmd: 'SEND PHOTO' }] }]); }
      else waPushBot([{ text: 'Location received: GPS 5.123, 7.456, Umudim Farm. Type RECORD VISIT to start a visit.' }]);
      return;
    }
    if (lower === 'send photo') {
      if (whatsappVisitStage === 'photo') { setWhatsappVisitStage('note'); waPushBot([{ text: 'Photo received. AI Analysis: Cassava, 1.5 ha, Health Good, Confidence 94%', image: farmRowsImg }, { text: 'Add note? Type your note, e.g. Planted, doing well' }]); }
      else waPushBot([{ text: 'Photo received. Type RECORD VISIT to start a visit first.' }]);
      return;
    }
    if (lower.includes('record visit')) { setWhatsappVisitStage('location'); waPushBot([{ text: 'Where are you? Send location', actions: [{ label: 'Send Location 📍', cmd: 'SEND LOCATION' }] }]); return; }
    if (lower === 'tasks' || lower === 'tasks.') { waLogWebhook('TASKS'); const pending = tasks.filter(t => !t.value.done); const list = pending.slice(0, 6).map((t, i) => `${i + 1}. ${t.value.title}`).join('\n'); waPushBot([{ text: `You have ${pending.length} tasks today:\n${list}`, actions: [{ label: 'Mark 1 Done', cmd: 'DONE 1' }, { label: 'Mark 2 Done', cmd: 'DONE 2' }, { label: 'Mark 3 Done', cmd: 'DONE 3' }] }]); return; }
    const doneMatch = lower.match(/done\s+(\d+)/);
    if (doneMatch) { const n = parseInt(doneMatch[1], 10); const pending = tasks.filter(t => !t.value.done); const target = pending[n - 1]; if (!target) { waPushBot([{ text: `Task ${n} is already done or does not exist. Type TASKS to see open tasks.` }]); return; } waLogWebhook(`DONE ${n}`); setWaActionCount(c => c + 1); const at2 = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()); const value = { ...target.value, done: true, group: 'Done' }; updateWithApi('tasks', target.id, value, () => setTasks(prev => prev.map(t => t.id === target.id ? { ...t, value } : t))); setWhatsappTaskIds(prev => ({ ...prev, [target.id]: 'WhatsApp' })); setWhatsappLog(prev => [{ text: `Chiamaka marked Task ${n} Done via WhatsApp — ${target.value.title}`, time: at2 }, ...prev]); waPushBot([{ text: `Task ${n} marked Done ✓ Updated in Dashboard. Next: ${pending[n]?.value.title || 'All tasks done'}. Done ✓ Synced to Dashboard` }]); return; }
    if (lower === 'farmers' || lower.includes('my farmers')) { waLogWebhook('FARMERS'); waPushBot([{ text: 'You have 48 farmers. Adaeze — Step 3 of 5, Chidi — Step 2 of 5, Obinna — Step 3 of 5, Ngozi — Step 2 of 5.', actions: [{ label: 'View Adaeze', cmd: 'FARMER Adaeze' }] }]); return; }
    if (lower.startsWith('harvest')) { const kgMatch = lower.match(/(\d+)\s*kg/); const name = lower.includes('adaeze') ? 'Sample Farmer 1' : lower.includes('chidi') ? 'Sample Farmer 7' : lower.includes('obinna') ? 'Sample Farmer 4' : ''; if (kgMatch && name) { waLogWebhook(`HARVEST ${name} ${kgMatch[1]}kg`); setWaActionCount(c => c + 1); const kg = parseInt(kgMatch[1], 10); const hv: HarvestV = { farmer: name, crop: 'Cassava', bags: Math.max(1, Math.round(kg / 20)), price: 8500, stage: 'Ready' }; saveWithApi('harvests', hv, (nid) => setHarvests(prev => [...prev, { id: nid, value: hv }])); setWeighings(prev => [...prev, { farmer: name, kg, grade: 'Good', pricePerKg: 180 }]); const at3 = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()); setWhatsappLog(prev => [{ text: `Harvest logged via WhatsApp — ${name} ${kg}kg`, time: at3 }, ...prev]); waPushBot([{ text: `Logged: ${name} ${kg}kg ✓ Updated in Harvest + Aggregator + Payments. Farmer share ${fmt(Math.round(kg * 180 * 0.95))} for ${kg}kg at ₦180/kg. Done ✓ Synced to Dashboard` }]); return; } waPushBot([{ text: '5 farmers ready for harvest — 2.1 tons. Type HARVEST Adaeze 420kg to log' }]); return; }
    if (lower.includes('payment')) { waLogWebhook('PAYMENT'); const paid = payments.find(p => p.value.status === 'Paid')?.value; waPushBot([{ text: `${paid ? `${paid.farmer} Paid ${fmt(paid.farmerShare)} ✓` : 'Adaeze Paid ₦71,820 ✓'} Receipt sent to farmer via SMS. Pending payments: ${payments.filter(p => p.value.status !== 'Paid').length}. Done ✓ Synced to Dashboard` }]); return; }
    if (lower.includes('sms adaeze')) { waPushBot([{ text: 'SMS sent to Adaeze ✓ Come to Umudim Hall Friday with ₦15,000 for 2 bags. Done ✓ Synced to Dashboard' }]); return; }
    if (lower === 'help') { waLogWebhook('HELP'); waPushBot([{ text: 'Commands: TASKS • DONE [number] • FARMERS • FARMER [name] • RECORD VISIT • HARVEST [name] [kg] • PAYMENT • HELP', actions: [{ label: 'TASKS', cmd: 'TASKS' }, { label: 'RECORD VISIT', cmd: 'RECORD VISIT' }] }]); return; }
    if (lower.includes('adaeze') || lower.startsWith('farmer')) { waLogWebhook('FARMER Adaeze'); waPushBot([{ text: 'Sample Farmer 1 — Farm 1.5 ha Verified ✓, Agreement Signed ✓, Next: Come to hall Friday', image: farmRowsImg, actions: [{ label: 'Record Visit', cmd: 'RECORD VISIT' }, { label: 'Send SMS to Adaeze', cmd: 'SMS Adaeze' }] }]); return; }
    waPushBot([{ text: 'I did not understand that. Type HELP for commands.', actions: [{ label: 'HELP', cmd: 'HELP' }, { label: 'TASKS', cmd: 'TASKS' }] }]);
  }
  // --- Profile swap / HQ proof gallery / AI farm photo ---
  const [lightboxImg, setLightboxImg] = useState<{ src: string; caption: string } | null>(null);
  const [wizardPhotoIdx, setWizardPhotoIdx] = useState(0);
  const [recordPhotoIdx, setRecordPhotoIdx] = useState(0);
  const [wizardPhotoUsed, setWizardPhotoUsed] = useState(false);
  const [recordPhotoUsed, setRecordPhotoUsed] = useState(false);
  const [proofFilter, setProofFilter] = useState<'All' | 'Photos' | 'Signatures' | 'Maps' | 'Receipts'>('All');
  const [proofSearch, setProofSearch] = useState('');
  const [proofStatus, setProofStatus] = useState<Record<string, string>>({ 'farm-photo': 'Verified ✓', 'portrait': 'Verified ✓', 'weighing': 'Verified ✓', 'aerial': 'Verified ✓', 'agreement': 'Signed ✓', 'receipt': 'Verified ✓' });
  const [proofViewer, setProofViewer] = useState<string | null>(null);
  const [proofFull, setProofFull] = useState(false);
  const [proofFlagging, setProofFlagging] = useState(false);
  const [proofFlagReason, setProofFlagReason] = useState('');
  const [proofOverlapResult, setProofOverlapResult] = useState('');
  const [proofDownloaded, setProofDownloaded] = useState<Record<string, boolean>>({});
  const [proofReceiptResent, setProofReceiptResent] = useState(false);
  const [proofAgreementSent, setProofAgreementSent] = useState(false);
  const [hqKpiDetail, setHqKpiDetail] = useState<string | null>(null);
  const [hqExportCount, setHqExportCount] = useState(0);
  const farmPhotoCycle = [farmRowsImg, weighingImg, aerialImg];
  const farmPhotoLabels = ['Cassava farm rows', 'Weighing at Umudim Hall', 'Aerial farmland view'];

  const [bags, setBags] = useState(25);
  const [price, setPrice] = useState(8500);
  const totalSale = bags * price; const faaasShare = Math.round(totalSale * 0.05); const farmerShare = totalSale - faaasShare;

  const [search, setSearch] = useState('');
  const [communityFilter, setCommunityFilter] = useState('All');
  const [selectedFarmer, setSelectedFarmer] = useState<string | null>(null);
  const [taskFilter, setTaskFilter] = useState('Today');
  const [broadcastTab, setBroadcastTab] = useState<'send' | 'history' | 'replies'>('send');
  const [bleCommunity, setBleCommunity] = useState('All Communities');
  const [bleProgram, setBleProgram] = useState('Fertilizer Subsidy');
  const [broadcastMsg, setBroadcastMsg] = useState('Good morning. Fertilizer support is available this week. Reply YES to confirm your visit.');
  const [confirmSend, setConfirmSend] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [sendDone, setSendDone] = useState(false);
  const [replyCycle, setReplyCycle] = useState(0);
  const [faqSearch, setFaqSearch] = useState('');
  const [faqFilter, setFaqFilter] = useState('All');
  const [openAppFaq, setOpenAppFaq] = useState(0);
  const [newFarmer, setNewFarmer] = useState({ name: '', crop: 'Cassava', community: 'Umudim', phone: '', program: 'Fertilizer Subsidy' });
  // --- Onboarding wizard (Add Farmer: Basic -> Verify Farmer -> Verify Farmland) ---
  const wizardDefaults = { name: '', phone: '', latitude: '', longitude: '', community: '', state: '', lga: '', ward: '', clan: '', village: '', autonomousCommunity: '', crop: 'Cassava', program: 'Fertilizer Subsidy', gender: 'Female', language: 'Igbo', contact: 'SMS', farmerPhoto: false, confirmer: '', confirmerPhone: '', agentName: '', agentId: '', farm_photo_source: 'none' as FarmPhotoSource, farm_photo_catalog_id: '', farm_photo_label: '', farm_photo_note: '', adds_registered: 'Not sure', adds_id: '', adds_ward: '', adds_verified: 'Pending', adds_verified_at: '', adds_soil_notes: '', adds_last_checked: '', afan_id: '', afan_verified: false, claimedHa: 2.0, landType: 'Family Land', landlord: '', tenure: 'Family Permanent', agreementPhoto: false, cropCheck: 'Cassava', plantingDate: '2025-04-12', cropPhoto: false, pilotGrow: 'Rice + Cassava (both)', riceSize: 0, riceVariety: 'FARO 44', riceFieldType: 'Rain-fed lowland', riceHarvest: 0, cassavaSize: 0, cassavaVariety: 'TME 419', cassavaStemsSource: 'I will need stems from FAaaS', cassavaHarvest: 0, drySeasonWater: 'Yes', pilotNeeds: [] as string[], pilotAgreementAgreed: false };
  function agentOptions() { const map = new Map<string, { name: string; code: string }>(); hqAgentsList.forEach(a => { const code = (a.agentCode || '').toUpperCase(); if (code) map.set(code, { name: a.name, code }); }); if (joinedAgent?.agentId) map.set(joinedAgent.agentId.toUpperCase(), { name: joinedAgent.name, code: joinedAgent.agentId.toUpperCase() }); return [...map.values()]; }
  function resolveWizardAgent() { const locked = !!(agentMode && joinedAgent && (wizardFarmerId === null || (wizard.agentId || '').toUpperCase() === (joinedAgent.agentId || '').toUpperCase())); if (locked && joinedAgent) return { matched: { name: joinedAgent.name, code: (joinedAgent.agentId || '').toUpperCase() }, error: null as string | null, locked: true }; const name = (wizard.agentName || '').trim(); const id = (wizard.agentId || '').trim().toUpperCase(); if (!name && !id) return { matched: null, error: null as string | null, locked: false }; if (!name || !id) return { matched: null, error: 'Enter both Agent Name and Agent ID, or leave both empty for HQ / Unassigned.', locked: false }; const found = findAgentByPair(agentOptions(), name, id); if (!found) return { matched: null, error: 'No agent found with that name and ID. Check the ID with the agent and try again.', locked: false }; return { matched: found, error: null as string | null, locked: false }; }
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardFarmerId, setWizardFarmerId] = useState<string | null>(null);
  const [wizard, setWizard] = useState(wizardDefaults);
  const [wizardBoundary, setWizardBoundary] = useState<FarmlandPoint[]>([]);
  const [wizardWalkFinished, setWizardWalkFinished] = useState(false);
  const [wizardOverlap, setWizardOverlap] = useState<{ overlap: boolean; overlapWith: string; overlapPct: number } | null>(null);
  const [wizardShowOverlap, setWizardShowOverlap] = useState(false);
  const wizardMeasuredHa = wizardWalkFinished && wizardBoundary.length >= 3 ? polygonAreaHa(wizardBoundary) : 0;
  const wizardMeasuredPerimeter = wizardWalkFinished && wizardBoundary.length >= 2 ? polygonPerimeter(wizardBoundary) : 0;
  const wizardMismatchPct = wizard.claimedHa > 0 && wizardMeasuredHa > 0 ? Math.abs(wizard.claimedHa - wizardMeasuredHa) / wizard.claimedHa * 100 : 0;
  const wizardExpectedYield = Math.round(wizardMeasuredHa * (wizard.cropCheck === 'Cassava' ? 10 : wizard.cropCheck === 'Yam' ? 8 : wizard.cropCheck === 'Maize' ? 4 : 6));
  const [newHarvest, setNewHarvest] = useState({ farmer: 'Sample Farmer 1', crop: 'Cassava', bags: 25, price: 8500 });
  const loadedRef = useRef(false);

  // Verify form
  const [verifyFarmer, setVerifyFarmer] = useState('Sample Farmer 2');
  const [verifyIdType, setVerifyIdType] = useState('NIN');
  const [verifyIdNumber, setVerifyIdNumber] = useState('');
  const [verifyFarmSize, setVerifyFarmSize] = useState(1.5);
  const [verifyCrop, setVerifyCrop] = useState('Yam');
  const [verifyConfirmer, setVerifyConfirmer] = useState('');
  const [verifyPhoto, setVerifyPhoto] = useState(false);
  // Farmland verification — 4-step flow
  const [verifyStep, setVerifyStep] = useState(1);
  const [boundaryPoints, setBoundaryPoints] = useState<FarmlandPoint[]>([]);
  const [walkFinished, setWalkFinished] = useState(false);
  const [claimedHa, setClaimedHa] = useState(2.0);
  const [overlapResult, setOverlapResult] = useState<{ overlap: boolean; overlapWith: string; overlapPct: number } | null>(null);
  const [showOverlapMap, setShowOverlapMap] = useState(false);
  const [landType, setLandType] = useState('Family Land');
  const [landlord, setLandlord] = useState('Chief Obi');
  const [tenure, setTenure] = useState('Family Permanent');
  const [agreementPhoto, setAgreementPhoto] = useState(false);
  const [cropCheck, setCropCheck] = useState('Cassava');
  const [plantingDate, setPlantingDate] = useState('2025-04-12');
  const [cropPhoto, setCropPhoto] = useState(false);
  const [farmerFilter, setFarmerFilter] = useState('All');
  const [afanFilter, setAfanFilter] = useState<'All' | 'Has AFAN ID' | 'No AFAN ID'>('All');
  const measuredHa = walkFinished && boundaryPoints.length >= 3 ? polygonAreaHa(boundaryPoints) : 0;
  const measuredPerimeter = walkFinished && boundaryPoints.length >= 2 ? polygonPerimeter(boundaryPoints) : 0;
  const mismatchPct = claimedHa > 0 && measuredHa > 0 ? Math.abs(claimedHa - measuredHa) / claimedHa * 100 : 0;
  const farmlandTotalHa = farmlands.reduce((s, f) => s + f.value.areaHa, 0);
  const farmlandVerifiedCount = 10 + farmlands.length;
  const farmlandTotalDisplay = (16 + farmlandTotalHa).toFixed(1);
  const overlapsFlagged = 1 + farmlands.filter(f => f.value.overlap).length + (overlapResult?.overlap ? 0 : 0);
  function farmlandFor(name: string) { return farmlands.find(f => f.value.farmer === name)?.value || null; }
  // Delivery
  const [confirmCollectId, setConfirmCollectId] = useState<string | null>(null);
  // Payments
  const [payFilter, setPayFilter] = useState('All');
  const [payFarmer, setPayFarmer] = useState('Sample Farmer 1');
  const [payWeight, setPayWeight] = useState(420);
  const [payPriceKg, setPayPriceKg] = useState(180);
  const [receipt, setReceipt] = useState<PaymentV | null>(null);
  // Complaints
  const [complaintFarmer, setComplaintFarmer] = useState('Sample Farmer 1');
  const [complaintCategory, setComplaintCategory] = useState('Delivery');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState<string | null>(null);
  const [complaintCycle, setComplaintCycle] = useState(0);

  const pilotFarmers = farmers.filter(f => f.value.program === PILOT_PROGRAM_NAME);
  const pilotRiceCount = pilotFarmers.filter(f => f.value.crop === 'Rice').length;
  const pilotCassavaCount = pilotFarmers.filter(f => f.value.crop === 'Cassava').length;
  const pilotVerifiedCount = pilotFarmers.filter(f => f.value.status === 'Verified').length;
  const pilotHectares = Math.round(farmlands.filter(fl => pilotFarmers.some(f => f.value.name === fl.value.farmer)).reduce((s, fl) => s + (fl.value.areaHa || 0), 0) * 10) / 10;
  const pilotCounterText = `Ikwuano: ${pilotHectares} / 20 hectares registered toward the 20-hectare target`;
  const renderRollout = () => (
    <div>
      <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">ROLLOUT - 17 LGAs</p><h2 className="mt-2 text-[20px] font-extrabold">Rollout - 17 LGAs</h2><p className="mt-1 text-[14px] leading-relaxed">After Ikwuano works, we expand one LGA at a time to the remaining 16 LGAs in Abia.</p><p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">{pilotCounterText} • {pilotVerifiedCount} verified</p><p className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">A new LGA unlocks only when the previous LGA hits its pilot targets and has 2 trained agents living in that LGA.</p></section>
      {ROLLOUT_PHASES.map(ph => <section key={ph.phase} className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h3 className="text-[18px] font-extrabold">{ph.phase}</h3><p className="mt-1 text-[14px] leading-relaxed text-[#344A3E]">{ph.note}</p><div className="mt-3 flex flex-wrap gap-2">{ph.lgas.map(lga => <span key={lga} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${lga === 'Ikwuano' ? 'bg-[#1A7A4A] text-white' : 'bg-[#F7FAF8] text-[#5A6E63]'}`}>{lga} — {lga === 'Ikwuano' ? 'Active Pilot' : 'Locked / Coming Next'}</span>)}</div></section>)}
      <section className="mt-4 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><h3 className="text-[18px] font-extrabold">All 17 LGAs</h3><div className="mt-3 grid gap-2 sm:grid-cols-2">{['Ikwuano', 'Umuahia North', 'Umuahia South', 'Isiala Ngwa North', 'Isiala Ngwa South', 'Obi Ngwa', 'Osisioma', 'Ugwunagbo', 'Ukwa East', 'Ukwa West', 'Bende', 'Aba North', 'Aba South', 'Arochukwu', 'Isuikwuato', 'Ohafia', 'Umunneochi'].map((lga, i) => <p key={lga} className="rounded-2xl bg-white/10 px-4 py-2.5 text-[14px] font-bold">{i + 1}. {lga} — {lga === 'Ikwuano' ? 'Active Pilot' : 'Locked / Coming Next'}</p>)}</div></section>
    </div>
  );
  const totalFarmers = 24 + Math.max(0, farmers.length - 6);
  const confirmedFarmers = farmers.filter(f => f.value.status === 'Confirmed').length;
  const verifiedCount = farmers.filter(f => f.value.status === 'Verified').length;
  const confirmedCount = 11 + confirmedFarmers;
  const tasksToday = tasks.filter(t => t.value.group === 'Today' && !t.value.done);
  const commission = harvests.filter(h => h.value.stage === 'Paid').reduce((s, h) => s + h.value.bags * h.value.price * 0.05, 0);
  const recipients = bleCommunity === 'All Communities' ? totalFarmers : farmers.filter(f => f.value.clan === bleCommunity || f.value.village === bleCommunity || f.value.community === bleCommunity).length || totalFarmers;
  const programsDisplay = useMemo(() => programRecords.map(r => r.value), [programRecords]);
  const selectedProgram = programRecords.find(p => p.id === selectedProgramId)?.value || null;
  const paidPayments = payments.filter(p => p.value.status === 'Paid');
  const firstPaid = paidPayments[0]?.value;
  const nextSeasonSentForFirst = firstPaid ? nextSeason.some(n => n.value.farmer === firstPaid.farmer) : false;

  async function createRow(collection: string, value: any, key?: string) {
    const enriched = (collection === 'farmers' || collection === 'agents') && value && typeof value === 'object' && !value.zoho_bigin_status ? { ...value, zoho_bigin_status: 'Pending sync' } : value;
    return await api("records.create", { collection, value: enriched, idempotency_key: key || `row-${uid()}` });
  }
  async function reloadRecords() {
    const specs: { collection: string; setter: (v: any[]) => void }[] = [
      { collection: 'farmers', setter: setFarmers },
      { collection: 'tasks', setter: setTasks },
      { collection: 'broadcasts', setter: setBroadcasts },
      { collection: 'replies', setter: setReplies },
      { collection: 'harvests', setter: setHarvests },
      { collection: 'verifications', setter: setVerifications },
      { collection: 'farmlands', setter: setFarmlands },
      { collection: 'satellite_checks', setter: setSatelliteChecks as (v: any[]) => void },
      { collection: 'deliveries', setter: setDeliveries },
      { collection: 'payments', setter: setPayments },
      { collection: 'complaints', setter: setComplaints },
      { collection: 'next_season', setter: setNextSeason },
      { collection: 'visits', setter: setVisits },
      { collection: 'programs', setter: setProgramRecords },
      { collection: 'agreements', setter: setAgreements },
      { collection: 'opportunities', setter: setOpportunities },
      { collection: 'waitlist', setter: setWaitlistEntries as (v: any[]) => void },
    ];
    for (const spec of specs) {
      const listed: any = await api("records.list", { collection: spec.collection });
      const records = asRecordArray(listed?.records);
      spec.setter(records);
    }
  }

  useEffect(() => {
    if (loadedRef.current) return; loadedRef.current = true;
    reloadRecords().then(() => setApiNotice('')).catch(() => setApiNotice('Saved data is unavailable right now. Changes shown here will not persist until the connection returns.')).finally(() => setRecordsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    let cancelled = false;
    api("records.list", { collection: "agents" }).then((listed: any) => {
      if (cancelled) return;
      const recs = asRecordArray(listed?.records).filter((r: any) => !isDemoAgentName(r?.value?.name));
      if (!recs.length) { setHqAgentsList(prev => prev.filter(a => !isDemoAgentName(a.name))); return; }
      const value = recs[recs.length - 1]?.value as AgentOnboardingV;
      if (value?.name) {
        const all = recs.map((r: any) => r.value as AgentOnboardingV).filter(v => v?.name);
        const used: string[] = []; const withCodes = all.map((v, idx) => { const code = (v.agentId || '').trim().toUpperCase() || nextAgentId(used, (v as any).lga || 'Ikwuano'); used.push(code); if (!(v.agentId || '').trim()) { const rec = recs[idx]; if (rec?.id) { const nv = { ...v, agentId: code }; api("records.replace", { collection: "agents", id: rec.id, value: nv }).catch(() => {}); } } return { v, code }; });
        setHqAgentsList(prev => { const clean = prev.filter(a => !isDemoAgentName(a.name)); const mapped: HqAgent[] = withCodes.map(({ v, code }) => ({ name: v.name, agentCode: code, community: v.community, farmers: 0, visits: 0, tasksDone: 0, verified: 0, status: 'New Agent', score: 0, phone: v.phone, language: v.languages?.[0] || 'Igbo', languages: v.languages, ward: (v as any).ward || '', clan: (v as any).clan || '', village: (v as any).village || v.community, autonomousCommunity: (v as any).autonomousCommunity || '', state: 'Abia', lga: 'Ikwuano', canWalk: (v as any).canWalk || '', livesHere: (v as any).livesHere || '', guarantorName: (v as any).guarantorName || '', guarantorPhone: (v as any).guarantorPhone || '', agreementMethod: (v as any).agreementMethod || '' })); return mapped; });
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const id = window.setInterval(() => {
      api("records.list", { collection: "opportunities" }).then((listed: any) => { if ((listed?.records || []).length) setOpportunities(listed.records); }).catch(() => {});
      api("records.list", { collection: "tasks" }).then((listed: any) => { if ((listed?.records || []).length) setTasks(listed.records); }).catch(() => {});
      setOppLastSyncAttempt(prev => prev || new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const onScroll = () => setHeaderCompact(window.scrollY > 48);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function goLanding(id: string) { setMenuOpen(false); scrollTo(id); }
  function openApp() { setAgentMode(false); setShowDemoData(DEMO_DATA_ENABLED); setView('app'); setAppTab('home'); setHomeView('agent'); setHeaderExpanded(true); setMenuOpen(false); window.scrollTo({ top: 0 }); }
  function openHqDemo() { setAgentMode(false); setShowDemoData(DEMO_DATA_ENABLED); setView('app'); setAppTab('hq'); setHqTab('overview'); setMenuOpen(false); setAppMenuOpen(false); setNotice('DEMO PROTOTYPE — illustrative HQ dashboard. Live farm picture reviews are at /hq.'); window.scrollTo({ top: 0 }); }
  function backToLanding() { setView('landing'); setMenuOpen(false); setAppMenuOpen(false); setWaitlistOpen(false); document.body.style.overflow = ''; }

  async function saveWithApi<T>(collection: string, value: T, apply: (id: string) => void): Promise<boolean> {
    setBusy(true);
    try {
      const created = await createRow(collection, value, `user-${uid()}`);
      apply(created?.id || uid());
      setNotice('Saved.');
      return true;
    } catch (e) {
      const message = e instanceof Error ? e.message : 'The staging API is unavailable.';
      setApiNotice(message);
      setNotice('This record was not saved. Check your connection and try again.');
      return false;
    } finally { setBusy(false); }
  }
  async function updateWithApi(collection: string, id: string, value: any, applyLocal: () => void): Promise<boolean> {
    const enriched = (collection === 'farmers' || collection === 'agents') && value && typeof value === 'object' && !value.zoho_bigin_status ? { ...value, zoho_bigin_status: 'Pending sync' } : value;
    try { await api("records.replace", { collection, id, value: enriched }); applyLocal(); setNotice('Saved.'); return true; }
    catch (e) { setApiNotice(e instanceof Error ? e.message : 'The staging API is unavailable.'); setNotice('This update was not saved. Check your connection and try again.'); return false; }
  }
  // --- Wizard helpers ---
  function openWizardForFarmer(f: Stored<FarmerV>) {
    const v = verifications.find(x => x.value.farmer === f.value.name);
    const fl = farmlands.find(x => x.value.farmer === f.value.name)?.value || null;
    const completed = f.value.onboardingStep ?? (f.value.status === 'Verified' ? 3 : f.value.status === 'Confirmed' ? 1 : 0);
    const start = Math.min(4, Math.max(1, completed + 1));
    setWizard({ ...wizardDefaults, name: f.value.name, phone: f.value.phone || '', latitude: f.value.latitude !== undefined ? String(f.value.latitude) : (fl?.latitude !== undefined ? String(fl.latitude) : ''), longitude: f.value.longitude !== undefined ? String(f.value.longitude) : (fl?.longitude !== undefined ? String(fl.longitude) : ''), community: f.value.village || f.value.community, state: 'Abia', lga: 'Ikwuano', ward: f.value.ward || '', clan: f.value.clan || '', village: f.value.village || '', autonomousCommunity: f.value.autonomousCommunity || '', crop: f.value.crop, program: f.value.program, gender: f.value.gender || 'Female', language: f.value.language || 'Igbo', contact: f.value.contact || 'SMS', farmerPhoto: !!v, confirmer: v?.value.confirmer || '', confirmerPhone: f.value.confirmerPhone || '', agentName: f.value.agentName || f.value.assignedAgent || '', agentId: f.value.agentId || '', farm_photo_source: f.value.farm_photo_source || 'none', farm_photo_catalog_id: f.value.farm_photo_catalog_id || '', farm_photo_label: f.value.farm_photo_label || '', farm_photo_note: f.value.farm_photo_note || '', adds_registered: f.value.adds_registered || 'Not sure', adds_id: f.value.adds_id || '', adds_ward: f.value.adds_ward || '', adds_verified: f.value.adds_verified || 'Pending', adds_verified_at: f.value.adds_verified_at || '', adds_soil_notes: f.value.adds_soil_notes || '', adds_last_checked: f.value.adds_last_checked || '', afan_id: f.value.afan_id || '', afan_verified: f.value.afan_verified || false, claimedHa: fl?.claimedHa ?? 2.0, landType: fl?.landType || 'Family Land', landlord: fl?.landlord || '', tenure: fl?.tenure || 'Family Permanent', agreementPhoto: !!fl, cropCheck: fl?.crop || f.value.crop, plantingDate: fl?.plantingDate || '2025-04-12', cropPhoto: !!fl });
    const existingAgreement = agreementFor(f.value.name);
    if (existingAgreement) { setAgreementLang((['English', 'Igbo', 'Pidgin'].includes(existingAgreement.language) ? existingAgreement.language : 'English') as AgreementLang); setAgreementReadAloud(true); setAgreementMethod(existingAgreement.method); setAgreementTypedName(existingAgreement.signedName); setAgreementSignature(existingAgreement.method === 'Written'); setAgreementThumb(existingAgreement.method === 'Thumbprint'); setAgreementVerbal(existingAgreement.method === 'Verbal'); setAgreementWitness(existingAgreement.witness); } else { resetAgreementForm(f.value.name, f.value.language || 'Igbo'); }
    setWizardFarmerId(f.id); setWizardStep(start); setWizardBoundary(fl ? [...fl.points] : []); setWizardWalkFinished(!!fl); setWizardOverlap(fl ? { overlap: fl.overlap, overlapWith: fl.overlapWith, overlapPct: fl.overlapPct } : null); setWizardShowOverlap(false); setAppTab('add'); window.scrollTo({ top: 0 }); setNotice(`${f.value.name} — continuing onboarding at Step ${start} of 4.`);
  }
  function wizardNext() {
    if (wizardStep === 1) { if (!wizard.state) { setNotice('Choose your State first, then your Local Government (LGA).'); return; } if (wizard.state !== 'Abia') { setNotice('Rice & Roots is starting with 100 hectares in Ikwuano, Abia State. Join the waitlist for your State and LGA.'); return; } if (!wizard.lga) { setNotice('Now choose your Local Government (LGA) in Abia State.'); return; } if (wizard.lga !== 'Ikwuano') { setNotice('Rice & Roots is starting in Ikwuano LGA. The other Abia LGAs are Coming Soon — join the waitlist for your LGA.'); return; } if (!wizard.name.trim() || !wizard.phone.trim()) { setNotice('Name and Phone required'); return; } const agentCheck = resolveWizardAgent(); if (agentCheck.error) { setNotice(agentCheck.error); return; } if (cfaRequireAgent && !agentCheck.matched) { setNotice('Enter your matching Agent Name + Agent ID. Both must match an agent on record.'); return; } if (agentCheck.matched) setWizard(prev => ({ ...prev, agentName: agentCheck.matched!.name, agentId: agentCheck.matched!.code })); if (!wizard.ward || !wizard.clan || !wizard.autonomousCommunity || !wizard.village) { setNotice('Choose Clan, Ward, Autonomous Community, then Village / Hamlet to continue.'); return; } const locErr = validateLocation(wizard); if (locErr) { setNotice(locErr); return; } setWizardStep(2); window.scrollTo({ top: 0 }); }
    else if (wizardStep === 2) { if (!wizard.confirmer.trim()) { setNotice('Enter the second confirmer name to continue.'); return; } setWizardStep(3); window.scrollTo({ top: 0 }); }
    else if (wizardStep === 3) {
      if (wizard.program === PILOT_PROGRAM_NAME) {
        const needsRice = wizard.pilotGrow !== 'Cassava only';
        const needsCassava = wizard.pilotGrow !== 'Rice only';
        if (needsRice && !(wizard.riceSize > 0)) { setNotice('Enter your rice farm size in hectares (0.5 - 2 ha for this pilot).'); return; }
        if (needsCassava && !(wizard.cassavaSize > 0)) { setNotice('Enter your cassava farm size in hectares.'); return; }
        if (!wizard.village) { setNotice('Choose your Ikwuano village.'); return; }
        if (!wizard.pilotNeeds.length) { setNotice('Pick at least one thing you need from FAaaS for this season.'); return; }
        if (!wizard.pilotAgreementAgreed) { setNotice('Tick “I have heard / read this and I agree” in the pilot agreement box before you continue.'); return; }
        if (!agreementTypedName.trim()) setAgreementTypedName(wizard.name.trim());
        setWizardStep(4); window.scrollTo({ top: 0 }); return;
      }
      if (!wizardWalkFinished || wizardBoundary.length < 3) { setNotice('Finish the boundary walk first (Step 3).'); return; } if (wizardOverlap?.overlap) { setNotice('Cannot continue — overlap detected. Investigate before completing.'); return; } if (!agreementTypedName.trim()) setAgreementTypedName(wizard.name.trim()); setWizardStep(4); window.scrollTo({ top: 0 });
    }
  }
  function wizardMapTap(e: React.MouseEvent<SVGSVGElement>) {
    if (wizardWalkFinished) return;
    const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / rect.width * 400); const y = Math.round((e.clientY - rect.top) / rect.height * 300);
    setWizardBoundary(prev => [...prev, pointFromXY(Math.max(0, Math.min(400, x)), Math.max(0, Math.min(300, y)))]); setWizardOverlap(null); setWizardShowOverlap(false);
  }
  function wizardSimulateWalk() { const pts = adaezePoints.map(p => ({ ...p })); setWizardBoundary(pts); setWizardWalkFinished(true); setWizardOverlap({ overlap: false, overlapWith: '', overlapPct: 0 }); setWizardShowOverlap(false); setNotice('Simulate Walk complete — polygon drawn, 1.5 ha measured. No overlap.'); }
  function wizardFinishWalk() {
    if (wizardBoundary.length < 3) { setNotice('Drop at least 3 boundary pins before finishing the walk.'); return; }
    setWizardWalkFinished(true); const ov = checkOverlap(wizardBoundary); setWizardOverlap(ov); setNotice(ov.overlap ? `Overlap check: overlaps with ${ov.overlapWith} by ${ov.overlapPct}%.` : 'Boundary drawn. Overlap check: No Overlap — Farmland Verified.');
  }
  function wizardTestOverlap() { const pts: FarmlandPoint[] = [[300, 40], [380, 55], [370, 155], [290, 145]].map(([x, y]) => pointFromXY(x, y)); setWizardBoundary(pts); setWizardWalkFinished(true); setWizardOverlap({ overlap: true, overlapWith: "Chidi's farm", overlapPct: 80 }); setWizardShowOverlap(true); setNotice("Test Overlap: This polygon overlaps with Chidi's farm by 80%. Cannot verify — investigate."); }
  function wizardResetWalk() { setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); }
  async function createAddsTaskIfNeeded(farmer: FarmerV) {
    if (!(farmer.adds_registered === 'Yes' || farmer.adds_registered === 'Not sure')) return;
    if (tasks.some(t => t.value.title === 'Verify farmer in ADDS' && t.value.farmer === farmer.name && !t.value.done)) return;
    const task: TaskV = { title: 'Verify farmer in ADDS', detail: `Check ADDS ID and ward for ${farmer.name}. Mark Verified if found, Not found if not found.${farmer.adds_id ? ` ADDS ID: ${farmer.adds_id}.` : ''}${farmer.adds_ward ? ` Ward: ${farmer.adds_ward}.` : ''}`, time: 'Today', group: 'Today', done: false, community: farmer.community, farmer: farmer.name };
    try { await createRow('tasks', task, `adds-task-${uid()}`); } catch {}
    setTasks(prev => prev.some(t => t.value.title === 'Verify farmer in ADDS' && t.value.farmer === farmer.name && !t.value.done) ? prev : [{ id: uid(), value: task }, ...prev]);
    setNotice(`ADDS task created for ${farmer.name} — Verify farmer in ADDS.`);
  }
  async function markAddsStatus(farmerName: string, status: AddsVerified) {
    const rec = farmers.find(f => f.value.name === farmerName);
    if (!rec) { setNotice(`Farmer ${farmerName} was not found.`); return; }
    const today = todayISO();
    const value: FarmerV = { ...rec.value, adds_verified: status, adds_verified_at: status === 'Verified' ? today : rec.value.adds_verified_at || '', adds_last_checked: today };
    await updateWithApi('farmers', rec.id, value, () => setFarmers(prev => prev.map(f => f.id === rec.id ? { ...f, value } : f)));
    if (status === 'Verified' || status === 'Not found') {
      const taskRec = tasks.find(t => t.value.title === 'Verify farmer in ADDS' && t.value.farmer === farmerName && !t.value.done);
      if (taskRec) { const tv = { ...taskRec.value, done: true, group: 'Done' }; updateWithApi('tasks', taskRec.id, tv, () => setTasks(prev => prev.map(t => t.id === taskRec.id ? { ...t, value: tv } : t))); }
    }
    setNotice(`${farmerName} — ADDS ${status}. Last checked ${today}.`);
  }
  async function openAddsTask(farmerName: string) {
    const farmer = farmers.find(f => f.value.name === farmerName);
    if (!farmer) { setNotice(`Farmer ${farmerName} was not found.`); return; }
    await createAddsTaskIfNeeded(farmer.value);
    const task = tasks.find(t => t.value.title === 'Verify farmer in ADDS' && t.value.farmer === farmerName && !t.value.done);
    if (task) setAddsTaskId(task.id);
    setAppTab('hq'); setHqTab('tasks'); setNotice(`ADDS verification task for ${farmerName} — check the ADDS ID and ward, then Mark Verified or Mark Not Found.`); window.scrollTo({ top: 0 });
  }
  async function saveWizardDraft() {
    if (!wizard.name.trim() || !wizard.phone.trim()) { setNotice('Name and Phone required'); return; }
    const agentCheck = resolveWizardAgent(); if (agentCheck.error) { setNotice(agentCheck.error); return; }
    if (cfaRequireAgent && !agentCheck.matched) { setNotice('Enter your matching Agent Name + Agent ID. Both must match an agent on record.'); return; }
    const completed = Math.max(0, wizardStep - 1);
    const locErr = validateLocation(wizard); if (locErr) { setNotice(locErr); return; }
    const value: FarmerV = { name: wizard.name.trim(), crop: wizard.crop, community: wizard.village || wizard.community, state: 'Abia', lga: 'Ikwuano', ward: wizard.ward, clan: wizard.clan, village: wizard.village, autonomousCommunity: wizard.autonomousCommunity, phone: wizard.phone.trim(), latitude: parseLatLon(wizard.latitude), longitude: parseLatLon(wizard.longitude), program: wizard.program, status: 'Draft', gender: wizard.gender, language: wizard.language, contact: wizard.contact, onboardingStep: completed, confirmerPhone: wizard.confirmerPhone, assignedAgent: agentCheck.matched ? agentCheck.matched.name : '', agentName: agentCheck.matched ? agentCheck.matched.name : '', agentId: agentCheck.matched ? agentCheck.matched.code : '', farm_photo_source: wizard.farm_photo_source, farm_photo_catalog_id: wizard.farm_photo_catalog_id, farm_photo_label: wizard.farm_photo_label, farm_photo_note: wizard.farm_photo_note, adds_registered: wizard.adds_registered, adds_id: wizard.adds_id.trim(), adds_ward: wizard.adds_ward.trim() || wizard.ward, adds_verified: addsVerifiedFor(wizard.adds_registered, wizard.adds_verified), adds_verified_at: wizard.adds_verified_at, adds_soil_notes: wizard.adds_soil_notes, adds_last_checked: wizard.adds_last_checked, afan_id: (wizard.afan_id || '').trim().toUpperCase(), afan_verified: (wizard.afan_id || '').trim() ? (wizard.afan_verified || false) : false };
    if (wizardFarmerId) { const existing = farmers.find(f => f.id === wizardFarmerId); if (existing && !(await updateWithApi('farmers', existing.id, value, () => setFarmers(prev => prev.map(f => f.id === existing.id ? { ...f, value } : f))))) return; }
    else if (!(await saveWithApi('farmers', value, (id) => setFarmers(prev => [...prev, { id, value }])))) return;
    await createAddsTaskIfNeeded(value);
    setNotice(`${value.name} saved as Draft / Unverified - Needs Verification. ${BIGIN_PENDING_NOTE}`); setAppTab('farmers'); setSearch(''); setCommunityFilter('All'); setFarmerFilter('Draft-Unverified'); window.scrollTo({ top: 0 });
  }
  async function completeWizardOnboarding() {
    if (!wizard.name.trim() || !wizard.phone.trim()) { setNotice('Name and Phone required'); return; }
    if (!wizard.confirmer.trim()) { setNotice('Enter the second confirmer name to continue.'); return; }
    const isPilotComplete = wizard.program === PILOT_PROGRAM_NAME;
    if (!isPilotComplete) {
      if (!wizardWalkFinished || wizardBoundary.length < 3) { setNotice('Finish the boundary walk first (Step 3).'); return; }
      if (wizardOverlap?.overlap) { setNotice('Cannot verify — overlap detected. Investigate before completing.'); return; }
    }
    if (isPilotComplete) {
      if (!wizard.pilotAgreementAgreed) { setNotice('Tick “I have heard / read this and I agree” in the pilot agreement box before completing.'); return; }
    } else if (!agreementReadAloud) { setNotice('Tick “Agent read this agreement aloud to farmer” before signing.'); return; }
    if (agreementMethod === 'Written' && !agreementSignature) { setNotice('Farmer needs to sign on screen before completing. Tap “Sign on screen”.'); return; }
    if (agreementMethod === 'Thumbprint' && !agreementThumb) { setNotice('Capture the thumbprint before completing.'); return; }
    if (agreementMethod === 'Verbal' && !agreementVerbal) { setNotice('Record the verbal YES before completing.'); return; }
    if (!agreementTypedName.trim()) { setNotice('Type the farmer name for the agreement signature.'); return; }
    if (!agreementWitness.trim()) { setNotice('Enter the witness name.'); return; }
    const agentCheck2 = resolveWizardAgent(); if (agentCheck2.error) { setNotice(agentCheck2.error); return; }
    if (cfaRequireAgent && !agentCheck2.matched) { setNotice('Enter your matching Agent Name + Agent ID. Both must match an agent on record.'); return; }
    const area = wizard.program === PILOT_PROGRAM_NAME ? Math.round(((wizard.pilotGrow !== 'Cassava only' ? wizard.riceSize : 0) + (wizard.pilotGrow !== 'Rice only' ? wizard.cassavaSize : 0)) * 10) / 10 : Math.round(wizardMeasuredHa * 10) / 10;
    const locErr2 = validateLocation(wizard); if (locErr2) { setNotice(locErr2); return; }
    const farmerValue: FarmerV = { name: wizard.name.trim(), crop: wizard.program === PILOT_PROGRAM_NAME ? wizard.pilotGrow : wizard.crop, community: wizard.village || wizard.community, state: 'Abia', lga: 'Ikwuano', ward: wizard.ward, clan: wizard.clan, village: wizard.village, autonomousCommunity: wizard.autonomousCommunity, phone: wizard.phone.trim(), latitude: parseLatLon(wizard.latitude), longitude: parseLatLon(wizard.longitude), program: wizard.program, status: 'Verified', gender: wizard.gender, language: wizard.language, contact: wizard.contact, onboardingStep: 4, confirmerPhone: wizard.confirmerPhone, assignedAgent: agentCheck2.matched ? agentCheck2.matched.name : '', agentName: agentCheck2.matched ? agentCheck2.matched.name : '', agentId: agentCheck2.matched ? agentCheck2.matched.code : '', farm_photo_source: wizard.farm_photo_source, farm_photo_catalog_id: wizard.farm_photo_catalog_id, farm_photo_label: wizard.farm_photo_label, farm_photo_note: wizard.farm_photo_note, adds_registered: wizard.adds_registered, adds_id: wizard.adds_id.trim(), adds_ward: wizard.adds_ward.trim() || wizard.ward, adds_verified: addsVerifiedFor(wizard.adds_registered, wizard.adds_verified), adds_verified_at: wizard.adds_verified_at, adds_soil_notes: wizard.adds_soil_notes, adds_last_checked: wizard.adds_last_checked, afan_id: (wizard.afan_id || '').trim().toUpperCase(), afan_verified: (wizard.afan_id || '').trim() ? (wizard.afan_verified || false) : false };
    if (wizardFarmerId) { const existing = farmers.find(f => f.id === wizardFarmerId); if (existing && !(await updateWithApi('farmers', existing.id, farmerValue, () => setFarmers(prev => prev.map(f => f.id === existing.id ? { ...f, value: farmerValue } : f))))) return; }
    else if (!(await saveWithApi('farmers', farmerValue, (id) => setFarmers(prev => [...prev, { id, value: farmerValue }])))) return;
    await createAddsTaskIfNeeded(farmerValue);
    const verValue: VerificationV = { farmer: farmerValue.name, farmSize: area, crop: wizard.program === PILOT_PROGRAM_NAME ? wizard.pilotGrow : wizard.crop, confirmer: wizard.confirmer.trim(), gps: '5.123, 7.456', verifiedAt: 'Today' };
    const existingVer = verifications.find(v => v.value.farmer === farmerValue.name);
    if (existingVer) { if (!(await updateWithApi('verifications', existingVer.id, verValue, () => setVerifications(prev => prev.map(v => v.id === existingVer.id ? { ...v, value: verValue } : v))))) return; }
    else { if (!(await saveWithApi('verifications', verValue, (id) => setVerifications(prev => [{ id, value: verValue }, ...prev])))) return; }
    const landValue: FarmlandV = { farmer: farmerValue.name, points: wizardBoundary, areaHa: area, perimeterM: Math.round(wizardMeasuredPerimeter), claimedHa: wizard.program === PILOT_PROGRAM_NAME ? area : wizard.claimedHa, latitude: parseLatLon(wizard.latitude), longitude: parseLatLon(wizard.longitude), landType: wizard.landType, landlord: wizard.landlord.trim() || 'Not recorded', tenure: wizard.tenure, crop: wizard.program === PILOT_PROGRAM_NAME ? wizard.pilotGrow : wizard.crop, plantingDate: wizard.plantingDate, overlap: false, overlapWith: '', overlapPct: 0, verifiedAt: 'Today' };
    const existingLand = farmlands.find(f => f.value.farmer === farmerValue.name);
    if (existingLand) { if (!(await updateWithApi('farmlands', existingLand.id, landValue, () => setFarmlands(prev => prev.map(f => f.id === existingLand.id ? { ...f, value: landValue } : f))))) return; }
    else { if (!(await saveWithApi('farmlands', landValue, (id) => setFarmlands(prev => [...prev, { id, value: landValue }])))) return; }
    const agreementValue: AgreementV = { farmer: farmerValue.name, method: agreementMethod, signedName: agreementTypedName.trim(), witness: agreementWitness.trim(), date: '9 Dec, 10:14am', language: agreementLang, readAloud: true, copySent: true };
    const existingAgreement = agreements.find(a => a.value.farmer === farmerValue.name);
    if (existingAgreement) { if (!(await updateWithApi('agreements', existingAgreement.id, agreementValue, () => setAgreements(prev => prev.map(a => a.id === existingAgreement.id ? { ...a, value: agreementValue } : a))))) return; }
    else { if (!(await saveWithApi('agreements', agreementValue, (id) => setAgreements(prev => [...prev, { id, value: agreementValue }])))) return; }
    setNotice(`${farmerValue.name} is now Active and saved. Agreement signed (${agreementMethod}). Copy sent via SMS. ${BIGIN_PENDING_NOTE}`); setAppTab('farmers'); setSearch(''); setCommunityFilter('All'); setFarmerFilter('All'); window.scrollTo({ top: 0 });
  }
  async function sendAgreementCopy(farmerName: string) {
    const ag = agreementFor(farmerName);
    if (!ag) { setNotice('No signed agreement yet for this farmer. Complete Step 4 Agreement first.'); return; }
    const updated: AgreementV = { ...ag, copySent: true };
    const rec = agreements.find(a => a.value.farmer === farmerName);
    if (rec) await updateWithApi('agreements', rec.id, updated, () => setAgreements(prev => prev.map(a => a.id === rec.id ? { ...a, value: updated } : a)));
    setNotice(`Agreement copy sent via SMS to ${farmerName}. Method: ${ag.method}. Witness: ${ag.witness}.`);
  }

  async function addFarmer(e: React.FormEvent) {
    e.preventDefault();
    const name = newFarmer.name.trim(); if (!name) { setNotice('Enter a farmer name to continue.'); return; }
    const value: FarmerV = { ...newFarmer, name, status: 'Pending' };
    if (!(await saveWithApi('farmers', value, (id) => setFarmers(prev => [...prev, { id, value }])))) return;
    setNewFarmer({ name: '', crop: 'Cassava', community: 'Umudim', phone: '', program: 'Fertilizer Subsidy' });
    setNotice(`${name} was saved.`);
    setAppTab('farmers'); setSearch(''); setCommunityFilter('All');
  }
  function markTaskDone(item: Stored<TaskV>) {
    const value = { ...item.value, done: true, group: 'Done' };
    updateWithApi('tasks', item.id, value, () => setTasks(prev => prev.map(t => t.id === item.id ? { ...t, value } : t)));
    setNotice(`${item.value.title} marked done.`);
  }
  function advanceHarvest(item: Stored<HarvestV>) {
    const idx = stages.indexOf(item.value.stage); if (idx >= stages.length - 1) return;
    const value = { ...item.value, stage: stages[idx + 1] };
    updateWithApi('harvests', item.id, value, () => setHarvests(prev => prev.map(h => h.id === item.id ? { ...h, value } : h)));
    setNotice(`${item.value.farmer} moved to ${value.stage}.`);
  }
  async function recordHarvest(e: React.FormEvent) {
    e.preventDefault();
    const value: HarvestV = { ...newHarvest, stage: 'Ready' };
    await saveWithApi('harvests', value, (id) => setHarvests(prev => [...prev, { id, value }]));
    setNotice(`Harvest recorded for ${value.farmer}.`);
  }
  function startSend() {
    if (!broadcastMsg.trim()) { setNotice('Write a broadcast message first.'); return; }
    if (!confirmSend) { setConfirmSend(true); return; }
    setSending(true); setSendProgress(0); setSendDone(false);
    const iv = setInterval(() => {
      setSendProgress(p => {
        if (p >= 100) { clearInterval(iv); return 100; }
        return p + 20;
      });
    }, 220);
    setTimeout(async () => {
      clearInterval(iv); setSendProgress(100); setSending(false); setSendDone(true); setConfirmSend(false);
      const value: BroadcastV = { message: broadcastMsg, community: bleCommunity, program: bleProgram, recipients, created: 'Just now' };
      await saveWithApi('broadcasts', value, (id) => setBroadcasts(prev => [{ id, value }, ...prev]));
      setNotice(`Sent to ${recipients} farmers ✓ — Delivered ${Math.max(0, recipients - 2)} • Replied YES ${Math.min(14, Math.max(0, recipients - 2))}.`);
      setBroadcastTab('history');
    }, 1300);
  }
  async function simulateReply() {
    const pool: ReplyV[] = [
      { farmer: 'Sample Farmer 5', text: 'YES', kind: 'Confirmed' },
      { farmer: 'Sample Farmer 2', text: 'I no understand', kind: 'Follow-up needed' },
      { farmer: 'Sample Farmer 6', text: 'YES', kind: 'Confirmed' },
      { farmer: 'Sample Farmer 3', text: 'YES', kind: 'Confirmed' },
    ];
    const value = pool[replyCycle % pool.length]; setReplyCycle(c => c + 1);
    await saveWithApi('replies', value, (id) => setReplies(prev => [{ id, value }, ...prev]));
    if (value.kind === 'Confirmed') {
      const farmer = farmers.find(f => f.value.name === value.farmer);
      if (farmer && farmer.value.status !== 'Confirmed' && farmer.value.status !== 'Verified') {
        const fv = { ...farmer.value, status: 'Confirmed' };
        updateWithApi('farmers', farmer.id, fv, () => setFarmers(prev => prev.map(f => f.id === farmer.id ? { ...f, value: fv } : f)));
      }
      setNotice(`${value.farmer} replied YES and moved to Confirmed.`);
    } else {
      const task: TaskV = { title: `Follow up ${value.farmer} — explain message`, detail: `Farmer replied “${value.text}”`, time: 'Today • 3:00 PM', group: 'Today', done: false };
      await saveWithApi('tasks', task, (id) => setTasks(prev => [...prev, { id, value: task }]));
      setNotice(`Follow-up task created for ${value.farmer}.`);
    }
    setBroadcastTab('replies');
  }

  // ---------- Trust workflow ----------
  async function submitVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!verifyConfirmer.trim()) { setNotice('Enter the second confirmer name to continue.'); return; }
    const value: VerificationV = { farmer: verifyFarmer, farmSize: verifyFarmSize, crop: verifyCrop, confirmer: verifyConfirmer.trim(), gps: '5.123, 7.456', verifiedAt: 'Today' };
    await saveWithApi('verifications', value, (id) => setVerifications(prev => [{ id, value }, ...prev]));
    const farmer = farmers.find(f => f.value.name === verifyFarmer);
    if (farmer) {
      const fv = { ...farmer.value, status: 'Verified' };
      updateWithApi('farmers', farmer.id, fv, () => setFarmers(prev => prev.map(f => f.id === farmer.id ? { ...f, value: fv } : f)));
    }
    setVerifyPhoto(false); setVerifyConfirmer('');
    setNotice(`${verifyFarmer} is now Verified — ADDS + farm photo + GPS recorded. Programs progress increased.`);
    setVerifyStep(2);
  }
  function handleMapTap(e: React.MouseEvent<SVGSVGElement>) {
    if (walkFinished) return;
    const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / rect.width * 400);
    const y = Math.round((e.clientY - rect.top) / rect.height * 300);
    setBoundaryPoints(prev => [...prev, pointFromXY(Math.max(0, Math.min(400, x)), Math.max(0, Math.min(300, y)))]);
    setOverlapResult(null); setShowOverlapMap(false);
  }
  function simulateWalk() {
    const pts = adaezePoints.map(p => ({ ...p }));
    setBoundaryPoints(pts); setWalkFinished(true);
    const ov = checkOverlap(pts);
    // Adaeze's own sample polygon is the reference — a fresh walk of the same farm is not an overlap with Chidi.
    setOverlapResult({ overlap: false, overlapWith: '', overlapPct: 0 });
    setShowOverlapMap(false);
    setNotice('Simulate Walk complete — polygon drawn for Adaeze, 1.5 ha measured. No overlap.');
    void ov;
  }
  function finishWalk() {
    if (boundaryPoints.length < 3) { setNotice('Drop at least 3 boundary pins before finishing the walk.'); return; }
    setWalkFinished(true);
    const ov = checkOverlap(boundaryPoints);
    setOverlapResult(ov);
    setNotice(ov.overlap ? `Overlap check: overlaps with ${ov.overlapWith} by ${ov.overlapPct}%.` : 'Boundary drawn. Overlap check: No Overlap — Farmland Verified.');
  }
  function testOverlap() {
    const pts: FarmlandPoint[] = [[300, 40], [380, 55], [370, 155], [290, 145]].map(([x, y]) => pointFromXY(x, y));
    setBoundaryPoints(pts); setWalkFinished(true);
    setOverlapResult({ overlap: true, overlapWith: "Chidi's farm", overlapPct: 80 });
    setShowOverlapMap(true);
    setNotice('Test Overlap: This polygon overlaps with Chidi\'s farm by 80%. Cannot verify — investigate.');
  }
  function resetWalk() { setBoundaryPoints([]); setWalkFinished(false); setOverlapResult(null); setShowOverlapMap(false); }
  async function completeFarmlandVerification() {
    if (!walkFinished || boundaryPoints.length < 3) { setNotice('Finish the boundary walk first (Step 2).'); return; }
    if (overlapResult?.overlap) { setNotice('Cannot verify — overlap detected. Investigate before completing.'); return; }
    const verifyCoords = coordsForFarmer(verifyFarmer); const value: FarmlandV = { farmer: verifyFarmer, points: boundaryPoints, areaHa: Math.round(measuredHa * 10) / 10, perimeterM: Math.round(measuredPerimeter), claimedHa, latitude: verifyCoords?.latitude, longitude: verifyCoords?.longitude, landType, landlord: landlord.trim() || 'Not recorded', tenure, crop: cropCheck, plantingDate, overlap: false, overlapWith: '', overlapPct: 0, verifiedAt: 'Today' };
    const existing = farmlands.find(f => f.value.farmer === verifyFarmer);
    if (existing) {
      await updateWithApi('farmlands', existing.id, value, () => setFarmlands(prev => prev.map(f => f.id === existing.id ? { ...f, value } : f)));
    } else {
      await saveWithApi('farmlands', value, (id) => setFarmlands(prev => [...prev, { id, value }]));
    }
    setNotice(`${verifyFarmer} — Farmland Verified ✓ ${value.areaHa} ha. Saved.`);
    setVerifyStep(1);
  }
  function confirmCollect(item: Stored<DeliveryV>) {
    const value = { ...item.value, status: 'Collected', collected: item.value.expected, date: 'Today' };
    updateWithApi('deliveries', item.id, value, () => setDeliveries(prev => prev.map(d => d.id === item.id ? { ...d, value } : d)));
    setConfirmCollectId(null);
    setNotice(`${item.value.farmer} collected ${value.collected} bags. Farmer signed / thumbprint / photo captured.`);
  }
  async function reportMissing(item: Stored<DeliveryV>) {
    const ticket = String(Math.max(0, ...complaints.map(c => Number(c.value.ticket) || 0)) + 1).padStart(3, '0');
    const value: ComplaintV = { ticket, farmer: item.value.farmer, category: 'Delivery', description: `Missing / damaged input reported for ${item.value.farmer} — ${item.value.program}. Expected ${item.value.expected} bags.`, status: 'Open', assigned: 'Chiamaka', created: 'Just now' };
    await saveWithApi('complaints', value, (id) => setComplaints(prev => [{ id, value }, ...prev]));
    setNotice(`Complaint #${ticket} created for ${item.value.farmer}.`);
    setAppTab('complaints');
  }
  async function submitPayment(e: React.FormEvent) {
    e.preventDefault();
    if (farmers.find(f => f.value.name === payFarmer)?.value.status === 'Draft') { setNotice('Cannot deliver - Farmer not verified yet. Complete verification first.'); return; }
    if (!hasAgreement(payFarmer)) { setNotice('Cannot pay - Agreement not signed yet. Complete Step 4 Agreement first.'); return; }
    const total = Math.round(payWeight * payPriceKg);
    const value: PaymentV = { farmer: payFarmer, crop: farmers.find(f => f.value.name === payFarmer)?.value.crop || 'Cassava', weight: payWeight, pricePerKg: payPriceKg, total, farmerShare: Math.round(total * 0.95), faaasShare: Math.round(total * 0.05), agentShare: 0, status: 'Paid', datePaid: 'Today' };
    await saveWithApi('payments', value, (id) => setPayments(prev => [{ id, value }, ...prev]));
    setReceipt(value);
    setNotice(`${payFarmer} marked Paid + receipt SMS sent. ${fmt(value.farmerShare)} to farmer.`);
  }
  async function submitComplaint(e: React.FormEvent) {
    e.preventDefault();
    if (!complaintDesc.trim()) { setNotice('Describe the complaint to continue.'); return; }
    const ticket = String(Math.max(0, ...complaints.map(c => Number(c.value.ticket) || 0)) + 1).padStart(3, '0');
    const value: ComplaintV = { ticket, farmer: complaintFarmer, category: complaintCategory, description: complaintDesc.trim(), status: 'Open', assigned: 'Chiamaka', created: 'Just now' };
    await saveWithApi('complaints', value, (id) => setComplaints(prev => [{ id, value }, ...prev]));
    setComplaintDesc('');
    setNotice(`Ticket #${ticket} created for ${complaintFarmer}.`);
  }
  function resolveComplaint(item: Stored<ComplaintV>) {
    const value = { ...item.value, status: 'Resolved' };
    updateWithApi('complaints', item.id, value, () => setComplaints(prev => prev.map(c => c.id === item.id ? { ...c, value } : c)));
    setNotice(`Ticket #${item.value.ticket} marked Resolved.`);
  }
  async function simulateComplaint() {
    const pool: ComplaintV[] = [
      { ticket: '', farmer: 'Sample Farmer 5', category: 'Delivery', description: 'My fertilizer bags arrived late', status: 'Open', assigned: 'Chiamaka', created: 'Just now' },
      { ticket: '', farmer: 'Sample Farmer 4', category: 'Money', description: 'Payment amount does not match my weight', status: 'Open', assigned: 'Chiamaka', created: 'Just now' },
      { ticket: '', farmer: 'Sample Farmer 6', category: 'Agent Behaviour', description: 'Agent did not visit on the promised day', status: 'Open', assigned: 'Chiamaka', created: 'Just now' },
    ];
    const base = pool[complaintCycle % pool.length]; setComplaintCycle(c => c + 1);
    const ticket = String(Math.max(0, ...complaints.map(c => Number(c.value.ticket) || 0)) + 1).padStart(3, '0');
    const value = { ...base, ticket };
    await saveWithApi('complaints', value, (id) => setComplaints(prev => [{ id, value }, ...prev]));
    setNotice(`Test ticket #${ticket} added for ${value.farmer}.`);
  }
  async function sendNextSeason(farmerName: string, amount: number) {
    const value: NextSeasonV = { farmer: farmerName, message: `Thank you ${farmerName}. You received ${fmt(amount)}. Dry Season Training invite + next offer coming next season.`, sentAt: 'Today' };
    await saveWithApi('next_season', value, (id) => setNextSeason(prev => [{ id, value }, ...prev]));
    setNotice('Thank-you SMS + Dry Season Training Invite sent');
  }

  const collectedKg = weighings.reduce((s, w) => s + w.kg, 0);
  const aggregatorTargetKg = 15000;
  const aggregatorTotal = collectedKg * 180;
  const aggregatorFarmerShare = Math.round(aggregatorTotal * 0.95);
  const aggregatorFaaasShare = aggregatorTotal - aggregatorFarmerShare;
  const journeySteps = [
    { title: 'SMS Received', farmerDid: 'Adaeze received a bulk SMS on her feature phone.', agentDid: 'Agent sent a broadcast to Umudim farmers.', proof: 'SMS log — Bulk SMS sent, Delivered ✓', status: 'Delivered ✓' },
    { title: 'Replied YES', farmerDid: 'Adaeze replied YES to confirm she wants the support.', agentDid: 'Agent saw the YES reply in Broadcast replies.', proof: 'SMS log — Reply: YES', status: 'Confirmed ✓' },
    { title: 'Verified', farmerDid: 'Adaeze showed her ID and walked her farm boundary with the agent.', agentDid: 'Agent checked ID, took a farm photo and mapped the boundary.', proof: 'Photo + GPS + ID — 1.5 ha', status: 'Verified ✓ 1.5 ha' },
    { title: 'Input Collected', farmerDid: 'Adaeze came to Umudim Hall and collected 2 bags.', agentDid: 'Agent counted bags and recorded the collection at the hub.', proof: 'Signature / thumbprint — 2 bags collected', status: 'Collected ✓' },
    { title: 'Planted + Photo', farmerDid: 'Adaeze planted within 7 days.', agentDid: 'Agent followed up and took a photo of the planted farm.', proof: 'Photo — Planted, photo taken', status: 'Planted ✓' },
    { title: 'Harvested', farmerDid: 'Adaeze harvested 420kg of cassava.', agentDid: 'Agent recorded the harvest and checked expected yield.', proof: 'Harvest log — 420kg harvested', status: 'Harvested ✓ 420kg' },
    { title: 'Delivered + Paid', farmerDid: 'Adaeze delivered her harvest to the aggregator through FAaaS.', agentDid: 'Agent weighed, logged and paid with a receipt SMS.', proof: 'Receipt SMS — Paid ₦71,820', status: 'Paid ₦71,820 ✓' },
  ];
  async function saveVisitRecord(e?: React.FormEvent) {
    e?.preventDefault();
    if (!recordSigned) { setNotice('Ask the farmer to sign / thumbprint before saving.'); return; }
    const at = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());
    const value: VisitV = { farmer: recordFarmer, type: recordType, note: recordNote.trim() || `${recordType} visit recorded on the farm.`, gps: '5.123, 7.456', recordedAt: at, photo: recordPhoto, signed: true, agent: 'Chiamaka' };
    await saveWithApi('visits', value, (id) => setVisits(prev => [{ id, value }, ...prev]));
    const task: TaskV = { title: `${recordType} visit — ${recordFarmer}`, detail: `Recorded on farm • GPS ${value.gps} • Photo + Signature`, time: at, group: 'Done', done: true };
    await saveWithApi('tasks', task, (id) => setTasks(prev => [...prev, { id, value: task }]));
    setRecordSaved(true); setRecordSavedAt(at);
    setNotice(`Visit saved offline ✓ Proof: GPS + Photo + Signature + Timestamp. It now appears in ${recordFarmer}'s timeline.`);
  }
  async function addWeighing(e?: React.FormEvent) {
    e?.preventDefault();
    if (weighKg <= 0) { setNotice('Enter a weight above 0kg.'); return; }
    setWeighings(prev => [...prev, { farmer: weighFarmer, kg: weighKg, grade: weighGrade, pricePerKg: 180 }]);
    setNotice(`${weighFarmer}: ${weighKg}kg weighed, graded ${weighGrade} and logged at Umudim Hall.`);
  }
  function farmerStepFor(program: ProgramV, farmerName: string) {
    if (program.name.includes('Fertilizer') && farmerName === 'Sample Farmer 1') return 3;
    const f = farmers.find(x => x.value.name === farmerName);
    if (!f) return 1;
    if (f.value.status === 'Verified') return 3;
    if (f.value.status === 'Confirmed') return 2;
    if (f.value.status === 'Draft') return 0;
    return 1;
  }
  function startIntake() {
    setIntakeOpen(true); setIntakeStep(1); setPublishResult(null);
    setIntakePartner('Federal Ministry of Agriculture'); setIntakeName('Fertilizer Subsidy 2026'); setIntakeDate('2026-02-02'); setIntakeSource('PDF'); setIntakeRaw(demoRawText); setIntakePdf(false);
    setConverted(false); setExWho('Smallholder farmers 0.5 - 2 ha'); setExBenefit('2 bags NPK at 50% off - Farmer pays ₦15,000'); setExDeadline('30th March'); setExDocs('ID + Farm Photo + Verified Farmland'); setExWhere('Umudim Hall'); setExVerified(true);
    setDraftFarmerSteps([...defaultFarmerSteps]); setDraftAgentTasks([...defaultAgentTasks]); setIntakeLang('English'); setEditingStep(null);
    window.scrollTo({ top: 0 });
  }
  function runConvert() {
    if (!intakeRaw.trim()) { setNotice('Paste the raw program text first.'); return; }
    setConverting(true);
    setTimeout(() => {
      setConverting(false); setConverted(true);
      if (intakeRaw.toLowerCase().includes('cassava')) { setExWho('Cassava farmers 0.5 - 2 ha'); setExBenefit('Cassava stems + planting support'); }
      setNotice('AI extraction complete — review and edit the clean fields below.');
    }, 1000);
  }
  async function publishProgram() {
    const name = intakeName.trim();
    if (!name) { setNotice('Enter a program name to continue.'); return; }
    if (draftFarmerSteps.length === 0 || draftAgentTasks.length === 0) { setNotice('Keep at least one farmer step and one agent task.'); return; }
    const programValue: ProgramV = { name, partner: intakePartner, benefit: exBenefit, deadline: exDeadline, status: 'Active', who: exWho, documents: exDocs, where: exWhere, partnerVerified: exVerified, sourceType: intakeSource, receivedDate: intakeDate, rawText: intakeRaw, pdfAttached: intakePdf, farmerSteps: draftFarmerSteps, agentTasks: draftAgentTasks, sent: 24, delivered: 22, yes: 14, verified: 12, collected: 10, paid: 8 };
    const taskRows: TaskV[] = draftAgentTasks.map((title, i) => ({ title, detail: `${name} • Agent task ${i + 1}`, time: i === 0 ? 'Today • 9:00 AM' : 'Today', group: 'Today', done: false }));
    setBusy(true);
    let saved = 0; let error: string | null = null;
    let createdProgramId = '';
    try {
      const created = await createRow('programs', programValue, `program-${uid()}`);
      createdProgramId = created?.id || '';
      for (const row of taskRows) { await createRow('tasks', row, `program-task-${uid()}`); saved += 1; }
    } catch (e) { error = e instanceof Error ? e.message : String(e); }
    let reloadError: string | null = null;
    try { await reloadRecords(); } catch (e) { reloadError = e instanceof Error ? e.message : String(e); }
    if (error) {
      const localId = createdProgramId || uid();
      setProgramRecords(prev => programRecords.some(p => p.value.name === name) ? prev : [...prev, { id: localId, value: programValue }]);
      const localTasks = taskRows.slice(saved).map((value) => ({ id: uid(), value }));
      setTasks(prev => [...prev, ...localTasks]);
      setApiNotice('Saved data is unavailable right now. This program is shown locally and will not persist until the connection returns.');
    }
    setPublishResult({ saved, remaining: taskRows.length - saved, error, reloadError });
    setBusy(false);
    if (!error) setNotice(`Program Published! ${draftFarmerSteps.length} Farmer Steps + ${draftAgentTasks.length} Agent Tasks created. Bulk SMS ready to send.`);
    setBroadcastReadyProgram(name); setBroadcastReadyMsg(`Ready to send to 24 farmers for ${name}`);
    setBleProgram(name); setBroadcastMsg(`Good morning. ${name} is available. ${exBenefit}. Reply YES to confirm your visit. Deadline ${exDeadline}.`); setBroadcastTab('send');
    setIntakeOpen(false); setSelectedProgramId(null); setAppTab('programs'); window.scrollTo({ top: 0 });
  }
  function openProgramDetail(id: string) { setSelectedProgramId(id); setDetailTab('steps'); setDetailFarmer('Sample Farmer 1'); window.scrollTo({ top: 0 }); }
  function sendBroadcastForProgram(p: ProgramV) {
    setBleProgram(p.name); setBroadcastMsg(`Good morning. ${p.name} is available. ${p.benefit}. Reply YES to confirm your visit. Deadline ${p.deadline}.`); setBroadcastReadyProgram(p.name); setBroadcastReadyMsg(`Ready to send to 24 farmers for ${p.name}`); setBroadcastTab('send'); setAppTab('broadcast'); window.scrollTo({ top: 0 }); setNotice(`Broadcast ready for ${p.name}.`);
  }
  const agentCommunity = joinedAgent?.community || '';
  const agentOnly = agentMode && !showDemoData && !!joinedAgent;
  const isAgentFlow = agentMode && !!joinedAgent;
  const farmerOf = (name: string) => farmers.find(f => f.value.name === name)?.value;
  const farmerCommunityOf = (name: string) => farmerOf(name)?.community || '';
  const farmerAssignedToAgent = (name: string) => !!joinedAgent && isRecordForAgent(farmerOf(name) || {}, joinedAgent);
  const inAgentScope = (community?: string) => !agentOnly || false;
  const scopedFarmers = agentOnly ? farmers.filter(f => isRecordForAgent(f.value, joinedAgent)) : farmers;
  const scopedTasks = agentOnly ? tasks.filter(t => isTaskForAgent(t.value, joinedAgent)) : tasks;
  const scopedHarvests = agentOnly ? harvests.filter(h => farmerAssignedToAgent(h.value.farmer)) : harvests;
  const scopedPayments = agentOnly ? payments.filter(p => farmerAssignedToAgent(p.value.farmer)) : payments;
  const scopedBroadcasts = agentOnly ? broadcasts.filter(b => isRecordForAgent(b.value, joinedAgent)) : broadcasts;
  const displayFarmers = agentOnly ? scopedFarmers : farmers;
  const displayTasks = agentOnly ? scopedTasks : tasks;
  const displayHarvests = agentOnly ? scopedHarvests : harvests;
  const displayPayments = agentOnly ? scopedPayments : payments;
  const displayBroadcasts = agentOnly ? scopedBroadcasts : broadcasts;
  const displayDeliveries = agentOnly ? deliveries.filter(d => farmerAssignedToAgent(d.value.farmer)) : deliveries;
  const displayReplies = agentOnly ? replies.filter(r => farmerAssignedToAgent(r.value.farmer)) : replies;
  const displayTasksToday = displayTasks.filter(t => t.value.group === 'Today' && !t.value.done);
  const filteredPrograms = programsDisplay.filter(p => programFilter === 'All' || p.status === programFilter);
  const filteredFarmers = displayFarmers.filter(f => {
    const q = search.trim().toLowerCase();
    const matchesQ = !q || f.value.name.toLowerCase().includes(q) || f.value.crop.toLowerCase().includes(q) || (f.value.village || '').toLowerCase().includes(q) || (f.value.community || '').toLowerCase().includes(q) || (f.value.adds_id || '').toLowerCase().includes(q) || (f.value.adds_ward || '').toLowerCase().includes(q) || (f.value.afan_id || '').toLowerCase().includes(q);
    const matchesC = communityFilter === 'All' || f.value.clan === communityFilter || f.value.community === communityFilter || (f.value.village || '') === communityFilter || (communityFilter === 'Awomukwu' && isAwomukwuVillage(f.value.village)) || (isAwomukwuVillage(communityFilter) && (f.value.village === 'Awomukwu' || isAwomukwuVillage(f.value.village)));
    const fl = farmlandFor(f.value.name);
    const matchesF = farmerFilter === 'All' ? true : farmerFilter === 'Verified' ? f.value.status === 'Verified' : farmerFilter === 'Draft-Unverified' ? f.value.status !== 'Verified' : farmerFilter === 'Farmland Verified' ? !!fl : farmerFilter === 'Overlap Issue' ? !!fl?.overlap : true;
    const matchesAfan = afanFilter === 'All' ? true : afanFilter === 'Has AFAN ID' ? !!(f.value.afan_id || '').trim() : !(f.value.afan_id || '').trim();
    return matchesQ && matchesC && matchesF && matchesAfan;
  });
  const addsTotal = farmers.length;
  const addsVerifiedCount = farmers.filter(f => (f.value.adds_verified || 'Pending') === 'Verified').length;
  const addsCoveragePct = addsTotal ? Math.round(addsVerifiedCount / addsTotal * 100) : 0;
  const addsNotYet = farmers.filter(f => (f.value.adds_verified || 'Pending') !== 'Verified');
  const addsNotYetCount = addsNotYet.length;
  const filteredTasks = displayTasks.filter(t => taskFilter === 'All' ? true : taskFilter === 'Done' ? t.value.done : (!t.value.done && t.value.group === taskFilter));
  const filteredFaq = appFaqs.filter(f => {
    const q = faqSearch.trim().toLowerCase();
    return (faqFilter === 'All' || f.cat === faqFilter) && (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
  });
  const newHarvestTotal = newHarvest.bags * newHarvest.price;
  const filteredPayments = scopedPayments.filter(p => payFilter === 'All' || p.value.status === payFilter);
  const payTotal = Math.round(payWeight * payPriceKg);
  const currentProfile = appTab === 'hq' ? { key: 'hq', greetingName: 'Adaeze', fullName: 'Adaeze Eze - HQ Admin', role: 'HQ Manager • Owerri HQ', initials: 'HQ', kpis: [{ v: '248', l: 'Total Farmers' }, { v: '342.5 ha', l: 'Farmland Verified' }, { v: '4', l: 'Programs Active' }, { v: '₦28.45m', l: 'Paid to Farmers' }] } : homeView === 'farmer' ? { key: 'farmer', greetingName: 'Adaeze', fullName: 'Adaeze Okonkwo - Farmer', role: 'Farmer • Umudim', initials: 'AO', kpis: [{ v: '1.5 ha', l: 'Farm Size' }, { v: 'Verified ✓', l: 'Status' }, { v: '420kg', l: 'Harvest' }, { v: '₦71,820', l: 'Paid' }] } : homeView === 'aggregator' ? { key: 'aggregator', greetingName: 'Green Harvest', fullName: 'Green Harvest Ltd - Aggregator', role: 'Aggregator • Umudim', initials: 'GH', kpis: [{ v: '15 tons', l: 'Demand' }, { v: '1.54 tons', l: 'Collected' }, { v: '₦180/kg', l: 'Price' }, { v: 'Pending', l: 'Payment' }] } : joinedAgent ? { key: 'agent', greetingName: joinedAgent.name.split(' ')[0], fullName: `${joinedAgent.name} - FAaaS Agent`, role: `Field Agent • ${joinedAgent.community} • Agent ID ${joinedAgent.agentId || ''}`, initials: agentInitials, kpis: [{ v: '0', l: 'Farmers' }, { v: '0', l: 'Verified' }, { v: '3', l: 'Tasks Today' }, { v: '0', l: 'Harvest Ready' }] } : { key: 'agent', greetingName: 'Chiamaka', fullName: 'Chiamaka Okafor', role: 'Field Agent • Umudim', initials: 'CO', kpis: [{ v: String(totalFarmers), l: 'Farmers' }, { v: String(verifiedCount), l: 'Verified' }, { v: String(tasksToday.length), l: 'Tasks Today' }, { v: String(harvests.filter(h => h.value.stage === 'Ready').length), l: 'Harvest Ready' }] };
  const greenCard = currentProfile.key === 'farmer' ? { title: 'Your Farm Update', lines: ['Fertilizer Subsidy: Step 3 of 5 - Next: Come to Umudim Hall Friday with ₦15,000', 'Your farm 1.5 ha verified ✓', 'Your harvest 420kg - Paid ₦71,820 ✓', 'Next payment: Cassava off-take, Friday'], button: 'View My Journey', notification: 'Your update: Fertilizer Subsidy Step 3 of 5 — come to Umudim Hall Friday with ₦15,000. Your 420kg harvest is paid.' } : currentProfile.key === 'aggregator' ? { title: 'Harvest Ready', lines: ['Demand: 15 tons Cassava at ₦180/kg', 'Matched: 12 farmers, Collected: 9.2 / 15 tons', 'Next delivery: Friday, Umudim Hall', 'Payment due: ₦2,700,000 on delivery'], button: 'View Harvest', notification: 'Harvest update: 9.2 of 15 tons collected. Next delivery Friday at Umudim Hall. Payment due ₦2,700,000 on delivery.' } : currentProfile.key === 'hq' ? { title: 'HQ Overview', lines: ['Total Farmers: 248, Verified: 214', 'Total Paid to Farmers: ₦28,450,000', 'FAaaS Commission: ₦1,497,368', 'Active Agents: 12 (10 online, 2 offline)', 'Open Complaints: 3 - Needs attention', 'Overlaps Flagged: 2 farms'], button: 'View Full HQ Dashboard', notification: 'HQ alerts: 3 open complaints need attention, 2 farms flagged for overlap, and 2 agents are offline.' } : joinedAgent ? { title: `Welcome, Agent ${joinedAgent.name}`, lines: [`Agent ID: ${joinedAgent.agentId || ''} — share this ID with farmers.`, `You are now a FAaaS Agent in ${joinedAgent.community}.`, 'Start small: visit one farmer, listen, and write down what they need.'], button: 'Add My First Farmer', notification: `Welcome, Agent ${joinedAgent.name}. Your Agent ID is ${joinedAgent.agentId || ''}. Start with your first farmer.` } : { title: "Today's Overview", lines: ['8 farmers have not replied YES - Call them today', "3 farmers said 'I no understand' - Visit needed", '12 farmlands verified - 18.4 ha', '5 farmers ready for harvest - 2.1 tons', 'Tasks Today: 6, Done: 4, Pending: 2'], button: 'View My Tasks', notification: 'Agent notifications: 8 farmers have not replied YES, 3 need a visit, and 2 tasks are still pending.' };
  const proofItems = [
    { id: 'farm-photo', title: 'Adaeze Farm Photo', farmer: 'Sample Farmer 1', cat: 'Photos' as const, img: farmRowsImg, detail: 'Farmer Adaeze • Farm 1.5 ha • GPS 5.123, 7.456 • Date 9 Dec 10:14am • Agent Chiamaka', ai: 'AI: Cassava ✓ • 1.5 ha • Health Good • Rows 42 • Confidence 94%' },
    { id: 'portrait', title: 'Adaeze Portrait', farmer: 'Sample Farmer 1', cat: 'Photos' as const, img: farmerPortraitImg, detail: 'Farmer Sample Farmer 1 • Farmer Portrait • GPS 5.123, 7.456 • Date 9 Dec 10:14am • Agent Chiamaka', ai: 'AI: Farmer identified ✓ • Confidence 96%' },
    { id: 'weighing', title: 'Weighing Photo', farmer: 'Sample Farmer 1', cat: 'Photos' as const, img: weighingImg, detail: '420kg • Aggregator Green Harvest • Umudim Hall • Date 9 Dec 10:14am • Agent Chiamaka', ai: 'AI: 420kg weighed • Grade Good • Confidence 95%' },
    { id: 'aerial', title: 'Aerial Map', farmer: 'Sample Farmer 1', cat: 'Maps' as const, img: aerialImg, detail: 'Satellite Map • Farm Boundary Walked • 1.5 ha • GPS 5.123, 7.456 • Date 9 Dec 10:14am', ai: 'AI: Boundary walked • 1.5 ha • Overlap check ready' },
    { id: 'agreement', title: 'Agreement Signature', farmer: 'Sample Farmer 1', cat: 'Signatures' as const, img: '', detail: 'Agreement • Verbal • Signed Sample Farmer 1 • Witness Chiamaka Okafor • Date 9 Dec 10:14am', ai: 'Agreement: Verbal • Read aloud ✓ • Copy sent ✓' },
    { id: 'receipt', title: 'Delivery Receipt', farmer: 'Sample Farmer 1', cat: 'Receipts' as const, img: '', detail: '2 bags • Signed • Photo attached • Fertilizer Subsidy • Umudim Hall • Date 9 Dec 10:14am', ai: 'Receipt: 2 bags collected • Signed ✓' },
  ];
  const filteredProof = proofItems.filter(p => (proofFilter === 'All' || p.cat === proofFilter) && (!proofSearch.trim() || p.farmer.toLowerCase().includes(proofSearch.trim().toLowerCase()) || p.title.toLowerCase().includes(proofSearch.trim().toLowerCase())));
  const proofApprovedCount = Object.values(proofStatus).filter(s => s.includes('Approved')).length;
  const proofFlaggedCount = Object.values(proofStatus).filter(s => s.includes('Flagged')).length;
  const viewingProof = proofItems.find(p => p.id === proofViewer) || null;
  function approveProof(id: string) { setProofStatus(prev => ({ ...prev, [id]: 'Approved ✓' })); setNotice(`Approved ✓ — ${proofItems.find(p => p.id === id)?.title} approved. Proof KPI updated.`); }
  function submitFlagProof() { if (!proofViewer) return; if (!proofFlagReason.trim()) { setNotice('Enter a flag reason first.'); return; } setProofStatus(prev => ({ ...prev, [proofViewer]: `Flagged — ${proofFlagReason.trim()}` })); setNotice(`Flagged - moved to review: ${proofFlagReason.trim()}`); setProofFlagging(false); setProofFlagReason(''); }
  function downloadProof(id: string) { setProofDownloaded(prev => ({ ...prev, [id]: true })); setNotice(`Downloaded ✓ — ${proofItems.find(p => p.id === id)?.title} saved.`); }
  function checkProofOverlap() { setProofOverlapResult('No overlap found — Adaeze farm boundary does not overlap any other farm.'); setNotice('Overlap check complete: No overlap found.'); }
  const nav = [['The Problem', 'problem'], ['The Solution', 'solution'], ['Same Farmer', 'without-with'], ['Case Study: Awomukwu', 'case-study'], ['Join FAaaS', 'join']] as const;
  const deliveryCollected = deliveries.filter(d => d.value.status === 'Collected').length;
  const pendingVerifyCount = farmers.filter(f => f.value.status !== 'Verified').length;
  const openComplaintsCount = complaints.filter(c => c.value.status === 'Open').length;
  const deliveryPending = deliveries.filter(d => d.value.status !== 'Collected').length;

  function coordsForFarmer(name: string): { latitude: number; longitude: number } | null {
    const farmer = farmers.find(f => f.value.name === name)?.value;
    const fromFarmer = farmCoordsFrom(farmer);
    if (fromFarmer) return fromFarmer;
    const land = farmlands.find(f => f.value.farmer === name)?.value;
    return farmCoordsFrom(land);
  }
  async function saveFarmCoords(farmerName: string) {
    const lat = parseLatLon(coordLat); const lon = parseLatLon(coordLon);
    if (lat === undefined || lat < -90 || lat > 90) { setNotice('Latitude must be a number from -90 to 90.'); return; }
    if (lon === undefined || lon < -180 || lon > 180) { setNotice('Longitude must be a number from -180 to 180.'); return; }
    const rec = farmers.find(f => f.value.name === farmerName);
    if (!rec) { setNotice(`Farmer ${farmerName} was not found.`); return; }
    const value: FarmerV = { ...rec.value, latitude: lat, longitude: lon };
    await updateWithApi('farmers', rec.id, value, () => setFarmers(prev => prev.map(f => f.id === rec.id ? { ...f, value } : f)));
    const landRec = farmlands.find(f => f.value.farmer === farmerName);
    if (landRec) { const landValue: FarmlandV = { ...landRec.value, latitude: lat, longitude: lon }; updateWithApi('farmlands', landRec.id, landValue, () => setFarmlands(prev => prev.map(f => f.id === landRec.id ? { ...f, value: landValue } : f))); }
    setCoordFor(null); setCoordSavedMsg(`Farm pin saved for ${farmerName} — lat ${lat}, lon ${lon}. Live refresh is now enabled when a Bridge URL is saved.`);
    setNotice(`Farm pin saved for ${farmerName} — lat ${lat}, lon ${lon}.`);
  }
  async function refreshFromSatellite(farmerName: string) {
    const coords = coordsForFarmer(farmerName);
    setLiveRefreshFor(farmerName);
    if (!bridgeUrl) { setLiveRefreshMsg('Cannot refresh live yet — Bridge URL is empty. Save the Bridge URL in HQ > Settings first.'); setSatFormFor(farmerName); return; }
    if (!coords) { setLiveRefreshMsg('Cannot refresh live yet — No pin yet. Add lat/lon for this farm first.'); setSatFormFor(farmerName); return; }
    setLiveRefreshing(true);
    // No server bridge action is available in this deployment — the only server actions here are the records actions.
    // This app never calls the bridge directly from the browser, and it never invents NDVI.
    // When a server bridge action exists, it will POST {lat, lon} to {Bridge URL}/sentinel2/ndvi and this button will auto-save that live check.
    setLiveRefreshMsg(`Live refresh is not connected yet. No server bridge action is available in this deployment to call ${bridgeUrl}/sentinel2/ndvi with lat ${coords.latitude}, lon ${coords.longitude}. Use Add Check below to enter the NDVI from Copernicus Browser. No NDVI was invented.`);
    setNotice(`Live refresh is not connected yet — no server bridge action is available to call the bridge for ${farmerName}. Use Add Check below.`);
    setSatFormFor(farmerName);
    setLiveRefreshing(false);
  }
  const satChecksFor = (name: string) => satelliteChecks.filter(c => c.value.farmer === name).sort((a, b) => b.value.date.localeCompare(a.value.date) || b.id.localeCompare(a.id));
  const satHealthKeyFor = (name: string) => satHealthFor(satChecksFor(name).map(c => c.value));
  function openSatForm(name: string) { setSatFormFor(name); setSatDate(todayISO()); setSatNdvi(''); setSatCloud(''); setSatSize(''); setSatNotes(''); }
  async function saveSatCheck() {
    const farmer = satFormFor; if (!farmer) return;
    if (!satDate) { setNotice('Choose a check date.'); return; }
    const ndvi = Number(satNdvi); const cloud = Number(satCloud); const fieldSizeHa = Number(satSize);
    if (satNdvi.trim() === '' || Number.isNaN(ndvi) || ndvi < -1 || ndvi > 1) { setNotice('NDVI must be a number from -1 to 1.'); return; }
    if (satCloud.trim() === '' || Number.isNaN(cloud) || cloud < 0 || cloud > 100) { setNotice('Cloud % must be a number from 0 to 100.'); return; }
    if (satSize.trim() === '' || Number.isNaN(fieldSizeHa) || fieldSizeHa <= 0) { setNotice('Field size must be above 0 ha.'); return; }
    const value: SatelliteCheckV = { farmer, date: satDate, ndvi, cloud, fieldSizeHa, notes: satNotes.trim(), source: 'Manual entry' };
    await saveWithApi('satellite_checks', value, (id) => setSatelliteChecks(prev => [{ id, value }, ...prev]));
    setSatFormFor(null); setNotice(`Satellite check saved for ${farmer} — NDVI ${ndvi.toFixed(2)} on ${satDate}.`);
  }
  const SatelliteSection = ({ farmerName }: { farmerName: string }) => {
    const checks = satChecksFor(farmerName);
    const latest = checks[0]?.value; const previous = checks[1]?.value;
    const health = latest ? satHealthKey(latest.ndvi) : 'none';
    const trend = latest && previous ? (latest.ndvi - previous.ndvi > 0.02 ? 'rising' : latest.ndvi - previous.ndvi < -0.02 ? 'falling' : 'flat') : null;
    const hasVisit = verifications.some(v => v.value.farmer === farmerName) || visits.some(v => v.value.farmer === farmerName);
    const hasPhoto = verifications.some(v => v.value.farmer === farmerName) || !!farmlandFor(farmerName);
    const hasSat = checks.length > 0;
    const farmCoords = coordsForFarmer(farmerName);
    const liveDisabled = !bridgeUrl || !farmCoords || liveRefreshing;
    const liveReason = !bridgeUrl ? 'Reason: Bridge URL is empty. Save it in HQ > Settings first.' : !farmCoords ? 'Reason: No pin yet — add lat/lon to enable live refresh.' : '';
    return <section className="mt-3 rounded-2xl bg-white p-4 card-shadow"><h3 className="text-[16px] font-extrabold">Satellite Check — Sentinel-2</h3><p className="mt-1 text-[14px] text-[#5A6E63]">Free satellite check. Shows crop greenness from space, every ~5 days, 10m detail. Clouds can block it.</p><div className="mt-3 rounded-2xl bg-[#F7FAF8] p-3"><p className="font-extrabold">Farm pin</p>{farmCoords ? <p className="mt-1 text-[14px]">Latitude <strong>{farmCoords.latitude}</strong> • Longitude <strong>{farmCoords.longitude}</strong></p> : <p className="mt-1 text-[14px] font-bold">No pin yet — add lat/lon to enable live refresh</p>}<p className="mt-1 text-[13px] text-[#5A6E63]">Example: Awomukwu ~ lat 5.52, lon 7.48.</p>{coordFor === farmerName ? <div className="mt-2"><div className="grid gap-2 sm:grid-cols-2"><label className="block text-[13px] font-bold">Latitude<input type="number" min={-90} max={90} step={0.000001} value={coordLat} onChange={e => setCoordLat(e.target.value)} placeholder="5.52" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><label className="block text-[13px] font-bold">Longitude<input type="number" min={-180} max={180} step={0.000001} value={coordLon} onChange={e => setCoordLon(e.target.value)} placeholder="7.48" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label></div><div className="mt-2 flex flex-wrap gap-2"><button onClick={() => saveFarmCoords(farmerName)} disabled={busy} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white disabled:opacity-60">Save lat/lon</button><button onClick={() => setCoordFor(null)} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Cancel</button></div></div> : <button onClick={() => { setCoordFor(farmerName); setCoordLat(farmCoords ? String(farmCoords.latitude) : ''); setCoordLon(farmCoords ? String(farmCoords.longitude) : ''); setCoordSavedMsg(''); }} className="mt-2 rounded-full bg-[#0E2E1F] px-4 py-2.5 text-[13px] font-extrabold text-white">{farmCoords ? 'Edit lat/lon' : 'Add lat/lon'}</button>}{coordSavedMsg && coordFor !== farmerName && <p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">{coordSavedMsg}</p>}</div><div className="mt-3 rounded-2xl bg-[#F7FAF8] p-3"><p className="font-extrabold">Live bridge</p><p className="mt-1 text-[14px] [overflow-wrap:anywhere]">{bridgeUrl ? `Bridge URL saved: ${bridgeUrl}` : 'No Bridge URL saved — set it in HQ > Settings.'}</p><p className="mt-1 text-[13px] text-[#5A6E63]">Live refresh goes through the server bridge action only. This app never calls the bridge directly from the browser, and it never invents NDVI.</p><button onClick={() => refreshFromSatellite(farmerName)} disabled={liveDisabled} className="mt-2 w-full rounded-full bg-[#1A7A4A] px-5 py-3.5 text-[14px] font-extrabold text-white disabled:opacity-50">{liveRefreshing && liveRefreshFor === farmerName ? 'Checking…' : 'Refresh from Satellite (Live)'}</button>{liveDisabled && <p className="mt-2 text-[13px] font-bold">{liveReason}</p>}{liveRefreshFor === farmerName && liveRefreshMsg && <p role="status" className="mt-2 rounded-2xl bg-[#FFF3C4] px-3 py-2 text-[13px] font-bold [overflow-wrap:anywhere]">{liveRefreshMsg}</p>}</div><p className="mt-2 text-[14px] font-extrabold">Verified = visit + photo + satellite</p><p className="mt-1 text-[14px]">Visit {hasVisit ? '✓' : '○'} • Photo {hasPhoto ? '✓' : '○'} • Satellite {hasSat ? '✓' : '○'}</p>{hasVisit && hasPhoto && hasSat ? <p className="mt-1 rounded-2xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-extrabold text-[#1A7A4A]">Verified ✓ — visit + photo + satellite</p> : <p className="mt-1 text-[13px] text-[#5A6E63]">Not fully verified yet — all three checks are needed.</p>}{checks.length === 0 ? <div className="mt-3"><p className="rounded-2xl bg-[#F7FAF8] px-3 py-3 text-[14px] font-bold">No satellite check yet</p><button onClick={() => openSatForm(farmerName)} className="mt-2 rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Add satellite check</button></div> : <div className="mt-3"><div className="rounded-2xl bg-[#F7FAF8] p-3"><p className="text-[14px]">Latest: <strong>{latest!.date}</strong> • NDVI <strong>{latest!.ndvi.toFixed(2)}</strong> • Cloud {latest!.cloud}% • Field {latest!.fieldSizeHa} ha</p><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${((latest!.ndvi + 1) / 2) * 100}%` }} /></div><p className="mt-2"><span className="inline-block rounded-full bg-[#1A7A4A] px-2 py-1 text-[12px] font-bold text-white">{satHealthLabel(health)}</span>{latest!.source && <span className="ml-2 inline-block rounded-full bg-[#E8F2EB] px-2 py-1 text-[12px] font-bold text-[#1A7A4A]">{latest!.source}</span>}</p>{latest!.cloud > 30 && <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-3 py-2 text-[13px] font-bold">Cloudy pass — NDVI may be too low.</p>}{trend && <p className="mt-2 text-[14px] font-bold">Trend: {trend} — NDVI {previous!.ndvi.toFixed(2)} to {latest!.ndvi.toFixed(2)}</p>}{latest!.notes && <p className="mt-1 text-[14px] [overflow-wrap:anywhere]">Notes: {latest!.notes}</p>}</div><div className="mt-2 space-y-2">{checks.map(c => <p key={c.id} className="rounded-2xl bg-white p-3 text-[13px]"><strong>{c.value.date}</strong> • NDVI {c.value.ndvi.toFixed(2)} • {satHealthLabel(satHealthKey(c.value.ndvi))} • Cloud {c.value.cloud}% • {c.value.fieldSizeHa} ha{c.value.cloud > 30 ? ' • Cloudy pass — NDVI may be too low.' : ''}{c.value.source ? ` • ${c.value.source}` : ''}{c.value.notes ? ` • ${c.value.notes}` : ''}</p>)}</div><button onClick={() => openSatForm(farmerName)} className="mt-2 rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Add satellite check</button></div>}{satFormFor === farmerName && <form onSubmit={(e) => { e.preventDefault(); saveSatCheck(); }} className="mt-3 rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">Add satellite check — {farmerName}</p><label className="mt-3 block text-[13px] font-bold">Check date<input type="date" value={satDate} onChange={e => setSatDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><div className="grid gap-3 sm:grid-cols-3"><label className="mt-3 block text-[13px] font-bold">NDVI (-1 to 1)<input type="number" min={-1} max={1} step={0.01} value={satNdvi} onChange={e => setSatNdvi(e.target.value)} placeholder="0.00" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Cloud % (0-100)<input type="number" min={0} max={100} step={1} value={satCloud} onChange={e => setSatCloud(e.target.value)} placeholder="0" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Field size (ha)<input type="number" min={0.1} step={0.1} value={satSize} onChange={e => setSatSize(e.target.value)} placeholder="1.5" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label></div><label className="mt-3 block text-[13px] font-bold">Notes<textarea value={satNotes} onChange={e => setSatNotes(e.target.value)} rows={2} placeholder="What did the pass show?" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><p className="mt-3 text-[13px] text-[#5A6E63]">Get NDVI from Copernicus Browser: search village, pick Sentinel-2 L2A + NDVI, copy NDVI + cloud + date here.</p><div className="mt-3 flex flex-wrap gap-2"><button disabled={busy} className="rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save satellite check'}</button><button type="button" onClick={() => setSatFormFor(null)} className="rounded-full bg-white px-5 py-3 text-[14px] font-extrabold card-shadow">Cancel</button></div></form>}</section>;
  };
  const [cfaRequireAgent, setCfaRequireAgent] = useState(false);
  // Scroll lock for overlays (menu / waitlist / in-app menu) — always released on close.
  useEffect(() => {
    const locked = menuOpen || waitlistOpen || appMenuOpen || view === 'app';
    if (!locked) { document.body.style.overflow = ''; return; }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev === 'hidden' ? '' : prev; };
  }, [menuOpen, waitlistOpen, appMenuOpen, view]);
  // Escape closes overlays.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAppMenuOpen(false); setWaitlistOpen(false); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  // Opening a prototype view / form: scroll to top and move focus to the view heading.
  useEffect(() => {
    if (view !== 'app') return;
    const panel = document.querySelector('[data-prototype-panel]') as HTMLElement | null;
    if (panel) panel.scrollTop = 0;
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT')) return;
    const h = document.querySelector('[data-panel-title]') as HTMLElement | null;
    if (h) { h.setAttribute('tabIndex', '-1'); h.focus({ preventScroll: true }); }
  }, [view, appTab, homeView]);
  // ---- Overlay architecture: the landing page below ALWAYS stays mounted.
  // Prototype / apply views render only as this panel over it, so no menu
  // action can unmount the page or produce a blank screen. The panel shell
  // (title, description, Back, Close) renders synchronously, before and
  // independently of any records fetch.
  const panelTitles: Record<string, [string, string]> = {
    home: homeView === 'farmer' ? ['Farmer view', 'Your farm, program steps, harvest and payment.'] : homeView === 'aggregator' ? ['Aggregator view', 'Demand, collected harvest and payment due.'] : ['Agent view', 'Your farmers, tasks and proof for today.'],
    farmers: ['Farmers', 'Every farmer on record, with crop and community.'],
    verify: ['Verify Pending', 'Farmers waiting for farm verification.'],
    delivery: ['Delivery', 'Inputs expected and collected at the hub.'],
    payments: ['Payments', 'Harvest payments and receipts.'],
    programs: ['Programs', 'Support programs farmers can join.'],
    tasks: ['Tasks', 'Work to do today and coming up.'],
    broadcast: ['Broadcast', 'Bulk SMS to farmers and their replies.'],
    harvest: ['Harvest', 'Harvest pipeline from ready to paid.'],
    complaints: ['Complaints', 'Farmer complaints and their status.'],
    faq: ['FAQ', 'Plain answers to common questions.'],
    add: ['Apply as Farmer', 'Farmer onboarding — details, farm, review, agreement.'],
    journey: ['Farmer Journey', 'From SMS to paid, step by step.'],
    aggregators: ['Aggregators', 'Buyer demand through to payment.'],
    insights: ['Agent Insights', 'What the records are telling you.'],
    record: ['Record on Farm', 'GPS, photo and signature proof from the farm.'],
    hq: ['HQ dashboard', 'HQ/Admin overview of agents, farmers and programs.'],
    whatsapp: ['WhatsApp Bot', 'Work through WhatsApp, no login needed.'],
    'whatsapp-setup': ['WhatsApp Bot Setup', 'Free setup so the bot can reply.'],
    'agent-onboarding': ['Apply as Agent', 'Agent onboarding — your community, ID and first tasks.'],
  };
  const [panelTitle, panelDesc] = panelTitles[appTab] || ['FAaaS prototype', 'Prototype view over the landing page.'];
  function retryRecords() { setRecordsLoading(true); setRecordsRetry(r => r + 1); reloadRecords().then(() => setApiNotice('')).catch(() => setApiNotice('Saved data is unavailable right now. Changes shown here will not persist until the connection returns.')).finally(() => setRecordsLoading(false)); }
  const appOverlay = view === 'app' ? (
    <div data-prototype-panel role="dialog" aria-modal="true" aria-label={panelTitle} className="fixed inset-0 z-[70] overflow-y-auto bg-[#F7F8F5] pb-6 text-[#10251B] pt-[max(0.75rem,var(--safe-area-inset-top))]">
      <div className="mx-auto max-w-5xl px-4 pb-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#0E2E1F] px-4 py-3 text-white shadow-[0_14px_34px_rgba(14,46,31,0.30)] ring-1 ring-[#F2C94C]/50">
          <button type="button" onClick={backToLanding} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[#F2C94C] px-4 py-2.5 text-[14px] font-extrabold text-[#0E2E1F] transition hover:bg-[#FFD968] active:scale-[0.98]"><ArrowLeft size={17} aria-hidden="true" />Back</button>
          <div className="min-w-[10rem] flex-1">
            <p data-panel-title tabIndex={-1} className="font-display text-[20px] font-semibold leading-tight text-white outline-none [overflow-wrap:anywhere]">{panelTitle}</p>
            <p className="text-[13px] font-semibold leading-snug text-[#DCE9DF] [overflow-wrap:anywhere]">{panelDesc}</p>
          </div>
          <button type="button" onClick={backToLanding} aria-label="Close panel and return to the landing page" className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-[14px] font-extrabold text-[#0E2E1F] transition hover:bg-[#E8F2EB] active:scale-[0.98]"><X size={17} aria-hidden="true" />Close</button>
        </div>
        {recordsLoading && <p role="status" className="mt-3 rounded-2xl bg-white px-4 py-3 text-[14px] font-extrabold text-[#0E2E1F] card-shadow">Loading records...</p>}
        {!recordsLoading && apiNotice && <div role="status" className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold text-[#0E2E1F]"><span className="min-w-[12rem] flex-1 [overflow-wrap:anywhere]">{apiNotice}</span><button type="button" onClick={retryRecords} className="shrink-0 rounded-full bg-[#0E2E1F] px-4 py-2.5 text-[13.5px] font-extrabold text-white active:scale-[0.98]">Retry</button></div>}
      </div>
      <div className="flex flex-col premium-app">
        <ViewErrorBoundary resetKey={`${view}-${appTab}-${homeView}-${recordsRetry}`} onBackHome={backToLanding} onOpenMenu={() => { backToLanding(); setMenuOpen(true); }}>
        <header data-safe-area-sticky-top style={{ top: 'var(--safe-area-inset-top)' }} className="sticky z-40">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[#E4ECE6] bg-white px-3 py-2 shadow-[0_6px_18px_rgba(14,46,31,0.07)]">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative shrink-0">
                  {currentProfile.key === 'farmer' ? <img src={farmerPortraitImg} alt="Adaeze Okonkwo, farmer" className="h-10 w-10 rounded-full object-cover" /> : <span className={`grid h-10 w-10 place-items-center rounded-full text-[15px] font-extrabold ${currentProfile.key === 'hq' ? 'bg-[#0E2E1F] text-white' : currentProfile.key === 'aggregator' ? 'bg-[#1A7A4A] text-white' : 'bg-[#F2C94C] text-[#0E2E1F]'}`}>{currentProfile.initials}</span>}
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#34D399]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-extrabold leading-tight text-[#10251B] [overflow-wrap:anywhere]">{greeting}, {currentProfile.greetingName}</p>
                  <p className="text-[12px] font-bold leading-snug text-[#5A6E63] [overflow-wrap:anywhere]">{currentProfile.fullName} • {currentProfile.role}</p>
                  <p className="truncate text-[11px] font-semibold leading-snug text-[#8A9A90]">{currentDateTime}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2"><a href={waLink('TASKS')} target="_blank" rel="noopener" aria-label="Open in WhatsApp App" title="Open in WhatsApp App — FAaaS Bot" className="grid h-9 w-9 place-items-center rounded-full bg-[#25D366] text-white hover:bg-[#1DA851]"><MessageSquare size={18} /></a><button onClick={() => setHeaderExpanded(v => !v)} aria-expanded={headerExpanded} aria-label={headerExpanded ? 'Collapse overview' : 'Expand overview'} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#EEF2EF] text-[#10251B] hover:bg-[#E4ECE6]"><span className="transition-transform duration-300">{headerExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</span></button></div>
            </div>

            <div className="grid transition-[grid-template-rows] duration-300 ease-in-out" style={{ gridTemplateRows: headerExpanded ? '1fr' : '0fr' }}>
              <div className="overflow-hidden">
                <div className="relative mt-2 max-h-[45dvh] overflow-y-auto rounded-[20px] bg-gradient-to-br from-[#0E2E1F] via-[#1A7A4A] to-[#2E9E5B] text-white shadow-[0_18px_40px_rgba(14,46,31,0.28)] sm:max-h-none sm:overflow-visible">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.14]" style={{ backgroundImage: 'radial-gradient(circle at 18% 20%, rgba(255,255,255,.9) 0 2px, transparent 3px), radial-gradient(circle at 82% 30%, rgba(255,255,255,.8) 0 2px, transparent 3px), radial-gradient(circle at 65% 78%, rgba(255,255,255,.7) 0 2px, transparent 3px), radial-gradient(circle at 32% 85%, rgba(255,255,255,.6) 0 2px, transparent 3px)', backgroundSize: '72px 72px' }} />
                  <div className={`relative px-4 sm:px-5 ${headerCompact ? 'py-4' : 'py-5'}`}>
                    <FaaasLogo className="mb-3 h-[36px] w-[93px]" />
                    <div className="flex items-start justify-between gap-3">
                      <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
                        {currentProfile.kpis.map(s => <button key={s.l} onClick={() => { if (currentProfile.key === 'hq') { setAppTab('hq'); setHqTab('overview'); } else if (currentProfile.key === 'farmer') { setAppTab('farmers'); } else if (currentProfile.key === 'aggregator') { setAppTab('aggregators'); } else { setAppTab('home'); } window.scrollTo({ top: 0 }); setNotice(`${s.l}: ${s.v} — ${currentProfile.fullName}`); }} className="rounded-2xl bg-white/10 px-3 py-2.5 text-left hover:bg-white/20"><p className="text-[20px] font-extrabold leading-tight [overflow-wrap:anywhere]">{s.v}</p><p className="text-[11px] font-bold text-[#D7EBDD]">{s.l}</p></button>)}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button onClick={() => setNotice(greenCard.notification)} aria-label="Notifications, 3 unread" className="relative grid h-11 w-11 place-items-center rounded-full bg-white/15 hover:bg-white/25"><Bell size={20} /><span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-[20px] place-items-center rounded-full bg-[#F2C94C] px-1 text-[11px] font-extrabold text-[#0E2E1F]">3</span></button>
                      </div>
                    </div>
                    <div className="mt-3 rounded-2xl bg-white/10 p-4">
                      <p className="text-[16px] font-extrabold">{greenCard.title}</p>
                      <ul className="mt-2 space-y-1.5">{greenCard.lines.map(line => <li key={line} className="text-[13px] font-bold leading-snug text-white/90 [overflow-wrap:anywhere]">• {line}</li>)}</ul>
                      <button onClick={() => { setNotice(`${greenCard.title} — ${greenCard.notification}`); if (joinedAgent && currentProfile.key === 'agent') { setWizard(wizardDefaults); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); setAppTab('add'); } else if (currentProfile.key === 'farmer') { setAppTab('journey'); } else if (currentProfile.key === 'aggregator') { setAppTab('aggregators'); } else if (currentProfile.key === 'hq') { setAppTab('hq'); setHqTab('overview'); } else { setAppTab('tasks'); } window.scrollTo({ top: 0 }); }} className="mt-3 w-full rounded-full bg-[#F2C94C] px-5 py-3 text-[14px] font-extrabold text-[#0E2E1F] hover:bg-[#FFD968]">{greenCard.button}</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[#F7F8F5] pb-1 pt-2">
              <div role="tablist" aria-label="Switch view: Agent, Farmer, Aggregator, HQ Dashboard" className={`grid gap-1.5 overflow-x-auto rounded-full bg-white p-1.5 card-shadow ${isAgentFlow ? 'grid-cols-1' : 'grid-cols-4'}`}>
                <button type="button" role="tab" aria-selected={appTab === 'home' && homeView === 'agent'} onClick={() => { setAppTab('home'); setHomeView('agent'); setHeaderExpanded(true); setNotice("Today's Overview — Agent view: tasks, farmers and proof for today."); window.scrollTo({ top: 0 }); }} className={`flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-full px-1 text-[12px] font-extrabold sm:text-[13px] ${appTab === 'home' && homeView === 'agent' ? 'bg-[#0E2E1F] text-white' : 'bg-[#EEF2EF] text-[#344A3E]'}`}><User size={15} />Agent</button>
                {!isAgentFlow && <button type="button" role="tab" aria-selected={appTab === 'home' && homeView === 'farmer'} onClick={() => { setAppTab('home'); setHomeView('farmer'); setHeaderExpanded(true); setNotice('Your Farm Update — Farmer view: Fertilizer Subsidy Step 3 of 5, farm verified, harvest paid.'); window.scrollTo({ top: 0 }); }} className={`flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-full px-1 text-[12px] font-extrabold sm:text-[13px] ${appTab === 'home' && homeView === 'farmer' ? 'bg-[#0E2E1F] text-white' : 'bg-[#EEF2EF] text-[#344A3E]'}`}><Sprout size={15} />Farmer</button>}
                {!isAgentFlow && <button type="button" role="tab" aria-selected={appTab === 'home' && homeView === 'aggregator'} onClick={() => { setAppTab('home'); setHomeView('aggregator'); setHeaderExpanded(true); setNotice('Harvest Ready — Aggregator view: 15 tons Cassava demand at ₦180/kg, delivery Friday at Umudim Hall.'); window.scrollTo({ top: 0 }); }} className={`flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-full px-1 text-[12px] font-extrabold sm:text-[13px] ${appTab === 'home' && homeView === 'aggregator' ? 'bg-[#0E2E1F] text-white' : 'bg-[#EEF2EF] text-[#344A3E]'}`}><Truck size={15} />Aggregator</button>}
                {!isAgentFlow && <button type="button" role="tab" aria-selected={appTab === 'hq'} aria-label="HQ Dashboard" onClick={() => { openHQ(); setHeaderExpanded(true); }} className={`flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-full px-1 text-[12px] font-extrabold sm:text-[13px] ${appTab === 'hq' ? 'bg-[#0E2E1F] text-white' : 'bg-[#EEF2EF] text-[#344A3E]'}`}><Building2 size={15} /><span>HQ</span><span className="hidden sm:inline"> Dashboard</span></button>}
              </div>
            </div>
          </div>
        </header>
        <div className="mx-auto w-full max-w-5xl px-4 pt-2 sm:px-6">
          <label className="flex items-center gap-2 rounded-full border border-[#E4ECE6] bg-white px-4 py-1 shadow-[0_6px_18px_rgba(14,46,31,0.06)]"><Search size={19} className="shrink-0 text-[#1A7A4A]" /><input value={search} onChange={e => { setSearch(e.target.value); if (e.target.value.trim() && appTab !== 'farmers') setAppTab('farmers'); }} placeholder="Search farmers, programs..." aria-label="Search farmers, programs" className="w-full bg-transparent text-[15px] font-semibold text-[#10251B] outline-none placeholder:text-[#7A8B81]" /></label>

        </div>

        {(notice || apiNotice) && <div className="mx-auto w-full max-w-5xl px-4 pt-3"><p role="status" className="rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold text-[#0E2E1F] [overflow-wrap:anywhere]">{notice || apiNotice}</p></div>}
        {showDemoData && <div className="mx-auto w-full max-w-5xl px-4 pt-3"><p role="status" className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-[13px] font-extrabold text-amber-950">DEMO DATA — illustrative records stay in this browser and are never written to the API.</p></div>}

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-6 pt-4 sm:px-6">
          <button onClick={backToLanding} className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[14px] font-extrabold text-[#0E2E1F] card-shadow"><ArrowLeft size={17} /> Back to landing page</button>
          {!( ['home','farmers','verify','delivery','payments','programs','tasks','broadcast','harvest','complaints','faq','add','journey','aggregators','insights','record','hq','whatsapp','whatsapp-setup','agent-onboarding'] as string[]).includes(appTab) && (<div><h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Nothing here yet</h1><p className="mt-2 rounded-2xl bg-white p-4 font-bold card-shadow">This view has no records yet. New tasks, farmers, harvests and broadcasts will appear here.</p></div>)}
          {appTab === 'home' && (
            <div>
              <h1 className="font-display mt-5 text-[clamp(1.9rem,5vw,2.8rem)] leading-tight font-semibold">Today</h1>
              {/* View toggle lives in the sticky header above: Agent | Farmer | Aggregator | HQ. */}
              {homeView === 'farmer' && (
                <div>
                  <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">What Adaeze Sees</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Farmer uses SMS + calls + visits only. No app needed.</p>
                    <div className="mx-auto mt-4 max-w-[320px] rounded-[2rem] border-[8px] border-[#0E2E1F] bg-[#F7FAF8] p-4 phone-shadow"><p className="text-center text-[12px] font-extrabold">Adaeze — SMS Thread</p><div className="mt-3 space-y-2 text-[13px] leading-snug"><p className="rounded-2xl rounded-bl-sm bg-white p-3 card-shadow"><strong>FAaaS SMS:</strong> Good morning. Fertilizer support is available this week. Reply YES to confirm your visit.</p><p className="ml-8 rounded-2xl rounded-br-sm bg-[#1A7A4A] p-3 font-bold text-white">Adaeze: YES</p><p className="rounded-2xl rounded-bl-sm bg-white p-3 card-shadow"><strong>FAaaS SMS:</strong> Thank you Adaeze. Come to Umudim Hall Friday with ₦15,000 for 2 bags. Bring your ID.</p><p className="rounded-2xl rounded-bl-sm bg-white p-3 card-shadow"><strong>FAaaS SMS — Receipt:</strong> Paid ₦71,820 to Adaeze for 420kg cassava. Farmer share 95%. Thank you.</p></div></div>
                    <div className="mt-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">How Adaeze experiences FAaaS</p><p className="mt-1 text-[14px] leading-relaxed">1. Gets an SMS → 2. Replies YES → 3. Agent visits and verifies → 4. Collects inputs at the hall → 5. Plants → 6. Harvests → 7. Gets paid with a receipt SMS.</p></div>
                    <button onClick={() => { setAppTab('journey'); window.scrollTo({ top: 0 }); }} className="mt-4 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[15px] font-extrabold text-white">See Adaeze&apos;s Full Farmer Journey →</button>
                  </section>
                </div>
              )}
              {homeView === 'aggregator' && (
                <div>
                  <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">WHAT AGGREGATOR SEES</p><h2 className="mt-2 text-[20px] font-extrabold">Aggregator: Green Harvest Ltd</h2><p className="mt-2 text-[15px]"><strong>Wants:</strong> 15 tons Cassava</p><p className="text-[15px]"><strong>Price:</strong> ₦180/kg</p><p className="text-[15px]"><strong>Location:</strong> Umudim</p><p className="text-[15px]"><strong>Date:</strong> Friday</p><p className="mt-3 text-[14px] leading-relaxed text-[#5A6E63]">FAaaS matches farmers, weighs every bag, delivers in bulk, and splits payment. The aggregator does not negotiate with each farmer alone.</p><p className="mt-3 font-extrabold">Collected: {collectedKg.toLocaleString()}kg of 15,000kg</p><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${Math.min(100, Math.round(collectedKg / 15000 * 100))}%` }} /></div><button onClick={() => { setAppTab('aggregators'); window.scrollTo({ top: 0 }); }} className="mt-4 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[15px] font-extrabold text-white">View Harvest Ready</button><button onClick={() => { setAppTab('harvest'); window.scrollTo({ top: 0 }); }} className="mt-2 w-full rounded-full border-2 border-[#0E2E1F] px-5 py-4 text-[15px] font-extrabold">View Harvest Pipeline</button></section>
                </div>
              )}
              {homeView === 'agent' && (<></>)}
              {homeView === 'agent' && (<div>
              <div className="mt-1 rounded-2xl bg-[#0E2E1F] px-4 py-3 text-[14px] font-extrabold text-white">Agent View - You do not have HQ access. HQ is for FAaaS team only.</div>
              {joinedAgent && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Showing: {joinedAgent.community} only</span><button onClick={() => { setSearch(''); setCommunityFilter('All'); setFarmerFilter('All'); setTaskFilter('Today'); setNotice(`Showing ${joinedAgent.community} only — your community stays on.`); }} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Clear filter</button><button onClick={() => setShowDemoData(v => !v)} aria-pressed={showDemoData} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Show Demo Data: {showDemoData ? 'ON' : 'OFF'}</button></div>}
              {joinedAgent && <div className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">Welcome! HQ has created 6 tasks for you in {joinedAgent.community} to get you started.</div>}
              <div className="mt-3 text-[15px] font-bold text-[#1A7A4A]">Agent dashboard — your tasks, farmers and proof for today.</div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[{ v: String(agentOnly ? displayFarmers.length : totalFarmers), l: 'Farmers' }, { v: String(agentOnly ? displayTasksToday.length : tasksToday.length), l: 'Tasks Today' }, { v: String(agentOnly ? displayFarmers.filter(f => f.value.status === 'Confirmed').length : confirmedCount), l: 'Confirmed' }, { v: agentOnly ? fmt(0) : fmt(commission), l: 'Commission Earned' }].map(s => <div key={s.l} className="rounded-[1.3rem] bg-white p-4 card-shadow"><p className="text-[22px] font-extrabold [overflow-wrap:anywhere]">{s.v}</p><p className="text-[12px] font-bold text-[#5A6E63]">{s.l}</p></div>)}
              </div>
              <section className="mt-4 rounded-[1.3rem] bg-[#E8F2EB] p-4 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">FARMLAND VERIFICATION</p><p className="mt-1 text-[16px] font-extrabold [overflow-wrap:anywhere]">{agentOnly ? 'Farmlands Verified: 0 | Total Hectares: 0.0 ha | Overlaps Flagged: 0' : `Farmlands Verified: ${farmlandVerifiedCount} | Total Hectares: ${farmlandTotalDisplay} ha | Overlaps Flagged: ${overlapsFlagged}`}</p><p className="mt-1 text-[13px] text-[#5A6E63]">Boundary walked, map drawn, area auto-calculated, overlap checked.</p></section>
              <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-[#E8F2EB] px-3 py-2 text-[13px] font-extrabold text-[#1A7A4A]">{agentOnly ? displayFarmers.filter(f => f.value.status === 'Verified').length : verifiedCount} Verified</span><span className="rounded-full bg-white px-3 py-2 text-[13px] font-extrabold card-shadow">{agentOnly ? displayDeliveries.filter(d => d.value.status === 'Collected').length : deliveryCollected} deliveries collected • {agentOnly ? displayDeliveries.filter(d => d.value.status !== 'Collected').length : deliveryPending} pending</span><span className="rounded-full bg-white px-3 py-2 text-[13px] font-extrabold card-shadow">{agentOnly ? 0 : complaints.filter(c => c.value.status === 'Open').length} complaints open</span></div>

              {firstPaid && (
                <section className="mt-5 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow">
                  <p className="flex items-center gap-2 text-[12px] font-extrabold tracking-widest text-[#F2C94C]"><Calendar size={16} /> NEXT SEASON</p>
                  <h2 className="mt-2 text-[20px] font-extrabold">Next Season — {firstPaid.farmer} Paid {fmt(firstPaid.farmerShare)}</h2>
                  <p className="mt-1 text-[14px] text-[#DCE9DF]">Send Thank-you + Next Offer?</p>
                  {nextSeasonSentForFirst ? <p className="mt-3 rounded-2xl bg-[#173F2A] px-4 py-3 font-bold text-[#8FC7A6]">Thank-you SMS + Dry Season Training Invite sent</p> : <button onClick={() => sendNextSeason(firstPaid.farmer, firstPaid.farmerShare)} disabled={busy} className="mt-3 rounded-full bg-[#F2C94C] px-5 py-3 text-[14px] font-extrabold text-[#0E2E1F] disabled:opacity-60">Send Next Season SMS</button>}
                  <p className="mt-3 text-[13px] text-[#B9CFC2]">Deliver → Priority for next program. Side-sell twice → lose priority.</p>
                </section>
              )}

              <section className="mt-5 rounded-[1.4rem] bg-white p-5 card-shadow"><div className="flex items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-[12px] font-extrabold tracking-widest text-[#1A7A4A]"><MessageSquare size={15} /> WHATSAPP ACTIVITY</p><h2 className="mt-1 text-[18px] font-extrabold">WhatsApp Activity - Last sync 2 mins ago</h2></div><span className="shrink-0 rounded-full bg-[#E8F2EB] px-3 py-1.5 text-[12px] font-extrabold text-[#1A7A4A]">Synced to Dashboard ✓</span></div><div className="mt-3 space-y-2">{whatsappLog.slice(0, 4).map((l, i) => <p key={i} className="rounded-2xl bg-[#F7FAF8] px-3 py-2 text-[14px] font-bold [overflow-wrap:anywhere]">{l.text} <span className="font-semibold text-[#5A6E63]">• {l.time}</span></p>)}</div><a href={waLink('TASKS')} target="_blank" rel="noopener" className="mt-3 block w-full rounded-full bg-[#25D366] px-5 py-3.5 text-center text-[14px] font-extrabold text-white">Open in WhatsApp App →</a></section>
              {joinedAgent && <div className="mt-6 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Your First Tasks — {joinedAgent.name}</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Start here. No farmers yet — these are your first steps in {joinedAgent.community}.</p><div className="mt-3 space-y-2">{agentStarterTasks.map((t, i) => <div key={t.title} className="rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">{i + 1}. {t.title}</p><p className="mt-1 text-[14px] text-[#5A6E63]">{t.detail}</p></div>)}</div><button onClick={() => { setWizard(wizardDefaults); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); setAppTab('add'); window.scrollTo({ top: 0 }); }} className="mt-4 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[15px] font-extrabold text-white">Add My First Farmer</button></div>}
              {agentOnly && joinedAgent && <section className="mt-5 rounded-[1.4rem] bg-white p-5 card-shadow"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[13px] font-extrabold tracking-widest text-[#1A7A4A]">AGENT ID</p><p className="text-[26px] font-extrabold tracking-wide [overflow-wrap:anywhere]">{joinedAgent.agentId || ''}</p><p className="mt-1 text-[14px] font-bold">{joinedAgent.name}</p></div><span className="rounded-full bg-[#E8F2EB] px-4 py-2 text-[13px] font-extrabold">My Farmers ({farmers.filter(f => (f.value.agentId || '') === (joinedAgent.agentId || '') && joinedAgent.agentId).length})</span></div><h2 className="mt-4 text-[19px] font-extrabold">My Farmers ({farmers.filter(f => (f.value.agentId || '') === (joinedAgent.agentId || '') && joinedAgent.agentId).length})</h2>{farmers.filter(f => (f.value.agentId || '') === (joinedAgent.agentId || '') && joinedAgent.agentId).length === 0 ? <div><p className="mt-2 rounded-2xl bg-[#F7FAF8] p-4 font-bold">No farmers yet — 0 farmers registered under you</p><button onClick={() => { setWizard(wizardDefaults); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); setAppTab('add'); window.scrollTo({ top: 0 }); }} className="mt-3 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[15px] font-extrabold text-white">Register Farmer</button></div> : <div className="mt-3 space-y-2">{farmers.filter(f => (f.value.agentId || '') === (joinedAgent.agentId || '') && joinedAgent.agentId).map(f => <div key={f.id} className="rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold [overflow-wrap:anywhere]">{f.value.name}</p><p className="text-[13px] text-[#5A6E63]">{f.value.crop} • {locationLine(f.value)} • {f.value.status}</p><p className="mt-1 text-[13px] font-bold">Registered by: {f.value.agentName || joinedAgent.name} ({f.value.agentId})</p><button onClick={() => openWizardForFarmer(f)} className="mt-2 rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold">View Farmer</button></div>)}</div>}</section>}
              {agentOnly && <section className="mt-5 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">My profile</h2><p className="mt-1 text-[14px] font-bold">{joinedAgent?.name} • {agentLocationLine({ village: (joinedAgent as any)?.village, autonomousCommunity: (joinedAgent as any)?.autonomousCommunity, clan: (joinedAgent as any)?.clan, ward: (joinedAgent as any)?.ward, community: joinedAgent?.community })}</p><p className="mt-1 text-[14px]">Phone: {joinedAgent?.phone} • Languages: {(joinedAgent?.languages || []).join(', ') || '—'} • Can walk: {(joinedAgent as any)?.canWalk || '—'}</p><p className="mt-2 text-[14px]">Tasks: {displayTasks.length} • Farmers assigned: {displayFarmers.length} • Broadcasts: {displayBroadcasts.length}</p>{displayTasks.length === 0 && <p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 font-extrabold">No tasks yet — HQ will assign your first tasks for your community.</p>}</section>}
              <section className="mt-6 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">GOVERNMENT OPPORTUNITIES</p><h2 className="mt-1 text-[19px] font-extrabold">Government Opportunities</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Ministry + BOA + NADF. {oppLastSyncAttempt ? `Updated just now • Last sync ${oppLastSyncAttempt}` : 'Check back after HQ syncs.'}</p>
              <div className="mt-3 flex flex-wrap gap-2"><select value={oppAgentFilter} onChange={e => setOppAgentFilter(e.target.value)} className="rounded-full border border-[#DCE9DF] bg-white px-3 py-3 text-[13px] font-extrabold"><option value="All">All opportunities</option>{opportunities.filter(o => o.value.isPublished && !o.value.archived).map(o => <option key={o.id} value={o.id}>{o.value.title}</option>)}</select>{(['All', 'Pending', 'Done'] as const).map(s => <button key={s} onClick={() => setOppAgentStatus(s)} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${oppAgentStatus === s ? 'bg-[#0E2E1F] text-white' : 'bg-[#F7FAF8]'}`}>{s}</button>)}</div>
              {(() => { const published = opportunities.filter(o => o.value.isPublished && !o.value.archived && (oppAgentFilter === 'All' || o.id === oppAgentFilter)); const relevant = published.filter(o => { if (!agentOnly) return true; const elig = oppEligibleFarmers(o.value); return elig.some(fr => isRecordForAgent(fr.value, joinedAgent)); }); if (!relevant.length) return <p className="mt-3 rounded-2xl bg-[#F7FAF8] p-4 font-bold">No government opportunities published for your community yet — check back after HQ syncs</p>; return <div className="mt-3 space-y-3">{relevant.map(o => { const allTasks = tasks.filter(t => t.value.opportunityId === o.id); const mine = agentOnly ? allTasks.filter(t => isTaskForAgent(t.value, joinedAgent) || (t.value.farmerName && farmers.some(fr => fr.value.name === t.value.farmerName && isRecordForAgent(fr.value, joinedAgent)))) : allTasks; const filtered = mine.filter(t => oppAgentStatus === 'All' || (oppAgentStatus === 'Done' ? t.value.done : !t.value.done)); const doneCount = mine.filter(t => t.value.done).length; const byFarmer = Array.from(new Map(filtered.map(t => [t.value.farmerName || t.value.farmer || '', t])).keys()).map(name => filtered.filter(t => (t.value.farmerName || t.value.farmer) === name)); return <details key={o.id} open className="rounded-2xl bg-[#F7FAF8] p-4"><summary className="cursor-pointer font-extrabold [overflow-wrap:anywhere]">{o.value.title} • {o.value.value}</summary><p className="mt-1 text-[13px]">Status: {o.value.status} • Apply: {o.value.applyVia} • Deadline: {o.value.deadlineLabel}</p><p className="mt-1 text-[13px] font-bold">Progress: {doneCount}/{mine.length} tasks done</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${mine.length ? Math.round(doneCount / mine.length * 100) : 0}%` }} /></div>{o.value.status === 'Watch' && <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-3 py-2 text-[13px] font-bold">Watch — prepare only. Do NOT promise Abia bags yet.</p>}{byFarmer.map((group, gi) => { const fname = group[0]?.value.farmerName || group[0]?.value.farmer || ''; const fdone = group.filter(t => t.value.done).length; const farmerRec = farmers.find(fr => fr.value.name === fname); return <div key={fname || gi} className="mt-3 rounded-2xl bg-white p-3"><p className="font-extrabold [overflow-wrap:anywhere]">{fname} • {farmerRec?.value.community || ''} • {fdone}/{group.length} steps</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${group.length ? Math.round(fdone / group.length * 100) : 0}%` }} /></div>{group.map(t => <div key={t.id} className="mt-2 flex flex-wrap items-center gap-2"><label className="flex flex-1 items-center gap-2 text-[14px]"><input type="checkbox" checked={!!t.value.done} onChange={() => markTaskDone(t)} className="h-5 w-5 accent-[#1A7A4A]" /><span className="[overflow-wrap:anywhere]">{t.value.stepTitle || t.value.title} — {t.value.done ? 'Done' : 'Pending'}</span></label><a href={waLink(`Hello ${fname}, this is FAaaS about ${o.value.title} — ${t.value.stepTitle || ''}.`)} target="_blank" rel="noopener" className="rounded-full bg-[#25D366] px-3 py-2 text-[12px] font-extrabold text-white">Call / WhatsApp farmer</a></div>)}</div>; })}</details>; })}</div>; })()}
              </section>
              <h2 className="mt-6 text-[19px] font-extrabold">Today&apos;s Work</h2>
              <div className="mt-3 space-y-2">
                {(agentOnly ? displayTasksToday : tasksToday).length === 0 && <p className="rounded-2xl bg-white p-4 font-bold">{agentOnly ? 'No tasks yet — HQ will assign your first tasks for your community.' : 'No tasks left for today.'}</p>}
                {(agentOnly ? displayTasksToday : tasksToday).map(t => <div key={t.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 card-shadow"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#E8F2EB] text-[#1A7A4A]"><PhoneCall size={18} /></span><div className="min-w-0 flex-1"><p className="font-bold [overflow-wrap:anywhere]">{t.value.title}</p><p className="text-[13px] text-[#5A6E63]">{t.value.time} • {t.value.detail}</p></div>{t.value.title === 'Verify farmer in ADDS' && t.value.farmer && !t.value.done ? <span className="flex shrink-0 flex-wrap gap-1"><button onClick={() => markAddsStatus(t.value.farmer || '', 'Verified')} className="rounded-full bg-[#1A7A4A] px-3 py-2 text-[13px] font-extrabold text-white">Mark Verified</button><button onClick={() => markAddsStatus(t.value.farmer || '', 'Not found')} className="rounded-full bg-red-600 px-3 py-2 text-[13px] font-extrabold text-white">Mark Not Found</button></span> : <button onClick={() => markTaskDone(t)} className="shrink-0 rounded-full bg-[#1A7A4A] px-3 py-2 text-[13px] font-extrabold text-white">Mark Done</button>}</div>)}
              </div>
              <section className="mt-6 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">AGENT INSIGHTS — WHAT THE APP TELLS YOU</p><h2 className="mt-2 text-[20px] font-extrabold">Insight = Data you recorded on the farm, turned into next action.</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Insight is not magic. It comes from SMS replies + verification + harvest logs you recorded.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{[{ t: '8 farmers have NOT replied YES — Call them today', c: 'From: SMS replies + Verification + Harvest logs', a: 'View 8 Farmers', fn: () => { setAppTab('farmers'); setSearch(''); setCommunityFilter('All'); setFarmerFilter('All'); window.scrollTo({ top: 0 }); } }, { t: '3 farmers said “I no understand” — They need a visit, not SMS', c: 'From: SMS replies + Verification + Harvest logs', a: 'View 3', fn: () => { setAppTab('broadcast'); setBroadcastTab('replies'); window.scrollTo({ top: 0 }); } }, { t: '12 farmlands verified, 18.4 ha total — Expected yield ~184 tons cassava', c: 'From: SMS replies + Verification + Harvest logs', a: 'View Map', fn: () => { setAppTab('farmers'); setFarmerFilter('Farmland Verified'); window.scrollTo({ top: 0 }); } }, { t: '5 farmers ready for harvest this week — 2.1 tons ready to aggregate', c: 'From: SMS replies + Verification + Harvest logs', a: 'View Harvest', fn: () => { setAppTab('harvest'); window.scrollTo({ top: 0 }); } }].map(x => <article key={x.t} className="rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold leading-snug [overflow-wrap:anywhere]">{x.t}</p><p className="mt-2 text-[13px] text-[#5A6E63]">How it was calculated: {x.c}</p><button onClick={x.fn} className="mt-3 rounded-full bg-[#1A7A4A] px-4 py-3 text-[13px] font-extrabold text-white">{x.a}</button></article>)}</div><button onClick={() => { setAppTab('insights'); window.scrollTo({ top: 0 }); }} className="mt-4 w-full rounded-full border-2 border-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold">Open All Agent Insights →</button></section>
              {!isAgentFlow && <section className="mt-6 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><div className="flex items-start justify-between gap-3"><div><p className="text-[12px] font-extrabold tracking-widest text-[#F2C94C]">HEADQUARTERS</p><h2 className="mt-2 text-[20px] font-extrabold">HQ Dashboard — See everything</h2><p className="mt-1 text-[14px] text-[#DCE9DF]">All agents, farmers, programs, payments and proof in one place.</p></div><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#F2C94C] text-[#0E2E1F]"><Building2 size={22} /></span></div><button onClick={() => openHQ()} className="mt-4 w-full rounded-full bg-[#F2C94C] px-5 py-4 text-[15px] font-extrabold text-[#0E2E1F]">Open HQ Dashboard →</button></section>}
              <div className="mt-6 flex items-center justify-between"><h2 className="text-[18px] font-extrabold">Quick Actions</h2><button onClick={() => setAppTab('tasks')} className="min-h-[44px] rounded-full px-3 text-[14px] font-extrabold text-[#1A7A4A]">See all →</button></div>
              <div className="mt-3 grid grid-cols-2 gap-4">
                <button onClick={() => { setAppTab('verify'); window.scrollTo({ top: 0 }); }} className="flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-[20px] bg-[#F2C94C] p-4 text-left font-extrabold text-[#0E2E1F] card-shadow"><MapPin size={22} /> Verify Farmland</button>
                <button onClick={() => setAppTab('delivery')} className="flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-[20px] bg-white p-4 text-left font-extrabold card-shadow"><Truck size={22} className="text-[#1A7A4A]" /> Record Delivery</button>
                <button onClick={() => setAppTab('payments')} className="flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-[20px] bg-white p-4 text-left font-extrabold card-shadow"><Receipt size={22} className="text-[#1A7A4A]" /> Record Payment</button>
                <button onClick={() => setAppTab('complaints')} className="flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-[20px] bg-white p-4 text-left font-extrabold card-shadow"><LifeBuoy size={22} className="text-[#1A7A4A]" /> New Complaint</button>
                <button onClick={() => { setRecordSaved(false); setAppTab('record'); window.scrollTo({ top: 0 }); }} className="flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-[20px] bg-[#F2C94C] p-4 text-left font-extrabold text-[#0E2E1F] card-shadow"><Camera size={22} /> Record Farm Visit</button>
                <button onClick={() => { setAppTab('journey'); window.scrollTo({ top: 0 }); }} className="flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-[20px] bg-white p-4 text-left font-extrabold card-shadow"><Users size={22} className="text-[#1A7A4A]" /> View Farmer Journey</button>
                {!isAgentFlow && <button onClick={() => { setAppTab('aggregators'); window.scrollTo({ top: 0 }); }} className="flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-[20px] bg-white p-4 text-left font-extrabold card-shadow"><Truck size={22} className="text-[#1A7A4A]" /> View Aggregator</button>}
                <a href={waLink('TASKS')} target="_blank" rel="noopener" className="flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-[20px] bg-[#25D366] p-4 text-left font-extrabold text-white card-shadow"><MessageSquare size={22} /> Open in WhatsApp App</a>
              </div></div>)}</div>)}

          {appTab === 'whatsapp' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">WhatsApp Bot</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">Work from WhatsApp — no login needed. Chat with the Bot like chatting with a friend.</p>
              <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => { setAppTab('whatsapp-setup'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold text-white">WhatsApp Bot Setup — FREE</button><span className={`rounded-full px-4 py-3.5 text-[13px] font-extrabold ${waConnected ? 'bg-[#1A7A4A] text-white' : 'bg-[#FFF3C4] text-[#0E2E1F]'}`}>Status: {waConnected ? 'Connected ✓' : 'Not Connected'}</span><span className="rounded-full bg-white px-4 py-3.5 text-[13px] font-extrabold card-shadow">WhatsApp actions: {waActionCount}</span></div>
              <p className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Why a personal number did not reply: Your personal WhatsApp has no API. You were messaging yourself. A bot needs a WhatsApp Business number + this server listening. Open Setup above.</p>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow">
                <a href={waLink('TASKS')} target="_blank" rel="noopener" className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-4 text-[16px] font-extrabold text-white"><MessageSquare size={20} /> Open in WhatsApp App</a>
                <p className="mt-3 text-center text-[14px] font-bold text-[#5A6E63]">This opens your WhatsApp app and starts a chat with FAaaS Bot. No login needed.</p>
                <p className="mt-1 text-center text-[13px] font-bold text-[#5A6E63]">FAaaS Bot: {whatsappBotNumber}</p>
                <div className="mt-4 grid gap-2">
                  <a href={waLink('TASKS')} target="_blank" rel="noopener" className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border-2 border-[#25D366] px-4 py-3 text-[14px] font-extrabold text-[#075E54]">Open WhatsApp - Show My TASKS</a>
                  <a href={waLink('RECORD VISIT')} target="_blank" rel="noopener" className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border-2 border-[#25D366] px-4 py-3 text-[14px] font-extrabold text-[#075E54]">Open WhatsApp - Record Visit</a>
                  <a href={waLink('FARMERS')} target="_blank" rel="noopener" className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border-2 border-[#25D366] px-4 py-3 text-[14px] font-extrabold text-[#075E54]">Open WhatsApp - My FARMERS</a>
                </div>
                <p className="mt-3 text-center text-[13px] text-[#5A6E63]">Each button opens WhatsApp with that command pre-typed — just tap Send in WhatsApp.</p>
                <p className="mt-2 text-center text-[13px] font-bold text-[#5A6E63]">Real chats happen in WhatsApp app after setup above.</p>
              </section>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow">
                <h2 className="text-[18px] font-extrabold">Test Bot Here - Works Like Real Bot (Free Test Console)</h2>
                <div>
                <p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-bold">This console uses the same logic as the real server (server.js). Type 1234 to verify, then TASKS, DONE 1, RECORD VISIT, HARVEST Adaeze 420kg.</p>
              <section className="mx-auto mt-4 max-w-[420px] overflow-hidden rounded-[2rem] border-[6px] border-[#0E2E1F] bg-[#ECE5DD] phone-shadow">
                <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#25D366] text-white"><MessageSquare size={20} /></span><div className="min-w-0 flex-1"><p className="text-[15px] font-extrabold leading-tight">FAaaS Bot • Online • WhatsApp</p><p className="text-[12px] text-white/80">Agent: Chiamaka {whatsappVerified ? '• Verified ✓' : '• Enter PIN 1234'}</p></div><span className="rounded-full bg-white/15 px-2 py-1 text-[11px] font-extrabold">Online</span></div>
                <div ref={waChatRef} className="h-[420px] overflow-y-auto px-3 py-3">
                  {whatsappMessages.map(m => <div key={m.id} className={`mb-2 flex ${m.from === 'agent' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] rounded-2xl px-3 py-2.5 text-[14px] leading-snug shadow-sm [overflow-wrap:anywhere] ${m.from === 'agent' ? 'bg-[#DCF8C6] text-[#10251B]' : 'bg-white text-[#10251B]'}`}><p className="whitespace-pre-line">{m.text}</p>{m.image && <img src={m.image} alt="Cassava farm — Adaeze" className="mt-2 h-36 w-full rounded-xl object-cover" />}{m.text.includes('Synced to Dashboard') && <p className="mt-2 inline-block rounded-full bg-[#25D366] px-2 py-1 text-[11px] font-extrabold text-white">Synced to Dashboard ✓</p>}{m.actions && <div className="mt-2 flex flex-wrap gap-1.5">{m.actions.map(a => <button key={a.label} onClick={() => waHandleInput(a.cmd)} className="rounded-full bg-[#075E54] px-3 py-2 text-[12px] font-extrabold text-white">{a.label}</button>)}</div>}</div></div>)}
                  {whatsappTyping && <p className="mb-2 inline-block rounded-2xl bg-white px-3 py-2 text-[14px] font-bold">...</p>}
                </div>
                {whatsappVerified && <div className="flex flex-wrap gap-1.5 bg-[#ECE5DD] px-3 pb-2">{[['TASKS', 'TASKS'], ['MY FARMERS', 'FARMERS'], ['RECORD VISIT', 'RECORD VISIT'], ['HELP', 'HELP']].map(([label, cmd]) => <button key={label} onClick={() => waHandleInput(cmd)} className="rounded-full bg-white px-3 py-2 text-[12px] font-extrabold text-[#075E54] card-shadow">{label}</button>)}</div>}
                <form onSubmit={(e) => { e.preventDefault(); waHandleInput(whatsappInput); }} className="flex items-center gap-2 bg-white px-3 py-3"><input value={whatsappInput} onChange={e => setWhatsappInput(e.target.value)} placeholder={whatsappVerified ? 'Type TASKS, DONE 1, HARVEST Adaeze 420kg…' : 'Enter 4-digit PIN — try 1234'} aria-label="WhatsApp message" className="min-w-0 flex-1 rounded-full border border-[#DCE9DF] px-4 py-2.5 text-[14px]" /><button type="submit" aria-label="Send WhatsApp message" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white"><Send size={18} /></button></form>
                {!whatsappVerified && <p className="bg-white px-4 pb-3 text-center text-[12px] font-bold text-[#5A6E63]">Demo PIN: 1234</p>}
              </section>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">SYNC PROOF</p><p className="mt-1 text-[15px] font-extrabold">Every completed action shows “Synced to Dashboard”.</p><div className="mt-3 space-y-2">{whatsappLog.slice(0, 4).map((l, i) => <p key={i} className="rounded-2xl bg-[#F7FAF8] px-3 py-2 text-[14px] font-bold [overflow-wrap:anywhere]">{l.text} • {l.time}</p>)}</div><p className="mt-3 text-[13px] text-[#5A6E63]">Try it: enter 1234 → TASKS → Mark 1 Done → open Tasks to see the count update and the WhatsApp badge.</p></section>
              </div>
              </section>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><button onClick={() => setWaWebhookOpen(v => !v)} aria-expanded={waWebhookOpen} className="flex w-full items-center justify-between gap-3 text-left"><span className="text-[18px] font-extrabold">Webhook Log</span><ChevronDown className={`transition-transform ${waWebhookOpen ? 'rotate-180' : ''}`} /></button>{waWebhookOpen && <div className="mt-3 space-y-2">{waWebhookLog.map((l, i) => <p key={i} className="rounded-2xl bg-[#F7FAF8] px-3 py-2 text-[13px] font-bold [overflow-wrap:anywhere]">{l}</p>)}</div>}<p className="mt-2 text-[13px] text-[#5A6E63]">Same flow as the real server: WhatsApp → webhook → server.js → dashboard.</p></section>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><button onClick={() => setWhatsappHowOpen(v => !v)} aria-expanded={whatsappHowOpen} className="flex w-full items-center justify-between gap-3 text-left"><span className="text-[18px] font-extrabold">How does this work?</span><ChevronDown className={`transition-transform ${whatsappHowOpen ? 'rotate-180' : ''}`} /></button>{whatsappHowOpen && <div className="mt-3 space-y-3 text-[14px] leading-relaxed"><p className="rounded-2xl bg-[#E8F2EB] px-4 py-3 font-extrabold">Agent WhatsApp → FAaaS Bot (WhatsApp Business API) → FAaaS Backend → Dashboard (Agent + HQ) — Two-way sync, same database.</p><p>Agent does NOT need to login. Agent just chats with FAaaS Bot on WhatsApp like chatting with a friend. Bot understands commands, asks for photo/location, saves to same Dashboard. HQ sees it instantly.</p><p className="font-extrabold">Requirements</p><p>Real version needs: WhatsApp Business Number (Meta Cloud API), Webhook to FAaaS backend, Agent phone numbers verified. Cost: ~₦5 per conversation, works on any phone with WhatsApp, even low-end.</p><p className="font-extrabold">Security</p><p>Only verified agent numbers can use Bot. Bot checks phone number + PIN on first use: ‘Enter your 4-digit PIN’ → Verified.</p></div>}</section>
            </div>
          )}

          {appTab === 'whatsapp-setup' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">WhatsApp Bot - FREE Setup - Make It Reply For Real</h1>
              <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Your personal WhatsApp has no API. You were messaging yourself. A bot needs a WhatsApp Business number + this server listening.</p>
              <div className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-[18px] font-extrabold">Connection</p><span className={`rounded-full px-4 py-2 text-[13px] font-extrabold ${waConnected ? 'bg-[#1A7A4A] text-white' : 'bg-[#FFF3C4]'}`}>Status: {waConnected ? 'Connected ✓' : 'Not Connected'}</span></div>
                <label className="mt-3 block text-[13px] font-bold">Bot Number (editable — default Meta Test Number)</label><input value={whatsappBotNumber} onChange={e => { setWhatsappBotNumber(e.target.value); setWhatsappBotDraft(e.target.value); }} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                <label className="mt-3 block text-[13px] font-bold">Webhook URL (editable)</label><input value={waWebhookUrl} onChange={e => setWaWebhookUrl(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                <label className="mt-3 block text-[13px] font-bold">Verify Token</label><input value={waVerifyToken} onChange={e => setWaVerifyToken(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                <div className="mt-4 flex flex-wrap gap-2"><button onClick={copyWebhookUrl} className="rounded-full bg-[#25D366] px-5 py-3.5 text-[14px] font-extrabold text-white">{waCopied ? 'Copied ✓' : 'Copy Webhook URL'}</button><button onClick={() => { setWaConnected(v => !v); setNotice(waConnected ? 'Status: Not Connected.' : 'Status: Connected — test by messaging the Meta test number.'); }} className="rounded-full bg-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold text-white">{waConnected ? 'Switch to Not Connected' : 'Switch to Connected'}</button><button onClick={saveWaSetup} disabled={busy} className="rounded-full bg-[#1A7A4A] px-5 py-3.5 text-[14px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save Setup'}</button></div>
                {waSetupSaved && <p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">Setup saved.</p>}
                <p className="mt-3 text-[13px] text-[#5A6E63]">Example: https://faaas-bot.onrender.com/webhook</p>
              </div>
              <div className="mt-4 space-y-3">{[
                { t: 'Step 1 - Get FREE Test Number', d: 'Go to Meta Developers → Create App → WhatsApp → You get a free test number. No verification needed to test.', c: 'Cost: Free.' },
                { t: 'Step 2 - Deploy Server FREE', d: 'Push server.js to GitHub → Render.com Free → New Web Service → npm start. Copy Render URL.', c: 'Example: https://faaas-bot.onrender.com/webhook' },
                { t: 'Step 3 - Get Tokens', d: 'In Meta → WhatsApp API Setup → Copy the WhatsApp access token and phone number ID. Keep the permanent token private.', c: 'Keep tokens private. Never share them in chat.' },
                { t: 'Step 4 - Connect Webhook', d: 'Callback URL = Your Render URL + /webhook, Choose a private verification string and use it in both the app and Meta. Click Verify in Meta. Subscribe to messages.', c: 'Checklist: Callback URL pasted • Verify Token matches • Verify clicked • messages subscribed.' },
                { t: 'Step 5 - Test', d: 'Message the META TEST NUMBER (not your own number). Type TASKS → Bot replies.', c: 'If you message your own number, no one replies.' },
              ].map((s, i) => <article key={s.t} className="rounded-[1.3rem] bg-white p-5 card-shadow"><button onClick={() => setWaSetupStep(waSetupStep === i + 1 ? 0 : i + 1)} aria-expanded={waSetupStep === i + 1} className="flex w-full items-center justify-between gap-3 text-left"><span className="text-[17px] font-extrabold">{s.t}</span><ChevronDown className={`shrink-0 transition-transform ${waSetupStep === i + 1 ? 'rotate-180' : ''}`} /></button>{waSetupStep === i + 1 && <div className="mt-2"><p className="text-[14px] leading-relaxed">{s.d}</p><p className="mt-2 rounded-2xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-bold">{s.c}</p></div>}</article>)}
              </div>
              <p className="mt-4 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-bold">Free tier: WhatsApp Cloud API 1,000 conversations/month free, Render Free, Supabase Free. For 12 agents pilot stays free.</p>
              <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => { setAppTab('whatsapp'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-[#25D366] px-5 py-3.5 text-[14px] font-extrabold text-white">Open Test Console</button><a href={waLink('TASKS')} target="_blank" rel="noopener" className="rounded-full bg-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold text-white">Open in WhatsApp App</a></div>
            </div>
          )}

          {appTab === 'agent-onboarding' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Join as an Agent</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">Ikwuano Rice &amp; Roots — Cohort 1 • Abia / Ikwuano pre-selected. You bring trust. We bring the system.</p>
              {agentStep === 0 && joinedAgent ? (
                <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[20px] font-extrabold">You already joined as {joinedAgent.name}</h2><p className="mt-2 text-[15px] leading-relaxed">You are already a FAaaS Agent in {joinedAgent.community}. Your dashboard is ready.</p><div className="mt-4"><button onClick={goToJoinedAgentDashboard} className="w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[15px] font-extrabold text-white">Go to My Agent Dashboard</button></div></section>
              ) : agentStep === 6 && joinedAgent ? (
                <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[42px]">🎉</p><h2 className="mt-2 text-[24px] font-extrabold">Welcome, Agent {joinedAgent.name}!</h2><p className="mt-1 text-[16px] font-bold">You are now a FAaaS Agent in {joinedAgent.community}.</p><div className="mt-4 flex items-center gap-4 rounded-2xl bg-[#F7FAF8] p-4"><span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#1A7A4A] text-[20px] font-extrabold text-white">{agentInitials}</span><div><p className="text-[18px] font-extrabold [overflow-wrap:anywhere]">{joinedAgent.name}</p><p className="text-[14px] text-[#5A6E63]">{joinedAgent.community} • {joinedAgent.lga} • {joinedAgent.state}</p><p className="mt-2 text-[13px] font-extrabold tracking-widest text-[#1A7A4A]">AGENT ID</p><p className="text-[26px] font-extrabold tracking-wide [overflow-wrap:anywhere]">{joinedAgent.agentId || ''}</p><p className="text-[14px] font-bold">Phone: {joinedAgent.phone} • Status: New Agent</p><p className="text-[13px] text-[#5A6E63]">PIN hint: your 4-digit PIN is the one you just created. Keep it safe — you will use it for the WhatsApp Bot.</p></div></div><p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-bold">Your first tasks are waiting: Visit your first farmer, Record your first farm, Meet your first 5 farmers.</p><div className="mt-4"><button onClick={goToJoinedAgentDashboard} className="w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[15px] font-extrabold text-white">Go to My Agent Dashboard</button></div></section>
              ) : (
                <div>
                  <div className="mt-4"><p className="text-[14px] font-extrabold">Step {agentStep} of 5</p><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${agentStep * 20}%` }} /></div></div>
                  {agentStep === 1 && <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[20px] font-extrabold">Step 1 — Where Are You?</h2><p className="mt-1 text-[14px] font-bold text-[#5A6E63]">You bring trust. We bring the system. Start with your State.</p><div className="mt-3"><LocationSelects value={agentForm} onChange={(patch) => setAgentForm({ ...agentForm, ...patch })} onJoinWaitlist={() => openWaitlistForm(agentForm.lga, agentForm.name, agentForm.phone, 'Rice', '', agentForm.state)} /></div><label className="mt-3 block text-[13px] font-bold">Full Name<input value={agentForm.name} onChange={e => setAgentForm({ ...agentForm, name: e.target.value })} placeholder="Your full name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Phone Number (WhatsApp)<input value={agentForm.phone} onChange={e => setAgentForm({ ...agentForm, phone: e.target.value })} placeholder="+234 800 000 0000" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><LocationGuide /><button onClick={() => { if (!agentForm.state) { setNotice('Choose your State first, then your Local Government (LGA).'); return; } if (agentForm.state !== 'Abia' || agentForm.lga !== 'Ikwuano') { setNotice('Rice & Roots is starting with 100 hectares in Ikwuano, Abia State. Join the waitlist for your State and LGA.'); return; } if (!agentForm.ward || !agentForm.clan || !agentForm.autonomousCommunity || !agentForm.village) { setNotice('Choose Ward, Clan, Autonomous Community, then Village / Hamlet.'); return; } if (!agentForm.name.trim() || !agentForm.phone.trim()) { setNotice('Enter your full name and phone number.'); return; } setAgentStep(2); window.scrollTo({ top: 0 }); }} className="mt-5 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Continue</button></section>}
                  {agentStep === 2 && <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[20px] font-extrabold">Step 2 — Can You Work Here?</h2>{([['livesHere', 'Do you live in this community?'], ['hasPhone', 'Do you have a phone with WhatsApp?'], ['canWalk', 'Can you walk to farms?']] as const).map(([key, label]) => <div key={key} className="mt-3"><p className="text-[14px] font-bold">{label}</p><div className="mt-2 flex gap-2">{['Yes', 'No'].map(v => <button key={v} onClick={() => setAgentForm({ ...agentForm, [key]: v })} className={`flex-1 rounded-full px-4 py-3 text-[14px] font-extrabold ${agentForm[key] === v ? 'bg-[#1A7A4A] text-white' : 'bg-[#F7FAF8]'}`}>{v}</button>)}</div></div>)}<p className="mt-4 text-[14px] font-bold">Language you speak — tap all that apply</p><div className="mt-2 flex flex-wrap gap-2">{['Igbo', 'English', 'Pidgin'].map(l => <button key={l} onClick={() => setAgentForm({ ...agentForm, languages: agentForm.languages.includes(l) ? agentForm.languages.filter(x => x !== l) : [...agentForm.languages, l] })} className={`rounded-full px-4 py-3 text-[14px] font-extrabold ${agentForm.languages.includes(l) ? 'bg-[#1A7A4A] text-white' : 'bg-[#F7FAF8]'}`}>{l}</button>)}</div><div className="mt-5 flex gap-2"><button onClick={() => setAgentStep(1)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-4 text-[14px] font-extrabold">Back</button><button onClick={() => { if (!agentForm.languages.length) { setNotice('Pick at least one language you speak.'); return; } setAgentStep(3); window.scrollTo({ top: 0 }); }} className="flex-1 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Continue</button></div></section>}
                  {agentStep === 3 && <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[20px] font-extrabold">Step 3 — Prove Who You Are</h2><p className="mt-1 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">We check this so farmers can trust you.</p><label className="mt-3 block text-[13px] font-bold">ID Type<select value={agentForm.idType} onChange={e => setAgentForm({ ...agentForm, idType: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option>NIN</option><option>Voters Card</option><option>Driver&apos;s Licence</option></select></label><label className="mt-3 block text-[13px] font-bold">ID Number<input value={agentForm.idNumber} onChange={e => setAgentForm({ ...agentForm, idNumber: e.target.value })} placeholder="Enter your ID number" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Guarantor Name — one person in the village who knows you<input value={agentForm.guarantorName} onChange={e => setAgentForm({ ...agentForm, guarantorName: e.target.value })} placeholder="Guarantor full name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Guarantor Phone<input value={agentForm.guarantorPhone} onChange={e => setAgentForm({ ...agentForm, guarantorPhone: e.target.value })} placeholder="Guarantor phone" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><div className="mt-5 flex gap-2"><button onClick={() => setAgentStep(2)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-4 text-[14px] font-extrabold">Back</button><button onClick={() => { if (!agentForm.idNumber.trim() || !agentForm.guarantorName.trim() || !agentForm.guarantorPhone.trim()) { setNotice('Fill in your ID number and your guarantor.'); return; } setAgentStep(4); window.scrollTo({ top: 0 }); }} className="flex-1 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Continue</button></div></section>}
                  {agentStep === 4 && <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[20px] font-extrabold">Step 4 — Agent Agreement</h2><div className="mt-3 rounded-2xl bg-[#F7FAF8] p-4 text-[16px] leading-relaxed font-bold">I will be honest. I will visit farmers. I will not cheat on counting or money. I will explain in a language farmers understand.</div><label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-[#DCE9DF] p-4 font-bold"><input type="checkbox" checked={agentRead} onChange={e => setAgentRead(e.target.checked)} className="mt-1 h-5 w-5 shrink-0" /> I have read it / Agent read it to me</label><p className="mt-4 font-extrabold">How do you want to sign?</p><div className="mt-2 grid gap-2">{(['Written', 'Thumbprint', 'Verbal'] as const).map(m => <label key={m} className={`cursor-pointer rounded-2xl border-2 p-4 ${agentForm.agreementMethod === m ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><span className="flex items-center gap-2"><input type="radio" name="agentAgreement" checked={agentForm.agreementMethod === m} onChange={() => setAgentForm({ ...agentForm, agreementMethod: m })} /><strong>{m === 'Written' ? 'Written — sign on screen' : m === 'Thumbprint' ? 'Thumbprint' : 'Verbal — say YES'}</strong></span>{m === 'Written' && agentForm.agreementMethod === 'Written' && <span className="mt-3 block"><button type="button" onClick={() => setAgentSigned(!agentSigned)} className="w-full rounded-full bg-[#0E2E1F] px-4 py-3 text-[14px] font-extrabold text-white">{agentSigned ? 'Signature captured ✓ — tap to clear' : 'Sign on screen'}</button>{agentSigned && <span className="mt-2 block rounded-xl border-2 border-dashed border-[#1A7A4A] bg-white p-4 text-center font-display text-[28px] italic">{agentForm.name || 'Signed'}</span>}</span>}{m === 'Thumbprint' && agentForm.agreementMethod === 'Thumbprint' && <span className="mt-3 block"><button type="button" onClick={() => setAgentThumb(true)} className="w-full rounded-full bg-[#0E2E1F] px-4 py-3 text-[14px] font-extrabold text-white">Capture Thumbprint</button>{agentThumb && <span className="mt-2 block rounded-xl bg-white p-4 text-center text-[14px] font-bold">Thumbprint captured ✓</span>}</span>}{m === 'Verbal' && agentForm.agreementMethod === 'Verbal' && <span className="mt-3 block"><button type="button" onClick={() => setAgentVerbal(!agentVerbal)} className={`w-full rounded-full px-4 py-3 text-[14px] font-extrabold ${agentVerbal ? 'bg-[#1A7A4A] text-white' : 'bg-[#F2C94C] text-[#0E2E1F]'}`}>{agentVerbal ? 'Verbal YES recorded ✓' : 'Say YES — Record Verbal Agreement'}</button></span>}</label>)}</div><div className="mt-5 flex gap-2"><button onClick={() => setAgentStep(3)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-4 text-[14px] font-extrabold">Back</button><button onClick={() => { if (!agentRead) { setNotice('Tick “I have read it / Agent read it to me” before you agree.'); return; } if (agentForm.agreementMethod === 'Written' && !agentSigned) { setNotice('Sign on screen before you agree.'); return; } if (agentForm.agreementMethod === 'Thumbprint' && !agentThumb) { setNotice('Capture your thumbprint before you agree.'); return; } if (agentForm.agreementMethod === 'Verbal' && !agentVerbal) { setNotice('Say your verbal YES before you agree.'); return; } setAgentStep(5); window.scrollTo({ top: 0 }); }} className="flex-1 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">I Agree</button></div></section>}
                  {agentStep === 5 && <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[20px] font-extrabold">Step 5 — Set Your PIN + Done</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Your 4-digit PIN is for the WhatsApp Bot. Keep it safe.</p><label className="mt-3 block text-[13px] font-bold">Create 4-digit PIN<input type="password" inputMode="numeric" maxLength={4} value={agentPin} onChange={e => setAgentPin(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="••••" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3 text-center text-[22px] tracking-[0.5em]" /></label><label className="mt-3 block text-[13px] font-bold">Confirm PIN<input type="password" inputMode="numeric" maxLength={4} value={agentPinConfirm} onChange={e => setAgentPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="••••" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3 text-center text-[22px] tracking-[0.5em]" /></label><div className="mt-5 flex gap-2"><button onClick={() => setAgentStep(4)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-4 text-[14px] font-extrabold">Back</button><button onClick={finishAgentOnboarding} disabled={busy} className="flex-1 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Finish — Welcome'}</button></div></section>}
                </div>
              )}
            </div>
          )}

          {appTab === 'journey' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Farmer Workflow - From SMS to Paid</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">One farmer, seven steps. Every step has proof.</p>
              <label className="mt-4 block text-[13px] font-bold">Farmer</label><select value={journeyFarmer} onChange={e => setJourneyFarmer(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3">{farmers.map(f => <option key={f.id}>{f.value.name}</option>)}</select>
              <p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold">Next Step for {journeyFarmer}: Come to hall Friday</p>
              <div className="relative mt-5 space-y-3">{journeySteps.map((s, i) => <article key={s.title} className="rounded-[1.3rem] bg-white p-5 card-shadow"><button onClick={() => setJourneyStep(journeyStep === i ? -1 : i)} aria-expanded={journeyStep === i} className="flex w-full items-start gap-3 text-left"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#1A7A4A] text-[15px] font-extrabold text-white">{i + 1}</span><span className="min-w-0 flex-1"><span className="block text-[17px] font-extrabold [overflow-wrap:anywhere]">{s.title}</span><span className="mt-1 block text-[13px] font-extrabold text-[#1A7A4A]">{s.status}</span></span><ChevronDown className={`shrink-0 transition-transform ${journeyStep === i ? 'rotate-180' : ''}`} /></button>{journeyStep === i && <div className="mt-3 border-t border-[#E8F2EB] pt-3 text-[14px] leading-relaxed"><p><strong>What farmer did:</strong> {s.farmerDid}</p><p className="mt-1"><strong>What agent did:</strong> {s.agentDid}</p><p className="mt-2 rounded-2xl bg-[#FFF3C4] px-3 py-2 font-bold">Proof: {s.proof}</p></div>}</article>)}</div>
              <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => { setRecordFarmer(journeyFarmer); setRecordSaved(false); setAppTab('record'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-[#1A7A4A] px-5 py-4 text-[14px] font-extrabold text-white">Record Visit for {journeyFarmer}</button><button onClick={() => { setAppTab('farmers'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-white px-5 py-4 text-[14px] font-extrabold card-shadow">Back to Farmers</button></div>
            </div>
          )}

          {appTab === 'aggregators' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Aggregator Workflow - From Demand to Payment</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">Farmer never negotiates price alone. FAaaS negotiates bulk price, protects farmer from cheating on weight.</p>
              <section className="mt-4 rounded-[1.4rem] bg-[#FFF3C4] p-5 card-shadow"><p className="font-extrabold">Farmer never negotiates price alone.</p><p className="mt-1 text-[14px] leading-relaxed">FAaaS negotiates bulk price, protects farmer from cheating on weight.</p></section>
              <div className="mt-4 space-y-3">{[
                { t: 'Step 1 — Demand', d: 'Aggregator Green Harvest Ltd posts: “Need 15 tons Cassava, ₦180/kg, by Friday, Umudim”' },
                { t: 'Step 2 — Match', d: 'FAaaS matches 12 farmers in Umudim who can supply 15 tons. Matched farmers are listed below with expected supply.' },
                { t: 'Step 3 — Aggregate', d: 'Agent collects harvest from farmers, weighs each bag at hall, grades (Good / Average), logs weight per farmer.' },
                { t: 'Step 4 — Deliver', d: 'Agent delivers bulk 15 tons to aggregator, aggregator signs receipt, photo of truck / bags.' },
                { t: 'Step 5 — Pay', d: 'Aggregator pays FAaaS ₦2,700,000 (15 tons × ₦180). FAaaS auto-splits: Farmers 95% = ₦2,565,000, FAaaS 5% = ₦135,000. Each farmer gets receipt SMS.' },
              ].map(s => <article key={s.t} className="rounded-[1.3rem] bg-white p-5 card-shadow"><h2 className="text-[17px] font-extrabold">{s.t}</h2><p className="mt-1 text-[14px] leading-relaxed text-[#344A3E]">{s.d}</p></article>)}</div>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[20px] font-extrabold">Aggregator: Green Harvest Ltd</h2><p className="mt-2 text-[15px]"><strong>Demand:</strong> 15 tons Cassava • ₦180/kg • Friday • Umudim</p><p className="mt-1 text-[15px]"><strong>Matched Farmers:</strong> 12 farmers in Umudim</p><p className="mt-3 font-extrabold">Collected: {collectedKg.toLocaleString()}kg / Target 15,000kg</p><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${Math.min(100, Math.round(collectedKg / 15000 * 100))}%` }} /></div><p className="mt-3 text-[15px]">Collected value: <strong>{fmt(aggregatorTotal)}</strong> • Farmers 95%: <strong>{fmt(aggregatorFarmerShare)}</strong> • FAaaS 5%: <strong>{fmt(aggregatorFaaasShare)}</strong></p><p className="mt-1 text-[14px] font-extrabold">Payment Status: {aggregatorPaid ? 'Paid ✓' : 'Pending'}</p>{aggregatorPaid && <p className="mt-2 rounded-2xl bg-white/10 p-3 text-[14px] font-bold">Reconciliation updated — Collected {fmt(aggregatorTotal)} • Farmers {fmt(aggregatorFarmerShare)} (95%) • FAaaS {fmt(aggregatorFaaasShare)} (5%) • Receipt SMS sent to farmers ✓</p>}<p className="mt-1 text-[14px] text-[#5A6E63]">Full demand value at 15 tons: ₦2,700,000 — Farmers ₦2,565,000 • FAaaS ₦135,000</p>
                <form onSubmit={addWeighing} className="mt-4 rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">Record Weighing</p><label className="mt-2 block text-[13px] font-bold">Farmer</label><select value={weighFarmer} onChange={e => setWeighFarmer(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3">{farmers.map(f => <option key={f.id}>{f.value.name}</option>)}</select><div className="grid gap-3 sm:grid-cols-2"><label className="mt-2 block text-[13px] font-bold">Weight (kg)<input type="number" min={1} value={weighKg} onChange={e => setWeighKg(Number(e.target.value) || 0)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><label className="mt-2 block text-[13px] font-bold">Grade<select value={weighGrade} onChange={e => setWeighGrade(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option>Good</option><option>Average</option></select></label></div><button className="mt-3 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[15px] font-extrabold text-white">Record Weighing</button></form>
                <button onClick={() => { setAggregatorPaid(true); setNotice(`Aggregator Paid ✓ — Reconciliation updated: Collected ${fmt(aggregatorTotal)} • Farmers ${fmt(aggregatorFarmerShare)} (95%) • FAaaS ${fmt(aggregatorFaaasShare)} (5%) • Receipt SMS sent to farmers.`); }} disabled={aggregatorPaid} className="mt-3 w-full rounded-full bg-[#F2C94C] px-5 py-4 text-[15px] font-extrabold text-[#0E2E1F] disabled:opacity-60">{aggregatorPaid ? 'Aggregator Paid ✓' : 'Mark Aggregator Paid'}</button>
              </section>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Per-Farmer Breakdown</h2><div className="mt-3 space-y-2">{weighings.map((w, i) => <div key={`${w.farmer}-${i}`} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F7FAF8] p-3 text-[14px]"><span className="font-extrabold [overflow-wrap:anywhere]">{w.farmer}</span><span>{w.kg}kg • {w.grade} • {fmt(w.kg * w.pricePerKg)}</span><span className="font-extrabold">Farmer {fmt(Math.round(w.kg * w.pricePerKg * 0.95))}</span></div>)}</div><p className="mt-3 text-[13px] text-[#5A6E63]">Example: Adaeze 420kg → ₦75,600 → Farmer ₦71,820 • Chidi 380kg → ₦68,400 → Farmer ₦64,980</p></section>
            </div>
          )}

          {appTab === 'insights' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Agent Insights</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">What the app tells you — and where each insight came from.</p>
              <section className="mt-4 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><p className="font-extrabold">Insight = Data you recorded on the farm, turned into next action.</p><p className="mt-1 text-[14px] text-[#DCE9DF]">Insight is not magic. It is SMS replies + verification + harvest logs, turned into the next action.</p></section>
              <div className="mt-4 grid gap-3">{[{ t: '8 farmers have NOT replied YES — Call them today', c: 'From: SMS replies + Verification + Harvest logs', a: 'View 8 Farmers', fn: () => { setAppTab('farmers'); window.scrollTo({ top: 0 }); } }, { t: '3 farmers said “I no understand” — They need a visit, not SMS', c: 'From: SMS replies + Verification + Harvest logs', a: 'View 3', fn: () => { setAppTab('broadcast'); setBroadcastTab('replies'); window.scrollTo({ top: 0 }); } }, { t: '12 farmlands verified, 18.4 ha total — Expected yield ~184 tons cassava', c: 'From: SMS replies + Verification + Harvest logs', a: 'View Map', fn: () => { setAppTab('farmers'); setFarmerFilter('Farmland Verified'); window.scrollTo({ top: 0 }); } }, { t: '5 farmers ready for harvest this week — 2.1 tons ready to aggregate', c: 'From: SMS replies + Verification + Harvest logs', a: 'View Harvest', fn: () => { setAppTab('harvest'); window.scrollTo({ top: 0 }); } }].map(x => <article key={x.t} className="rounded-[1.3rem] bg-white p-5 card-shadow"><p className="text-[17px] font-extrabold leading-snug [overflow-wrap:anywhere]">{x.t}</p><p className="mt-2 text-[13px] text-[#5A6E63]">How it was calculated: {x.c}</p><button onClick={x.fn} className="mt-3 rounded-full bg-[#1A7A4A] px-5 py-3.5 text-[14px] font-extrabold text-white">{x.a}</button></article>)}</div>
            </div>
          )}

          {appTab === 'record' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Record on Farm</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">Step-by-step recording flow. Works with no network — saves offline, syncs later.</p>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="font-extrabold">Recording on farm = GPS + Photo + Signature + Timestamp.</p><p className="mt-1 text-[14px] leading-relaxed">If not recorded, it did not happen. This is the proof government and aggregator trust.</p><p className="mt-3 rounded-2xl bg-[#E8F2EB] p-3 text-[14px] font-bold">Example — Last recording for Adaeze: 12 May, 10:14am, Umudim Farm, GPS 5.123, 7.456, Photo + Signature, Verified Farmland 1.5 ha</p></section>
              {recordSaved && <p role="status" className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">Saved offline ✓ Proof: GPS + Photo + Signature + Timestamp — {recordSavedAt}. It appears in the farmer timeline and in Tasks as Done.</p>}
              <form onSubmit={saveVisitRecord} className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow">
                <p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">STEP A — OPEN OFFLINE FORM</p><p className="mt-1 text-[14px]">Agent taps “Record Visit” → App opens offline form (works with no network).</p>
                <p className="mt-4 text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">STEP B — AUTO-CAPTURED</p><div className="mt-2 grid gap-2 sm:grid-cols-3"><span className="rounded-2xl bg-[#F7FAF8] p-3 text-[14px] font-bold">GPS: 5.123, 7.456</span><span className="rounded-2xl bg-[#F7FAF8] p-3 text-[14px] font-bold">Date + Time: {currentDateTime}</span><span className="rounded-2xl bg-[#F7FAF8] p-3 text-[14px] font-bold">Agent: Chiamaka</span></div>
                <p className="mt-4 text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">STEP C — AGENT RECORDS</p>
                <label className="mt-2 block text-[13px] font-bold">Farmer</label><select value={recordFarmer} onChange={e => setRecordFarmer(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3">{farmers.map(f => <option key={f.id}>{f.value.name}</option>)}</select>
                <label className="mt-3 block text-[13px] font-bold">Visit Type</label><select value={recordType} onChange={e => setRecordType(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Verification</option><option>Delivery</option><option>Harvest</option><option>Follow-up</option></select>
                <div className="mt-4 overflow-hidden rounded-2xl bg-white card-shadow"><div className="relative"><img src={farmPhotoCycle[recordPhotoIdx]} alt={`AI farm photo — ${farmPhotoLabels[recordPhotoIdx]}`} className="h-52 w-full object-cover" /><span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-[12px] font-extrabold text-white">AI Farm Photo • Auto-captured • GPS 5.123, 7.456 • 9 Dec 10:14am</span></div><div className="p-4"><p className="font-extrabold">AI Analysis: Crop: Cassava ✓, Estimated Size: 1.5 ha, Health: Good, Rows: 42, Confidence: 94%</p><div className="mt-3 flex items-center gap-3"><img src={farmerPortraitImg} alt="Farmer Photo — Adaeze Okonkwo" className="h-14 w-14 rounded-full object-cover" /><p className="text-[13px] font-bold">Farmer Photo • {recordFarmer}</p></div><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => { setRecordPhotoIdx(i => (i + 1) % farmPhotoCycle.length); setRecordPhotoUsed(false); setNotice('Retake — next AI farm photo loaded.'); }} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Retake Photo</button><button type="button" onClick={() => { setRecordPhotoUsed(true); setRecordPhoto(true); setNotice('Photo saved ✓ — AI farm photo attached to this visit.'); }} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Use This Photo</button><button type="button" onClick={() => setLightboxImg({ src: farmPhotoCycle[recordPhotoIdx], caption: 'AI Farm Photo • GPS 5.123, 7.456 • 9 Dec 10:14am' })} className="rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold">View Full Photo</button></div>{recordPhotoUsed && <p className="mt-2 text-[13px] font-extrabold text-[#1A7A4A]">Photo saved ✓ — attached to this visit.</p>}</div></div>
                <label className="mt-3 block text-[13px] font-bold">Note (voice-to-text or text)</label><textarea value={recordNote} onChange={e => setRecordNote(e.target.value)} rows={3} placeholder="What did you see on the farm?" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                <p className="mt-4 text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">STEP D — FARMER CONFIRMS</p>
                <button type="button" onClick={() => setRecordSigned(!recordSigned)} className={`mt-2 w-full rounded-full px-5 py-4 text-[15px] font-extrabold ${recordSigned ? 'bg-[#1A7A4A] text-white' : 'bg-[#F2C94C] text-[#0E2E1F]'}`}>{recordSigned ? 'Signed ✓ — Farmer signed / thumbprint' : 'Farmer signs / thumbprint'}</button>
                <p className="mt-4 text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">STEP E — SAVE</p>
                <button disabled={busy} className="mt-2 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save Visit — Will sync when network returns'}</button>
              </form>
              <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Saved Visits</h2><div className="mt-3 space-y-2">{visits.map(v => <div key={v.id} className="rounded-2xl bg-[#F7FAF8] p-3 text-[14px]"><p className="font-extrabold [overflow-wrap:anywhere]">{v.value.farmer} • {v.value.type}</p><p className="mt-1">{v.value.recordedAt} • GPS {v.value.gps} • Agent {v.value.agent}</p><p className="mt-1 [overflow-wrap:anywhere]">{v.value.note}</p><p className="mt-1 font-bold">{v.value.photo ? 'Photo ✓ ' : ''}{v.value.signed ? 'Signature ✓' : ''}</p></div>)}</div></section>
            </div>
          )}

          {appTab === 'farmers' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Farmers</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">{filteredFarmers.length} shown • {agentOnly ? displayFarmers.length : totalFarmers} in network • {agentOnly ? displayFarmers.filter(f => f.value.status === 'Verified').length : verifiedCount} Verified</p>
              {agentOnly && joinedAgent && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Showing: {joinedAgent.community} only</span><button onClick={() => { setSearch(''); setCommunityFilter('All'); setFarmerFilter('All'); setNotice(`Showing ${joinedAgent.community} only — your community stays on.`); }} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Clear filter</button><button onClick={() => setShowDemoData(v => !v)} aria-pressed={showDemoData} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Show Demo Data: {showDemoData ? 'ON' : 'OFF'}</button></div>}
              <label className="mt-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 card-shadow"><Search size={18} className="text-[#5A6E63]" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or crop" className="w-full outline-none" aria-label="Search farmers" /></label>
              <div className="mt-3 flex flex-wrap gap-2">{['All', ...IKWUANO_CLANS].map(c => <button key={c} onClick={() => setCommunityFilter(c)} className={`rounded-full px-4 py-2.5 text-[14px] font-extrabold ${communityFilter === c ? 'bg-[#0E2E1F] text-white' : 'bg-white text-[#344A3E]'}`}>{c === 'All' ? 'All Clans' : c}</button>)}</div><div className="mt-2 grid gap-2 sm:grid-cols-2"><select value={communityFilter === 'All' ? '' : communityFilter} onChange={e => setCommunityFilter(e.target.value || 'All')} aria-label="Filter by clan" className="rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option value="">Clan filter</option>{IKWUANO_CLANS.map(c => <option key={c}>{c}</option>)}</select><select value={search} onChange={e => setSearch(e.target.value)} aria-label="Filter by village" className="rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option value="">Village filter (use search)</option></select></div><LocationGuide />
              <div className="mt-2 flex flex-wrap gap-2">{['All', 'Verified', 'Draft-Unverified', 'Farmland Verified', 'Overlap Issue'].map(c => <button key={c} onClick={() => setFarmerFilter(c)} className={`rounded-full px-4 py-2.5 text-[14px] font-extrabold ${farmerFilter === c ? 'bg-[#1A7A4A] text-white' : 'bg-white text-[#344A3E]'}`}>{c}</button>)}</div>
              <div className="mt-2 flex flex-wrap gap-2" aria-label="Filter by AFAN ID">{(['All', 'Has AFAN ID', 'No AFAN ID'] as const).map(c => <button key={c} onClick={() => setAfanFilter(c)} aria-pressed={afanFilter === c} className={`rounded-full px-4 py-2.5 text-[14px] font-extrabold ${afanFilter === c ? 'bg-[#334155] text-white' : 'bg-white text-[#344A3E]'}`}>{c === 'All' ? 'All AFAN' : c}</button>)}</div>
              <button onClick={() => { setWizard(wizardDefaults); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); setAppTab('add'); window.scrollTo({ top: 0 }); }} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white"><Plus size={17} /> Add Farmer</button>
              <div className="mt-4 space-y-3">
                {filteredFarmers.map(f => {
                  const delivery = deliveries.find(d => d.value.farmer === f.value.name);
                  const fl = farmlandFor(f.value.name);
                  const payment = payments.find(p => p.value.farmer === f.value.name);
                  const farmerComplaints = complaints.filter(c => c.value.farmer === f.value.name);
                  const isPaid = payment?.value.status === 'Paid';
                  return (
                  <article key={f.id} className="rounded-[1.3rem] bg-white p-4 card-shadow">
                    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[18px] font-extrabold [overflow-wrap:anywhere]">{f.value.name}</p><p className="text-[14px] text-[#5A6E63]">{f.value.crop} • {locationLine(f.value)}{needsLocationCorrection(f.value) && <span className="ml-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-extrabold text-red-800">Needs location correction</span>}</p><p className="mt-1 text-[13px] font-bold">Registered by: {(f.value.agentId || f.value.agentName) ? `${f.value.agentName || f.value.assignedAgent || 'Agent'} (${f.value.agentId || ''})` : 'HQ / Unassigned'}</p><p className="mt-1 flex flex-wrap items-center gap-1"><span className={addsBadge(f.value.adds_verified).className}>{addsBadge(f.value.adds_verified).label}</span>{f.value.afan_id && <span className="inline-block rounded-full bg-[#E8EEF5] px-2 py-1 text-[12px] font-bold text-[#334155]">AFAN</span>}{f.value.adds_id && <span className="text-[13px] font-bold text-[#5A6E63] [overflow-wrap:anywhere]">ADDS: {f.value.adds_id}</span>}</p><p className="mt-1 flex flex-wrap gap-1"><span className={`inline-block rounded-full px-2 py-1 text-[12px] font-bold ${f.value.status === 'Verified' ? 'bg-[#1A7A4A] text-white' : f.value.status === 'Draft' ? 'bg-red-600 text-white' : 'bg-[#E8F2EB] text-[#1A7A4A]'}`}>{f.value.status === 'Verified' ? 'Farmer Verified ✓' : f.value.status === 'Draft' ? 'Draft / Unverified — Needs Verification' : f.value.status}</span><span className={`inline-block rounded-full px-2 py-1 text-[12px] font-bold ${hasAgreement(f.value.name) ? 'bg-[#0E2E1F] text-white' : 'bg-[#FFF3C4] text-[#0E2E1F]'}`}>Agreement: {hasAgreement(f.value.name) ? 'Signed ✓' : 'Pending'}</span>{hasAgreement(f.value.name) && <span className="inline-block rounded-full bg-[#E8F2EB] px-2 py-1 text-[12px] font-bold text-[#1A7A4A]">Active</span>}{fl && <span className="inline-block rounded-full bg-[#F2C94C] px-2 py-1 text-[12px] font-bold">Farmland Verified ✓ {fl.areaHa} ha</span>}{fl?.overlap && <span className="inline-block rounded-full bg-red-100 px-2 py-1 text-[12px] font-bold text-red-800">⚠ Overlap Issue</span>}{delivery && <span className="inline-block rounded-full bg-[#FFF3C4] px-2 py-1 text-[12px] font-bold">Delivery: {delivery.value.status}</span>}</p></div><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#F2C94C] text-[18px] font-extrabold">{f.value.name[0]}</span></div>
                    <div className="mt-3 flex gap-2"><button onClick={() => { setNotice(`Calling ${f.value.name} at ${f.value.phone || 'saved number'}.`); }} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1A7A4A] px-3 py-3 text-[14px] font-extrabold text-white"><PhoneCall size={16} /> Call</button><button onClick={() => setSelectedFarmer(selectedFarmer === f.id ? null : f.id)} className="inline-flex flex-1 items-center justify-center rounded-full border-2 border-[#0E2E1F] px-3 py-3 text-[14px] font-extrabold">{selectedFarmer === f.id ? 'Hide Detail' : 'View'}</button><button onClick={() => openWizardForFarmer(f)} className="inline-flex flex-1 items-center justify-center rounded-full bg-[#F2C94C] px-3 py-3 text-[14px] font-extrabold text-[#0E2E1F]">{f.value.status === 'Verified' ? 'Verified ✓' : 'Complete Verification'}</button></div>
                    {selectedFarmer === f.id && <div className="mt-4 rounded-2xl bg-[#F7FAF8] p-4">
                      {f.value.status !== 'Verified' && <div className="mb-3 rounded-2xl bg-red-100 px-4 py-3"><p className="text-[14px] font-extrabold text-red-800">Needs Verification - Tap to Complete</p><button onClick={() => openWizardForFarmer(f)} className="mt-2 rounded-full bg-red-600 px-4 py-2.5 text-[13px] font-extrabold text-white">Complete Verification</button></div>}
                      {f.value.status === 'Verified' && <p className="mb-2 rounded-2xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-extrabold text-[#1A7A4A]">Verified — both checks done</p>}
                      <p className="font-extrabold">Program Status</p><p className="mt-1 text-[14px] text-[#5A6E63]">{f.value.program} • {f.value.status}</p><p className="mt-1 text-[14px]">Phone: {f.value.phone || 'Not added yet'}</p><p className="mt-1 text-[14px]">Farm pin: {farmCoordsFrom(f.value) || farmCoordsFrom(fl) ? `lat ${(farmCoordsFrom(f.value) || farmCoordsFrom(fl))!.latitude}, lon ${(farmCoordsFrom(f.value) || farmCoordsFrom(fl))!.longitude}` : 'No pin yet — add lat/lon to enable live refresh'}</p><div className="mt-3 rounded-2xl bg-white p-3 card-shadow"><p className="font-extrabold">Abia ADDS</p><p className="mt-1 flex flex-wrap gap-1"><span className={addsBadge(f.value.adds_verified).className}>{addsBadge(f.value.adds_verified).label}</span></p><p className="mt-2 text-[14px]">Registered on ADDS: <strong>{f.value.adds_registered || 'Not sure'}</strong></p>{f.value.adds_id && <p className="mt-1 text-[14px] [overflow-wrap:anywhere]">ADDS ID: <strong>{f.value.adds_id}</strong></p>}<p className="mt-1 text-[14px]">ADDS status: <strong>{f.value.adds_verified || 'Pending'}</strong>{f.value.adds_verified_at ? ` • Verified on ${f.value.adds_verified_at}` : ''}{f.value.adds_last_checked ? ` • Last checked ${f.value.adds_last_checked}` : ''}</p>{f.value.adds_soil_notes && <p className="mt-1 text-[14px] [overflow-wrap:anywhere]">Soil / fertilizer notes: {f.value.adds_soil_notes}</p>}<div className="mt-2 flex flex-wrap gap-2"><button onClick={() => markAddsStatus(f.value.name, 'Verified')} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Mark Verified</button><button onClick={() => markAddsStatus(f.value.name, 'Not found')} className="rounded-full bg-red-600 px-4 py-2.5 text-[13px] font-extrabold text-white">Mark Not Found</button><button onClick={() => openAddsTask(f.value.name)} className="rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Open Verification Task</button></div></div><div className="mt-3 rounded-2xl bg-white p-3 card-shadow"><p className="font-extrabold">AFAN (Optional)</p><p className="mt-1 flex flex-wrap items-center gap-2 text-[14px]"><span>AFAN ID: <strong className="[overflow-wrap:anywhere]">{f.value.afan_id ? f.value.afan_id : 'Not provided'}</strong></span>{f.value.afan_id && <span className={`inline-block rounded-full px-2 py-1 text-[12px] font-bold ${f.value.afan_verified ? 'bg-[#1A7A4A] text-white' : 'bg-[#E8EEF5] text-[#334155]'}`}>{f.value.afan_verified ? 'AFAN Verified' : 'AFAN ID on file'}</span>}</p><p className="mt-2 text-[13px] text-[#5A6E63]">AFAN is national membership. ADDS is the state check for this programme.</p></div>
                      <p className="mt-3 font-extrabold">Status</p><p className="mt-1 text-[14px]">Confirmed = replied YES. Verified = agent saw ID + farm + photo. {f.value.status === 'Verified' ? 'This farmer is Verified.' : f.value.status === 'Confirmed' ? 'This farmer is Confirmed but NOT Verified — needs verification.' : 'This farmer is Not Verified yet.'}</p>
                      {verifications.filter(v => v.value.farmer === f.value.name).map(v => <p key={v.id} className="mt-1 text-[14px]">ID: {v.value.idType} {v.value.idNumber} • Farm {v.value.farmSize} ha • GPS {v.value.gps} • Confirmer {v.value.confirmer}</p>)}
                      <p className="mt-3 font-extrabold">Delivery Status</p><p className="mt-1 text-[14px]">{delivery ? `${delivery.value.program} • ${delivery.value.collected}/${delivery.value.expected} bags • ${delivery.value.status}${delivery.value.date ? ` • ${delivery.value.date}` : ''} • Hub ${delivery.value.hub}` : 'No delivery recorded yet.'}</p>
                      <p className="mt-3 font-extrabold">Payment Status</p><p className="mt-1 text-[14px]">{payment ? `${payment.value.weight}kg × ${fmt(payment.value.pricePerKg)} = ${fmt(payment.value.total)} • Farmer ${fmt(payment.value.farmerShare)} • ${payment.value.status}${payment.value.datePaid ? ` • Paid ${payment.value.datePaid}` : ''}` : 'No payment recorded yet.'}</p>
                      <div className="mt-3 rounded-2xl bg-white p-3 card-shadow"><p className="font-extrabold">Farmer Agreement</p>{(() => { const ag = agreementFor(f.value.name); return ag ? <><p className="mt-1 text-[14px] font-bold">Agreement: Signed ✓ ({ag.method}, {ag.date}, Witness {ag.witness})</p><p className="mt-1 text-[13px] text-[#5A6E63]">Language: {ag.language} • Read aloud: {ag.readAloud ? 'Yes' : 'No'} • Copy sent: {ag.copySent ? 'Yes via SMS' : 'No'}</p><div className="mt-2 flex flex-wrap gap-2"><button onClick={() => setViewingAgreement(f.value.name)} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">View Agreement</button><button onClick={() => sendAgreementCopy(f.value.name)} className="rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Send Copy via SMS</button><button onClick={() => openWizardForFarmer(f)} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Re-sign / Update</button></div></> : <><p className="mt-1 text-[14px] font-bold">Agreement: Pending — delivery and payment are blocked until signed.</p><button onClick={() => openWizardForFarmer(f)} className="mt-2 rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Complete Agreement (Step 4)</button></>; })()}</div>
                      {viewingAgreement === f.value.name && (() => { const ag = agreementFor(f.value.name); if (!ag) return null; return <div className="mt-3 rounded-2xl bg-white p-4 card-shadow"><div className="flex items-start justify-between gap-2"><div><p className="font-extrabold">FAaaS — Farmer Agreement</p><p className="mt-1 text-[13px] text-[#5A6E63]">Agreement between FAaaS and {f.value.name} • Date: {ag.date} • Agent: {ag.witness}</p></div><button onClick={() => setViewingAgreement(null)} className="rounded-full bg-[#E8F2EB] px-3 py-2 text-[12px] font-extrabold">Close</button></div><div className="mt-3 space-y-3">{AGREEMENT_CLAUSES[(ag.language as AgreementLang) || 'English'].map(c => <div key={c.title}><p className="text-[15px] font-extrabold">{c.title}</p><p className="mt-1 text-[15px] leading-relaxed">{c.body}</p></div>)}</div><p className="mt-3 rounded-2xl bg-[#E8F2EB] px-3 py-2 text-[14px] font-bold">Signed: {ag.method} • {ag.signedName} • Witness: {ag.witness} • {ag.date}</p><button onClick={() => sendAgreementCopy(f.value.name)} className="mt-2 rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Send Copy via SMS</button></div>; })()}
                      <div className="mt-3 rounded-2xl bg-white p-3 card-shadow"><p className="font-extrabold">Farm Photo Gallery</p><div className="mt-2 grid grid-cols-3 gap-2">{[{ s: farmRowsImg, a: 'Cassava farm rows' }, { s: farmerPortraitImg, a: 'Farmer holding cassava' }, { s: weighingImg, a: 'Weighing cassava sacks' }].map((im, i) => <button key={i} onClick={() => setLightboxImg({ src: im.s, caption: `${im.a} • ${f.value.name} • GPS 5.123, 7.456 • 9 Dec 10:14am` })}><img src={im.s} alt={`${im.a} — ${f.value.name}`} className="h-24 w-full rounded-xl object-cover" /></button>)}<button onClick={() => setLightboxImg({ src: aerialImg, caption: 'Satellite Map • Farm Boundary Walked • 1.5 ha' })} className="col-span-3"><img src={aerialImg} alt="Aerial farmland map — satellite view" className="h-28 w-full rounded-xl object-cover" /></button></div><p className="mt-2 text-[13px] font-bold">AI: Cassava ✓ • 1.5 ha • Health Good • Rows 42 • Confidence 94% • Tap any photo to view full.</p></div><div className="mt-3 rounded-2xl bg-white p-3 card-shadow"><p className="font-extrabold">Farmland Map</p>{fl ? <><svg viewBox="0 0 400 300" className="mt-2 w-full rounded-xl border border-[#DCE9DF] bg-[#E8F2EB]" role="img" aria-label={`Farmland map for ${f.value.name}`}><polygon points={fl.points.map(p => `${p.x},${p.y}`).join(' ')} fill="#1A7A4A" fillOpacity="0.35" stroke="#0E2E1F" strokeWidth="2" />{fl.points.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="7" fill="#F2C94C" stroke="#0E2E1F" strokeWidth="2" /><text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="800">{i + 1}</text></g>)}</svg><p className="mt-2 text-[14px]">Area: <strong>{fl.areaHa} ha</strong> • Claimed: {fl.claimedHa} ha • Perimeter: {fl.perimeterM}m • Boundary: {fl.points.length} points</p><p className="mt-1 text-[14px]">Tenure: {fl.landType} • {fl.landlord} • {fl.tenure}</p><p className="mt-1 text-[14px]">Crop: {fl.crop} • Planting Date: {fl.plantingDate}</p><p className="mt-1 text-[14px] font-bold">{fl.overlap ? `⚠ OVERLAP DETECTED: overlaps with ${fl.overlapWith} by ${fl.overlapPct}%.` : '✓ No Overlap - Farmland Verified'}</p></> : <p className="mt-1 text-[14px] text-[#5A6E63]">No farmland verified yet.</p>}<button onClick={() => openWizardForFarmer(f)} className="mt-2 rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Verify Farmland</button></div><SatelliteSection farmerName={f.value.name} />
                      <div className="mt-3 rounded-2xl bg-white p-3 card-shadow"><p className="font-extrabold">Eligible Opportunities</p>{opportunities.filter(o => !o.value.archived && (o.value.crops.includes('All') || o.value.crops.includes(f.value.crop))).length === 0 ? <p className="mt-1 text-[14px] text-[#5A6E63]">No government opportunities match this farmer&apos;s crop yet.</p> : opportunities.filter(o => !o.value.archived && (o.value.crops.includes('All') || o.value.crops.includes(f.value.crop))).map(o => { const ot = oppTasksForFarmer(o.id, f.value.name); const done = ot.filter(t => t.value.done).length; return <details key={o.id} className="mt-2 rounded-2xl bg-[#F7FAF8] p-3"><summary className="cursor-pointer font-bold [overflow-wrap:anywhere]">{o.value.title} — {o.value.status}{o.value.isPublished ? ' • Published' : ' • Not published'}</summary><p className="mt-1 text-[13px]">{o.value.value} • Apply: {o.value.applyVia} • {o.value.deadlineLabel}</p><p className="mt-1 text-[13px] font-bold">Next steps: {ot.length ? `${done}/${ot.length} done` : `${o.value.nextSteps.length} steps — not started`}</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${ot.length ? Math.round(done / ot.length * 100) : 0}%` }} /></div>{o.value.nextSteps.map((s, i) => <p key={i} className="mt-1 text-[13px]">{i + 1}. {s} — {ot[i]?.value.done ? 'Done' : 'Pending'}</p>)}</details>; })}</div>
                      <p className="mt-3 font-extrabold">Programs &amp; Steps</p>{programsDisplay.map(p => { const step = farmerStepFor(p, f.value.name); const next = p.farmerSteps[Math.min(step, p.farmerSteps.length - 1)] || ''; return <div key={p.name} className="mt-2 rounded-2xl bg-white p-3 card-shadow"><p className="text-[14px] font-bold [overflow-wrap:anywhere]">{p.name}: Step {step} of {p.farmerSteps.length} - Next: {step === 0 ? p.farmerSteps[0] : next}</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${Math.round(step / Math.max(1, p.farmerSteps.length) * 100)}%` }} /></div></div>; })}
                      <p className="mt-3 font-extrabold">Next Season Priority</p><p className="mt-1 text-[14px]">{isPaid ? 'Next Season: Eligible for Next Program - Yes (delivered last season, no side-sell)' : f.value.name === 'Sample Farmer 2' ? 'Priority Low (side-sold last season)' : 'Not yet eligible — complete delivery and payment to earn priority.'}</p><p className="mt-1 text-[13px] text-[#5A6E63]">Deliver → Priority for next program. Side-sell twice → lose priority.</p>
                      <p className="mt-3 font-extrabold">Harvest History</p>{harvests.filter(h => h.value.farmer === f.value.name).length === 0 ? <p className="mt-1 text-[14px] text-[#5A6E63]">No harvest recorded yet.</p> : harvests.filter(h => h.value.farmer === f.value.name).map(h => <p key={h.id} className="mt-1 text-[14px]">{h.value.crop} • {h.value.bags} bags • {fmt(h.value.bags * h.value.price)} • {h.value.stage}</p>)}
                      <p className="mt-3 font-extrabold">Complaints for this farmer</p>{farmerComplaints.length === 0 ? <p className="mt-1 text-[14px] text-[#5A6E63]">No complaints for this farmer.</p> : farmerComplaints.map(c => <p key={c.id} className="mt-1 text-[14px]">#{c.value.ticket} {c.value.description} • {c.value.category} • {c.value.status}</p>)}
                      <div className="mt-3 rounded-2xl bg-white p-3 card-shadow"><p className="font-extrabold">Farmer Journey — Mini Timeline</p><p className="mt-1 rounded-2xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-extrabold">Next Step: Come to hall Friday</p><div className="mt-2 space-y-1">{journeySteps.map((s, i) => <p key={s.title} className="text-[13px]"><strong>{i + 1}.</strong> {s.title} — {s.status}</p>)}</div><div className="mt-2 flex flex-wrap gap-2"><button onClick={() => { setJourneyFarmer(f.value.name); setAppTab('journey'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">View Farmer Journey</button><button onClick={() => { setRecordFarmer(f.value.name); setRecordSaved(false); setAppTab('record'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Record Visit</button></div></div>
                      <button onClick={() => { setComplaintFarmer(f.value.name); setAppTab('complaints'); }} className="mt-3 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">New Complaint for {f.value.name}</button>
                    </div>}
                  </article>
                  );
                })}
                {filteredFarmers.length === 0 && <p className="rounded-2xl bg-white p-4 font-bold">{agentOnly ? `No farmers yet in ${agentCommunity}. Add your first farmer.` : 'No farmers match this search.'}</p>}
              </div>
            </div>
          )}

          {appTab === 'verify' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Verify Pending - Farmers Added But Not Yet Verified</h1><p className="mt-1 text-[15px] text-[#5A6E63]">Verification is part of onboarding. Complete verification in the same wizard used to add a farmer.</p>{farmers.filter(f => f.value.status !== 'Verified').length === 0 ? <div className="mt-4 rounded-[1.4rem] bg-white p-5 text-center card-shadow"><p className="text-[42px]">🎉</p><p className="mt-2 text-[18px] font-extrabold">No pending farmers ✓ All verified</p><p className="mt-1 text-[14px] text-[#5A6E63]">Everyone is verified and ready for support.</p><button onClick={() => { setWizard(wizardDefaults); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); setAppTab('add'); window.scrollTo({ top: 0 }); }} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white"><Plus size={17} /> Add New Farmer</button></div> : <div className="mt-4 space-y-3">{farmers.filter(f => f.value.status !== 'Verified').map(f => { const fl = farmlandFor(f.value.name); return <article key={f.id} className="rounded-2xl bg-white p-4 card-shadow"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-extrabold [overflow-wrap:anywhere]">{f.value.name}</p><p className="text-[13px] text-[#5A6E63]">{f.value.crop} • {f.value.community} • {f.value.program}</p><p className="mt-1"><span className={`inline-block rounded-full px-2 py-1 text-[12px] font-bold ${f.value.status === 'Draft' ? 'bg-red-600 text-white' : 'bg-[#FFF3C4] text-[#0E2E1F]'}`}>{f.value.status === 'Draft' ? 'Draft / Unverified — Needs Verification' : `${f.value.status} — Needs Verification`}</span>{fl && <span className="ml-1 inline-block rounded-full bg-[#F2C94C] px-2 py-1 text-[12px] font-bold">Farmland Verified ✓ {fl.areaHa} ha</span>}</p><p className="mt-1 text-[13px] text-[#5A6E63]">Onboarding: Step {(f.value.onboardingStep ?? 0) + 1} of 3 to complete</p></div></div><button onClick={() => openWizardForFarmer(f)} className="mt-3 w-full rounded-full bg-[#1A7A4A] px-5 py-3.5 text-[14px] font-extrabold text-white">Complete Verification</button></article>; })}</div>}
              <p className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Verification now happens inside Add Farmer. Open a pending farmer above to continue at the step they missed.</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><button onClick={() => setLightboxImg({ src: farmRowsImg, caption: 'AI Farm Photo • GPS 5.123, 7.456 • 9 Dec 10:14am' })} className="overflow-hidden rounded-2xl bg-white text-left card-shadow"><img src={farmRowsImg} alt="Farm photo — cassava farm rows" className="h-44 w-full object-cover" /><span className="block p-3 text-[14px] font-extrabold">Farm Photo • AI: Cassava ✓ • 1.5 ha • Health Good • Confidence 94% • Tap to view full →</span></button><button onClick={() => setLightboxImg({ src: aerialImg, caption: 'Satellite Map • Farm Boundary Walked • 1.5 ha' })} className="overflow-hidden rounded-2xl bg-white text-left card-shadow"><img src={aerialImg} alt="Aerial farmland map — satellite view" className="h-44 w-full object-cover" /><span className="block p-3 text-[14px] font-extrabold">Satellite Map • Farm Boundary Walked • 1.5 ha • Tap to view full →</span></button></div><SatelliteSection farmerName={verifyFarmer} />
              {false && <div>
              <p className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Step 1 — Farmer Verification. Confirmed = replied YES. Verified = agent saw ID + farm + photo. Government only pays for Verified.</p>
              <p className="mt-3 text-[15px] text-[#5A6E63]">No ghost farmers. ID + Farm Photo + GPS.</p>
              <div className="mt-4 space-y-3">
                {farmers.map(f => {
                  const v = verifications.find(x => x.value.farmer === f.value.name);
                  return <article key={f.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 card-shadow"><div className="min-w-0"><p className="font-extrabold [overflow-wrap:anywhere]">{f.value.name}</p><p className="text-[13px] text-[#5A6E63]">{f.value.crop} • {f.value.community} • {f.value.program}</p>{v && <p className="mt-1 text-[13px] font-bold text-[#1A7A4A]">ID {v.value.idType} • {v.value.farmSize} ha • GPS {v.value.gps}</p>}</div><span className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-extrabold ${f.value.status === 'Verified' ? 'bg-[#1A7A4A] text-white' : f.value.status === 'Confirmed' ? 'bg-[#FFF3C4] text-[#0E2E1F]' : 'bg-[#E8F2EB] text-[#5A6E63]'}`}>{f.value.status === 'Verified' ? '✓ Verified' : f.value.status === 'Confirmed' ? 'Confirmed — NOT Verified' : 'Not Verified'}</span></article>;
                })}
              </div>
              <div className="mt-4 rounded-2xl bg-white p-4 card-shadow"><p className="font-bold text-[#5A6E63]">Examples: Adaeze — Verified • Sample Farmer 2 — Confirmed but NOT Verified (needs verification) • Sample Farmer 3 — Not Verified</p></div>
              <form onSubmit={submitVerify} className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow">
                <h2 className="text-[19px] font-extrabold">Verify a Farmer</h2>
                <label className="mt-3 block text-[13px] font-bold">Select Farmer</label><select value={verifyFarmer} onChange={e => { setVerifyFarmer(e.target.value); const ff = farmers.find(x => x.value.name === e.target.value); if (ff) setVerifyCrop(ff.value.crop); }} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3">{farmers.map(f => <option key={f.id}>{f.value.name}</option>)}</select>
                <div className="grid gap-3 sm:grid-cols-2"><div><label className="mt-3 block text-[13px] font-bold">ID Type</label><select value={verifyIdType} onChange={e => setVerifyIdType(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>NIN</option><option>Voter&apos;s Card</option><option>Cooperative ID</option></select></div><div><label className="mt-3 block text-[13px] font-bold">ID Number</label><input value={verifyIdNumber} onChange={e => setVerifyIdNumber(e.target.value)} placeholder="Enter ID number" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></div></div>
                <div className="grid gap-3 sm:grid-cols-2"><div><label className="mt-3 block text-[13px] font-bold">Farm Size (hectares)</label><input type="number" min={0.1} step={0.1} value={verifyFarmSize} onChange={e => setVerifyFarmSize(Number(e.target.value) || 0)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></div><div><label className="mt-3 block text-[13px] font-bold">Crop</label><select value={verifyCrop} onChange={e => setVerifyCrop(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Cassava</option><option>Yam</option><option>Maize</option><option>Vegetables</option></select></div></div>
                <button type="button" onClick={() => setVerifyPhoto(!verifyPhoto)} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-4 font-extrabold ${verifyPhoto ? 'border-[#1A7A4A] bg-[#E8F2EB] text-[#1A7A4A]' : 'border-[#DCE9DF] bg-[#F7FAF8]'}`}><Camera size={19} /> {verifyPhoto ? '✓ Farm Photo saved — GPS 5.123, 7.456 saved' : 'Take Farm Photo - GPS 5.123, 7.456 saved'}</button>
                {verifyPhoto && <p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">Farm photo saved. GPS 5.123, 7.456 saved.</p>}
                <label className="mt-3 block text-[13px] font-bold">Second Confirmer Name</label><input value={verifyConfirmer} onChange={e => setVerifyConfirmer(e.target.value)} placeholder="Enter second confirmer name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                <button disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#1A7A4A] py-4 text-[16px] font-extrabold text-white disabled:opacity-60"><BadgeCheck size={19} /> {busy ? 'Saving…' : 'Mark Farmer Verified'}</button>
              </form>
              <button onClick={() => setVerifyStep(2)} className="mt-3 w-full rounded-full bg-[#F2C94C] py-4 text-[16px] font-extrabold text-[#0E2E1F]">Continue to Step 2 — Walk Boundary →</button>
              </div>}
              {false && <div>
                <h2 className="mt-4 text-[22px] font-extrabold">Verify Farmland - Walk the Boundary</h2>
                  <GisCheckSection key={`verify-${verifyFarmer}`} farmerName={verifyFarmer} farmlandId={farmlands.find(f => f.value.farmer === verifyFarmer)?.id || ''} defaultLat={coordsForFarmer(verifyFarmer)?.latitude !== undefined ? String(coordsForFarmer(verifyFarmer)!.latitude) : ''} defaultLon={coordsForFarmer(verifyFarmer)?.longitude !== undefined ? String(coordsForFarmer(verifyFarmer)!.longitude) : ''} defaultLga={farmers.find(f => f.value.name === verifyFarmer)?.value.lga || 'Ikwuano'} defaultVillage={farmers.find(f => f.value.name === verifyFarmer)?.value.village || farmers.find(f => f.value.name === verifyFarmer)?.value.community || ''} bridgeUrl={gisBridgeUrl} onBridgeUrlChange={setGisBridgeUrl} />
                <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Walk around the edge of the farm with the phone. Tap to drop GPS pins. Tap Finish to draw the map and calculate area.</p>
                <p className="mt-2 text-[14px] text-[#5A6E63]">Farmer: <strong>{verifyFarmer}</strong> • Tap 4–6 points on the map. Works offline — this is a simple grid map, not an external map.</p>
                <label className="mt-3 block text-[13px] font-bold">Claimed Size (from farmer, hectares)<input type="number" min={0.1} step={0.1} value={claimedHa} onChange={e => setClaimedHa(Number(e.target.value) || 0)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                <div className="mt-3 rounded-[1.4rem] bg-white p-4 card-shadow">
                  <p className="font-extrabold">Boundary Map — tap to drop a pin</p>
                  <svg viewBox="0 0 400 300" onClick={handleMapTap} className="mt-3 w-full cursor-crosshair rounded-xl border-2 border-[#0E2E1F] bg-[#E8F2EB]" role="button" aria-label="Boundary map. Tap to drop a GPS pin.">
                    {[0, 50, 100, 150, 200, 250, 300, 350, 400].map(x => <line key={`v${x}`} x1={x} y1={0} x2={x} y2={300} stroke="#C9D8CE" strokeWidth="1" />)}
                    {[0, 50, 100, 150, 200, 250, 300].map(y => <line key={`h${y}`} x1={0} y1={y} x2={400} y2={y} stroke="#C9D8CE" strokeWidth="1" />)}
                    {walkFinished && boundaryPoints.length >= 3 && <polygon points={boundaryPoints.map(p => `${p.x},${p.y}`).join(' ')} fill="#1A7A4A" fillOpacity="0.35" stroke="#0E2E1F" strokeWidth="2.5" />}
                    {!walkFinished && boundaryPoints.length >= 2 && <polyline points={boundaryPoints.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#1A7A4A" strokeWidth="2" strokeDasharray="6 4" />}
                    {boundaryPoints.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="9" fill="#F2C94C" stroke="#0E2E1F" strokeWidth="2" /><text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="800">{i + 1}</text></g>)}
                    {boundaryPoints.length === 0 && <text x="200" y="150" textAnchor="middle" fontSize="14" fontWeight="700" fill="#5A6E63">Tap here to drop pin 1</text>}
                  </svg>
                  <div className="mt-3 flex flex-wrap gap-2">{boundaryPoints.map((p, i) => <span key={i} className="rounded-full bg-[#E8F2EB] px-3 py-1.5 text-[12px] font-bold">Pin {i + 1}: {p.lat.toFixed(4)}, {p.lng.toFixed(4)}</span>)}</div>
                  <p className="mt-3 text-[15px] font-extrabold">Boundary: {boundaryPoints.length} points, Perimeter {walkFinished ? `${Math.round(measuredPerimeter)}m` : '—'}, Area {walkFinished ? `${measuredHa.toFixed(1)} ha` : '—'}</p>
                  {walkFinished && <p className="mt-1 text-[14px]">Claimed Size: <strong>{claimedHa.toFixed(1)} ha</strong> vs Measured Size: <strong>{measuredHa.toFixed(1)} ha</strong></p>}
                  {walkFinished && mismatchPct > 20 && <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">⚠ Mismatch: Farmer claimed {claimedHa.toFixed(1)} ha, measured {measuredHa.toFixed(1)} ha. Ask why.</p>}
                  {overlapResult && !overlapResult.overlap && <p className="mt-2 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">✓ No Overlap - Farmland Verified</p>}
                  {overlapResult?.overlap && <div className="mt-2 rounded-2xl bg-red-100 px-4 py-3"><p className="text-[14px] font-extrabold text-red-800">⚠ OVERLAP DETECTED: This polygon overlaps with {overlapResult.overlapWith} by {overlapResult.overlapPct}%. Cannot verify - investigate.</p><button onClick={() => setShowOverlapMap(!showOverlapMap)} className="mt-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold">View Overlap on Map</button></div>}
                  {showOverlapMap && overlapResult?.overlap && <svg viewBox="0 0 400 300" className="mt-3 w-full rounded-xl border border-red-300 bg-[#FFF3C4]"><polygon points={chidiPoints.map(p => `${p.x},${p.y}`).join(' ')} fill="#F97316" fillOpacity="0.45" stroke="#C2410C" strokeWidth="2" /><polygon points={boundaryPoints.map(p => `${p.x},${p.y}`).join(' ')} fill="#EF4444" fillOpacity="0.45" stroke="#991B1B" strokeWidth="2" /><text x="330" y="25" fontSize="11" fontWeight="800" fill="#C2410C">Chidi&apos;s farm</text><text x="300" y="190" fontSize="11" fontWeight="800" fill="#991B1B">This polygon</text></svg>}
                  <div className="mt-3 flex flex-wrap gap-2"><button onClick={finishWalk} className="flex-1 rounded-full bg-[#1A7A4A] px-4 py-3.5 text-[14px] font-extrabold text-white">Finish Walk + Draw Map</button><button onClick={simulateWalk} className="flex-1 rounded-full bg-[#F2C94C] px-4 py-3.5 text-[14px] font-extrabold text-[#0E2E1F]">Simulate Walk</button><button onClick={testOverlap} className="flex-1 rounded-full bg-red-600 px-4 py-3.5 text-[14px] font-extrabold text-white">Test Overlap</button><button onClick={resetWalk} className="rounded-full border-2 border-[#0E2E1F] px-4 py-3.5 text-[14px] font-extrabold">Clear Pins</button></div>
                </div>
                <div className="mt-3 rounded-[1.4rem] bg-white p-4 card-shadow"><p className="font-extrabold">Community Map</p><p className="mt-1 text-[13px] text-[#5A6E63]">Verified farmlands in this community — different colours.</p><svg viewBox="0 0 400 300" className="mt-2 w-full rounded-xl border border-[#DCE9DF] bg-[#E8F2EB]"><polygon points={adaezePoints.map(p => `${p.x},${p.y}`).join(' ')} fill="#1A7A4A" fillOpacity="0.4" stroke="#0E2E1F" strokeWidth="2" /><polygon points={chidiPoints.map(p => `${p.x},${p.y}`).join(' ')} fill="#2563EB" fillOpacity="0.4" stroke="#1E3A8A" strokeWidth="2" /><text x="90" y="140" fontSize="12" fontWeight="800" fill="#0E2E1F">Adaeze • 1.5 ha</text><text x="295" y="90" fontSize="12" fontWeight="800" fill="#1E3A8A">Chidi • 0.9 ha</text></svg><div className="mt-2 flex flex-wrap gap-2"><span className="rounded-full bg-[#E8F2EB] px-3 py-1.5 text-[12px] font-bold">🟩 Adaeze — 1.5 ha</span><span className="rounded-full bg-blue-100 px-3 py-1.5 text-[12px] font-bold">🟦 Chidi — 0.9 ha</span></div></div>
                <div className="mt-3 flex gap-2"><button onClick={() => setVerifyStep(1)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold">← Step 1</button><button onClick={() => { if (!walkFinished) { setNotice('Finish the walk or tap Simulate Walk first.'); return; } setVerifyStep(3); }} className="flex-1 rounded-full bg-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold text-white">Continue to Step 3 — Tenure →</button></div>
              </div>}
              {false && <div>
                <h2 className="mt-4 text-[22px] font-extrabold">Step 3 — Land Tenure</h2>
                <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Two brothers can claim same family land. Always record who owns it.</p>
                <div className="mt-3 rounded-[1.4rem] bg-white p-5 card-shadow">
                  <p className="font-extrabold">Land Type</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{['Family Land', 'Rented', 'Cooperative', 'Borrowed'].map(t => <label key={t} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${landType === t ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><input type="radio" name="landType" checked={landType === t} onChange={() => setLandType(t)} /> {t}</label>)}</div>
                  <label className="mt-4 block text-[13px] font-bold">Landlord / Family Head Name<input value={landlord} onChange={e => setLandlord(e.target.value)} placeholder="Enter landlord or family head name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                  <p className="mt-4 font-extrabold">Tenure Duration</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{['One Season', '1 Year', '2+ Years', 'Family Permanent'].map(t => <label key={t} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${tenure === t ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><input type="radio" name="tenure" checked={tenure === t} onChange={() => setTenure(t)} /> {t}</label>)}</div>
                  <button type="button" onClick={() => setAgreementPhoto(!agreementPhoto)} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-4 font-extrabold ${agreementPhoto ? 'border-[#1A7A4A] bg-[#E8F2EB] text-[#1A7A4A]' : 'border-[#DCE9DF] bg-[#F7FAF8]'}`}><Camera size={19} /> {agreementPhoto ? 'Photo saved ✓' : 'Take Photo of Agreement / Land Paper'}</button>
                  {agreementPhoto && <p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">Photo saved — agreement / land paper recorded.</p>}
                  <p className="mt-3 rounded-2xl bg-[#F7FAF8] p-3 text-[13px] font-bold text-[#5A6E63]">Sample: Adaeze - Family Land, Family Head: Chief Obi, Permanent</p>
                </div>
                <div className="mt-3 flex gap-2"><button onClick={() => setVerifyStep(2)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold">← Step 2</button><button onClick={() => setVerifyStep(4)} className="flex-1 rounded-full bg-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold text-white">Continue to Step 4 — Crop Check →</button></div>
              </div>}
              {false && <div>
                <h2 className="mt-4 text-[22px] font-extrabold">Step 4 — Crop Check</h2>
                <div className="mt-3 rounded-[1.4rem] bg-white p-5 card-shadow">
                  <label className="block text-[13px] font-bold">Crop</label><select value={cropCheck} onChange={e => setCropCheck(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Cassava</option><option>Yam</option><option>Maize</option><option>Vegetables</option></select>
                  <label className="mt-3 block text-[13px] font-bold">Planting Date<input type="date" value={plantingDate} onChange={e => setPlantingDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                  <button type="button" onClick={() => setCropPhoto(!cropPhoto)} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-4 font-extrabold ${cropPhoto ? 'border-[#1A7A4A] bg-[#E8F2EB] text-[#1A7A4A]' : 'border-[#DCE9DF] bg-[#F7FAF8]'}`}><Camera size={19} /> {cropPhoto ? 'Crop photo saved - Cassava growing, healthy' : 'Take Photo of Crop'}</button>
                  {cropPhoto && <p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">Crop photo saved - Cassava growing, healthy</p>}
                  <div className="mt-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">Expected Yield auto-estimate</p><p className="mt-1 text-[14px]">{(walkFinished ? measuredHa : 1.5).toFixed(1)} ha {cropCheck} = ~{Math.round((walkFinished ? measuredHa : 1.5) * (cropCheck === 'Cassava' ? 10 : cropCheck === 'Yam' ? 8 : cropCheck === 'Maize' ? 4 : 6))} tons expected. If farmer delivers only 2 tons, check side-selling or crop failure.</p></div>
                  {overlapResult && !overlapResult.overlap && <p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">✓ No Overlap - Farmland Verified</p>}
                  {overlapResult?.overlap && <p className="mt-3 rounded-2xl bg-red-100 px-4 py-3 text-[14px] font-extrabold text-red-800">⚠ OVERLAP DETECTED — cannot complete until investigated.</p>}
                </div>
                <div className="mt-3 flex gap-2"><button onClick={() => setVerifyStep(3)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold">← Step 3</button><button onClick={completeFarmlandVerification} disabled={busy} className="flex-1 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Complete Farmland Verification'}</button></div>
              </div>}
            </div>
          )}

          {appTab === 'delivery' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Delivery</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">Inputs counted at hub, farmer signs.</p>
              <section className="mt-4 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><h2 className="text-[19px] font-extrabold">Input Delivery — Fertilizer Subsidy</h2><p className="mt-1 text-[14px] text-[#DCE9DF]">Hub: Isiala Oboro Hall</p><div className="mt-4 grid grid-cols-3 gap-3 text-center"><div className="rounded-2xl bg-[#173F2A] p-3"><p className="text-[22px] font-extrabold">200</p><p className="text-[11px] font-bold text-[#B9CFC2]">Expected bags</p></div><div className="rounded-2xl bg-[#173F2A] p-3"><p className="text-[22px] font-extrabold">200</p><p className="text-[11px] font-bold text-[#B9CFC2]">Received</p></div><div className="rounded-2xl bg-[#F2C94C] p-3 text-[#0E2E1F]"><p className="text-[22px] font-extrabold">0</p><p className="text-[11px] font-bold">Missing</p></div></div><p className="mt-3 text-[14px] font-bold">Counted by Agent • 18 collected • 6 pending in network</p></section>
              <div className="mt-4 space-y-3">
                {deliveries.map(d => (
                  <article key={d.id} className="rounded-2xl bg-white p-4 card-shadow">
                    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-extrabold [overflow-wrap:anywhere]">{d.value.farmer}</p><p className="text-[13px] text-[#5A6E63]">{d.value.crop} • {d.value.program} • Hub {d.value.hub}</p><p className="mt-1 text-[14px] font-bold">Bags Expected: {d.value.expected} • Bags Collected: {d.value.collected}{d.value.date ? ` • ${d.value.date}` : ''}</p></div><span className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-extrabold ${d.value.status === 'Collected' ? 'bg-[#1A7A4A] text-white' : d.value.status === 'Missing' ? 'bg-[#F2C94C] text-[#0E2E1F]' : 'bg-[#FFF3C4] text-[#0E2E1F]'}`}>{d.value.status}</span></div>
                    {confirmCollectId === d.id && <div className="mt-3 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-bold">Farmer signed / thumbprint / photo captured</p><p className="mt-1 text-[14px] text-[#5A6E63]">Confirm collection for {d.value.farmer} — {d.value.expected} bags.</p><div className="mt-3 flex gap-2"><button onClick={() => confirmCollect(d)} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Confirm Collection</button><button onClick={() => setConfirmCollectId(null)} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold">Cancel</button></div></div>}
                    {farmers.find(ff => ff.value.name === d.value.farmer)?.value.status === 'Draft' && <div className="mt-3 rounded-2xl bg-red-100 px-4 py-3"><p className="text-[14px] font-extrabold text-red-800">Cannot deliver - Farmer not verified yet. Complete verification first.</p><button onClick={() => { const ff = farmers.find(x => x.value.name === d.value.farmer); if (ff) openWizardForFarmer(ff); }} className="mt-2 rounded-full bg-red-600 px-4 py-2.5 text-[13px] font-extrabold text-white">Complete Verification</button></div>}
                    {farmers.find(ff => ff.value.name === d.value.farmer)?.value.status !== 'Draft' && !hasAgreement(d.value.farmer) && <div className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3"><p className="text-[14px] font-extrabold text-[#0E2E1F]">Cannot deliver — Agreement not signed yet. Complete Step 4 Agreement first.</p><button onClick={() => { const ff = farmers.find(x => x.value.name === d.value.farmer); if (ff) openWizardForFarmer(ff); }} className="mt-2 rounded-full bg-[#0E2E1F] px-4 py-2.5 text-[13px] font-extrabold text-white">Complete Agreement</button></div>}
                    {confirmCollectId !== d.id && farmers.find(ff => ff.value.name === d.value.farmer)?.value.status !== 'Draft' && hasAgreement(d.value.farmer) && <div className="mt-3 flex flex-wrap gap-2">{d.value.status !== 'Collected' && <button onClick={() => setConfirmCollectId(d.id)} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Collect</button>}<button onClick={() => reportMissing(d)} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow"><AlertTriangle size={15} /> Report Missing / Damaged</button></div>}
                  </article>
                ))}
              </div>
            </div>
          )}

          {appTab === 'payments' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Payments / Receipts</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">Every naira logged. If not logged, it did not happen.</p>
              <div className="mt-4 flex flex-wrap gap-2">{['All', 'Pending', 'Paid'].map(s => <button key={s} onClick={() => setPayFilter(s)} className={`rounded-full px-4 py-2.5 text-[14px] font-extrabold ${payFilter === s ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{s}</button>)}</div>
              {receipt && <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><div className="flex items-center justify-between"><h2 className="text-[19px] font-extrabold">Receipt</h2><span className="rounded-full bg-[#1A7A4A] px-3 py-1 text-[12px] font-extrabold text-white">PAID • {receipt.datePaid}</span></div><p className="mt-3 text-[15px]">Farmer: <strong>{receipt.farmer}</strong></p><p className="text-[15px]">Crop: {receipt.crop} • Weight: {receipt.weight}kg • Price: {fmt(receipt.pricePerKg)} / kg</p><p className="mt-2 text-[18px] font-extrabold">Total: {fmt(receipt.total)}</p><p className="mt-1 text-[15px]">Farmer Gets (95%): <strong>{fmt(receipt.farmerShare)}</strong></p><p className="text-[15px]">FAaaS Gets (5%): <strong>{fmt(receipt.faaasShare)}</strong></p><p className="text-[15px]">Agent Gets: <strong>{fmt(receipt.agentShare)}</strong></p><p className="mt-3 rounded-2xl bg-[#E8F2EB] p-3 text-[13px] font-bold">If not logged, it did not happen.</p><button onClick={() => setReceipt(null)} className="mt-3 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Close Receipt</button></section>}
              {farmers.find(f => f.value.name === payFarmer)?.value.status === 'Draft' && <div className="mt-4 rounded-2xl bg-red-100 px-4 py-3"><p className="text-[14px] font-extrabold text-red-800">Cannot deliver - Farmer not verified yet. Complete verification first.</p><button onClick={() => { const ff = farmers.find(x => x.value.name === payFarmer); if (ff) openWizardForFarmer(ff); }} className="mt-2 rounded-full bg-red-600 px-4 py-2.5 text-[13px] font-extrabold text-white">Complete Verification</button></div>}
              {farmers.find(f => f.value.name === payFarmer)?.value.status !== 'Draft' && !hasAgreement(payFarmer) && <div className="mt-4 rounded-2xl bg-[#FFF3C4] px-4 py-3"><p className="text-[14px] font-extrabold">Cannot pay — Agreement not signed yet. Complete Step 4 Agreement first.</p><button onClick={() => { const ff = farmers.find(x => x.value.name === payFarmer); if (ff) openWizardForFarmer(ff); }} className="mt-2 rounded-full bg-[#0E2E1F] px-4 py-2.5 text-[13px] font-extrabold text-white">Complete Agreement</button></div>}
              <form onSubmit={submitPayment} className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow">
                <h2 className="text-[19px] font-extrabold">Record Payment</h2>
                <label className="mt-3 block text-[13px] font-bold">Select Farmer</label><select value={payFarmer} onChange={e => setPayFarmer(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3">{farmers.map(f => <option key={f.id}>{f.value.name}</option>)}</select>
                <div className="grid gap-3 sm:grid-cols-2"><label className="mt-3 block text-[13px] font-bold">Weight (kg)<input type="number" min={1} value={payWeight} onChange={e => setPayWeight(Number(e.target.value) || 0)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Price per kg (₦)<input type="number" min={0} value={payPriceKg} onChange={e => setPayPriceKg(Number(e.target.value) || 0)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label></div>
                <div className="mt-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="text-[14px] font-bold">Live calculation • {payWeight}kg × {fmt(payPriceKg)} = {fmt(payTotal)}</p><p className="mt-1 text-[15px]">Farmer 95%: <strong>{fmt(payTotal * 0.95)}</strong> • FAaaS 5%: <strong>{fmt(payTotal * 0.05)}</strong> • Agent: <strong>{fmt(0)}</strong></p></div>
                <button disabled={busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#1A7A4A] py-4 text-[16px] font-extrabold text-white disabled:opacity-60"><Receipt size={19} /> {busy ? 'Saving…' : 'Mark Paid + Send Receipt SMS'}</button>
              </form>
              <div className="mt-4 space-y-3">
                {agentOnly && joinedAgent && <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Showing: {joinedAgent.community} only</span><span className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Payments: 0</span></div>}
                {filteredPayments.map(p => <article key={p.id} className="rounded-2xl bg-white p-4 card-shadow"><div className="flex justify-between gap-3"><div className="min-w-0"><p className="font-extrabold [overflow-wrap:anywhere]">{p.value.farmer}</p><p className="text-[13px] text-[#5A6E63]">{p.value.crop} • {p.value.weight}kg × {fmt(p.value.pricePerKg)} = {fmt(p.value.total)}</p><p className="mt-1 text-[14px]">Farmer {fmt(p.value.farmerShare)} • FAaaS {fmt(p.value.faaasShare)} • Agent {fmt(p.value.agentShare)}</p><p className="mt-1 text-[13px] text-[#5A6E63]">{p.value.status}{p.value.datePaid ? ` • Date Paid ${p.value.datePaid}` : ' • Not yet paid'}</p></div><span className={`h-fit shrink-0 rounded-full px-3 py-1.5 text-[12px] font-extrabold ${p.value.status === 'Paid' ? 'bg-[#1A7A4A] text-white' : 'bg-[#FFF3C4] text-[#0E2E1F]'}`}>{p.value.status}</span></div><button onClick={() => setReceipt(p.value)} className="mt-3 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">View Receipt</button></article>)}
                {filteredPayments.length === 0 && <p className="rounded-2xl bg-white p-4 font-bold">{agentOnly ? 'No payments yet.' : 'No payments in this filter.'}</p>}
              </div>
              <section className="mt-5 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white"><h2 className="font-extrabold">Next Season</h2><p className="mt-1 text-[14px] text-[#DCE9DF]">Deliver → Priority for next program. Side-sell twice → lose priority.</p>{firstPaid && <button onClick={() => sendNextSeason(firstPaid.farmer, firstPaid.farmerShare)} className="mt-3 rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Send Thank-you + Next Offer to {firstPaid.farmer}</button>}</section>
            </div>
          )}

          {appTab === 'programs' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Programs</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">Programs don&apos;t arrive clean. We turn messy PDFs into farmer steps.</p>
              {publishResult && !publishResult.error && <p role="status" className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">Program Published! {draftFarmerSteps.length} Farmer Steps + {draftAgentTasks.length} Agent Tasks created. Bulk SMS ready to send.</p>}
              {publishResult?.error && <p role="status" className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Saved {publishResult.saved} of {publishResult.saved + publishResult.remaining} agent tasks. Remaining: {publishResult.remaining}. {publishResult.error}</p>}
              {intakeOpen ? (
                <div>
                  <div className="mt-4 rounded-2xl bg-white p-4 card-shadow"><div className="flex justify-between text-[13px] font-extrabold"><span>Step {intakeStep} of 3</span><span>{intakeStep === 1 ? 'Intake' : intakeStep === 2 ? 'Convert with AI CRM' : 'Build Steps'}</span></div><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${intakeStep === 1 ? 33 : intakeStep === 2 ? 66 : 100}%` }} /></div></div>
                  {intakeStep === 1 && <div className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Where did this program come from?</h2>
                    <label className="mt-3 block text-[13px] font-bold">Partner</label><select value={intakePartner} onChange={e => setIntakePartner(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Federal Ministry of Agriculture</option><option>NGO</option><option>Association</option></select>
                    <label className="mt-3 block text-[13px] font-bold">Program Name</label><input value={intakeName} onChange={e => setIntakeName(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                    <div className="grid gap-3 sm:grid-cols-2"><div><label className="mt-3 block text-[13px] font-bold">Received Date</label><input type="date" value={intakeDate} onChange={e => setIntakeDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></div><div><label className="mt-3 block text-[13px] font-bold">Source Type</label><select value={intakeSource} onChange={e => setIntakeSource(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>PDF</option><option>WhatsApp</option><option>Email</option><option>Call</option><option>Paper</option></select></div></div>
                    <label className="mt-3 block text-[13px] font-bold">Raw Text — paste the messy program text</label><textarea value={intakeRaw} onChange={e => setIntakeRaw(e.target.value)} rows={6} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                    <button type="button" onClick={() => { setIntakePdf(true); setNotice('PDF attached: subsidy_2026.pdf'); }} className="mt-3 w-full rounded-full border-2 border-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold">Upload PDF</button>
                    {intakePdf && <p className="mt-2 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-bold">PDF attached: subsidy_2026.pdf</p>}
                    <div className="mt-4 flex gap-2"><button type="button" onClick={() => setIntakeOpen(false)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold">Cancel</button><button type="button" onClick={() => setIntakeStep(2)} className="flex-1 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Next → Convert with AI CRM</button></div>
                  </div>}
                  {intakeStep === 2 && <div className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">AI CRM Extracts What Matters</h2>
                    {!converted && !converting && <button onClick={runConvert} className="mt-4 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Convert with AI CRM</button>}
                    {converting && <div className="mt-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold text-[#1A7A4A]">AI is reading... Extracting...</p><div className="mt-2 h-3 overflow-hidden rounded-full bg-white"><div className="h-full w-2/3 animate-pulse bg-[#1A7A4A]" /></div></div>}
                    {converted && <div><div className="mt-4 grid gap-3 md:grid-cols-2"><div className="rounded-2xl bg-[#FFF3C4] p-4"><p className="font-extrabold">Raw PDF says (messy)</p><p className="mt-2 text-[14px] leading-relaxed [overflow-wrap:anywhere]">{intakeRaw}</p></div><div className="rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">FAaaS Extracted (clean)</p><p className="mt-2 text-[14px]">Who: {exWho}</p><p className="mt-1 text-[14px]">Benefit: {exBenefit}</p><p className="mt-1 text-[14px]">Deadline: {exDeadline}</p><p className="mt-1 text-[14px]">Where: {exWhere}</p></div></div>
                    <label className="mt-4 block text-[13px] font-bold">Who Qualifies</label><input value={exWho} onChange={e => setExWho(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                    <label className="mt-3 block text-[13px] font-bold">Benefit</label><input value={exBenefit} onChange={e => setExBenefit(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                    <div className="grid gap-3 sm:grid-cols-2"><div><label className="mt-3 block text-[13px] font-bold">Deadline</label><input value={exDeadline} onChange={e => setExDeadline(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></div><div><label className="mt-3 block text-[13px] font-bold">Where</label><input value={exWhere} onChange={e => setExWhere(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></div></div>
                    <label className="mt-3 block text-[13px] font-bold">Documents Needed</label><input value={exDocs} onChange={e => setExDocs(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                    <button type="button" onClick={() => setExVerified(!exVerified)} aria-pressed={exVerified} className={`mt-4 flex w-full items-center justify-between rounded-2xl border-2 px-4 py-4 text-left font-extrabold ${exVerified ? 'border-[#1A7A4A] bg-[#E8F2EB] text-[#1A7A4A]' : 'border-[#DCE9DF]'}`}><span>Partner Verified</span><span>{exVerified ? '✓ Verified - Partner confirmed, stock confirmed' : 'Not verified yet'}</span></button>
                    <div className="mt-4 flex gap-2"><button onClick={() => setIntakeStep(1)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold">← Back</button><button onClick={() => setIntakeStep(3)} className="flex-1 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Next → Build Steps</button></div></div>}
                  </div>}
                  {intakeStep === 3 && <div className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Turn Program into Practical Steps</h2>
                    <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-[13px] font-bold">Language:</span>{['English', 'Igbo', 'Pidgin'].map(l => <button key={l} onClick={() => setIntakeLang(l)} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${intakeLang === l ? 'bg-[#0E2E1F] text-white' : 'bg-[#E8F2EB]'}`}>{l}</button>)}</div>
                    {intakeLang === 'Igbo' && <p className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Igbo preview — Step 1: &quot;Zaa YES ma ichoro ya&quot;</p>}
                    {intakeLang === 'Pidgin' && <p className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Pidgin preview — Step 1: &quot;Reply YES if you want am&quot;</p>}
                    <h3 className="mt-4 font-extrabold">Farmer Steps ({draftFarmerSteps.length})</h3>
                    <div className="mt-2 space-y-2">{draftFarmerSteps.map((s, i) => <div key={i} className="rounded-2xl bg-[#F7FAF8] p-3"><div className="flex items-start justify-between gap-2"><p className="text-[14px] font-bold [overflow-wrap:anywhere]"><span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-[#1A7A4A] text-[12px] text-white">{i + 1}</span>{s}</p><div className="flex shrink-0 gap-1"><button onClick={() => { setEditingStep({ kind: 'farmer', index: i }); setEditingText(s); }} className="rounded-full bg-white px-3 py-2 text-[12px] font-extrabold card-shadow">Edit</button><button onClick={() => setDraftFarmerSteps(prev => prev.filter((_, j) => j !== i))} className="rounded-full bg-white px-3 py-2 text-[12px] font-extrabold text-red-700 card-shadow">Delete</button></div></div>{editingStep?.kind === 'farmer' && editingStep.index === i && <div className="mt-2 flex gap-2"><input value={editingText} onChange={e => setEditingText(e.target.value)} className="flex-1 rounded-xl border border-[#DCE9DF] px-3 py-2" aria-label="Edit farmer step" /><button onClick={() => { setDraftFarmerSteps(prev => prev.map((x, j) => j === i ? editingText : x)); setEditingStep(null); }} className="rounded-full bg-[#1A7A4A] px-4 py-2 text-[12px] font-extrabold text-white">Save</button></div>}</div>)}</div>
                    <button onClick={() => setDraftFarmerSteps(prev => [...prev, 'New farmer step'])} className="mt-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">+ Add Farmer Step</button>
                    <h3 className="mt-5 font-extrabold">Agent Tasks ({draftAgentTasks.length})</h3>
                    <div className="mt-2 space-y-2">{draftAgentTasks.map((s, i) => <div key={i} className="rounded-2xl bg-[#F7FAF8] p-3"><div className="flex items-start justify-between gap-2"><p className="text-[14px] font-bold [overflow-wrap:anywhere]"><span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-[#F2C94C] text-[12px]">{i + 1}</span>{s}</p><div className="flex shrink-0 gap-1"><button onClick={() => { setEditingStep({ kind: 'agent', index: i }); setEditingText(s); }} className="rounded-full bg-white px-3 py-2 text-[12px] font-extrabold card-shadow">Edit</button><button onClick={() => setDraftAgentTasks(prev => prev.filter((_, j) => j !== i))} className="rounded-full bg-white px-3 py-2 text-[12px] font-extrabold text-red-700 card-shadow">Delete</button></div></div>{editingStep?.kind === 'agent' && editingStep.index === i && <div className="mt-2 flex gap-2"><input value={editingText} onChange={e => setEditingText(e.target.value)} className="flex-1 rounded-xl border border-[#DCE9DF] px-3 py-2" aria-label="Edit agent task" /><button onClick={() => { setDraftAgentTasks(prev => prev.map((x, j) => j === i ? editingText : x)); setEditingStep(null); }} className="rounded-full bg-[#1A7A4A] px-4 py-2 text-[12px] font-extrabold text-white">Save</button></div>}</div>)}</div>
                    <button onClick={() => setDraftAgentTasks(prev => [...prev, 'New agent task'])} className="mt-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">+ Add Agent Task</button>
                    <div className="mt-4 flex gap-2"><button onClick={() => setIntakeStep(2)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3.5 text-[14px] font-extrabold">← Back</button><button onClick={publishProgram} disabled={busy} className="flex-1 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white disabled:opacity-60">{busy ? 'Publishing…' : 'Publish Program → Create Farmer Steps + Agent Tasks'}</button></div>
                  </div>}
                </div>
              ) : selectedProgram ? (
                <div>
                  <button onClick={() => setSelectedProgramId(null)} className="mt-4 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">← Back to Programs</button>
                  <section className="mt-3 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">SOURCE</p><p className="mt-1 text-[15px] font-bold [overflow-wrap:anywhere]">From: {selectedProgram.partner}, {selectedProgram.sourceType} attached{selectedProgram.pdfAttached ? ', subsidy_2026.pdf' : ''}, Received {selectedProgram.receivedDate}, {selectedProgram.partnerVerified ? 'Verified by HQ ✓' : 'Not yet verified by HQ'}</p><p className="mt-2 text-[14px] text-[#5A6E63] [overflow-wrap:anywhere]">{selectedProgram.rawText}</p><span className={`mt-3 inline-block rounded-full px-3 py-1.5 text-[12px] font-extrabold ${selectedProgram.status === 'Active' ? 'bg-[#1A7A4A] text-white' : selectedProgram.status === 'Draft' ? 'bg-[#FFF3C4]' : 'bg-[#E8F2EB]'}`}>{selectedProgram.status}</span></section>
                  <section className="mt-3 grid gap-3 sm:grid-cols-2">{[{ l: 'Who Qualifies', v: selectedProgram.who }, { l: 'Benefit', v: selectedProgram.benefit }, { l: 'Deadline', v: selectedProgram.deadline }, { l: 'Documents', v: selectedProgram.documents }, { l: 'Where', v: selectedProgram.where }].map(c => <div key={c.l} className="rounded-2xl bg-white p-4 card-shadow"><p className="text-[12px] font-extrabold text-[#5A6E63]">{c.l.toUpperCase()}</p><p className="mt-1 font-bold [overflow-wrap:anywhere]">{c.v}</p></div>)}</section>
                  {selectedProgram.name === PILOT_PROGRAM_NAME && <div className="mt-4 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#F2C94C]">PILOT TARGET</p><p className="mt-2 text-[17px] font-extrabold">Target: 100 hectares in Ikwuano first — rice and cassava are the first pilot crops</p><p className="mt-1 text-[14px] text-[#DCE9DF]">{pilotCounterText} • {pilotVerifiedCount} verified</p><p className="mt-2 text-[13px] text-[#DCE9DF]">No outcome figures are shown until verified pilot records exist.</p></div>}
                  <p className="mt-4 font-extrabold">Progress: Sent {selectedProgram.sent} → Delivered {selectedProgram.delivered} → YES {selectedProgram.yes} → Verified {selectedProgram.verified} → Collected {selectedProgram.collected} → Paid {selectedProgram.paid}</p>
                  <div className="mt-3 flex gap-2"><button onClick={() => setDetailTab('steps')} className={`flex-1 rounded-full px-4 py-3 text-[14px] font-extrabold ${detailTab === 'steps' ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>Farmer Steps</button><button onClick={() => setDetailTab('tasks')} className={`flex-1 rounded-full px-4 py-3 text-[14px] font-extrabold ${detailTab === 'tasks' ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>Agent Tasks</button>{selectedProgram.name === PILOT_PROGRAM_NAME && <button onClick={() => setDetailTab('rollout')} className={`flex-1 rounded-full px-4 py-3 text-[14px] font-extrabold ${detailTab === 'rollout' ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>Rollout - 17 LGAs</button>}</div>
                  {detailTab === 'rollout' && selectedProgram.name === PILOT_PROGRAM_NAME && renderRollout()}
                  {detailTab === 'steps' && <div className="mt-3 space-y-2">{selectedProgram.farmerSteps.map((s, i) => { const done = [selectedProgram.yes, selectedProgram.verified, selectedProgram.collected, selectedProgram.paid, selectedProgram.paid][i] ?? selectedProgram.yes; return <div key={i} className="rounded-2xl bg-white p-4 card-shadow"><p className="font-bold [overflow-wrap:anywhere]">Step {i + 1}: {s}</p><p className="mt-1 text-[13px] font-bold text-[#1A7A4A]">Step {i + 1}: {done}/{selectedProgram.sent} done</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${Math.min(100, Math.round(done / Math.max(1, selectedProgram.sent) * 100))}%` }} /></div></div>; })}</div>}
                  {detailTab === 'tasks' && <div className="mt-3 space-y-2">{selectedProgram.agentTasks.map((s, i) => <div key={i} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 card-shadow"><p className="font-bold [overflow-wrap:anywhere]">{i + 1}. {s}</p><span className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-extrabold ${i === 0 ? 'bg-[#1A7A4A] text-white' : 'bg-[#FFF3C4]'}`}>{i === 0 ? 'Done' : 'Pending'}</span></div>)}</div>}
                  <div className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><label className="block text-[13px] font-bold">Check a farmer&apos;s step</label><select value={detailFarmer} onChange={e => setDetailFarmer(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3">{farmers.map(f => <option key={f.id}>{f.value.name}</option>)}</select><p className="mt-3 font-extrabold [overflow-wrap:anywhere]">{detailFarmer} is on Step {farmerStepFor(selectedProgram, detailFarmer)} of {selectedProgram.farmerSteps.length} for {selectedProgram.name}</p><p className="mt-1 text-[14px] text-[#5A6E63]">Next: {selectedProgram.farmerSteps[Math.min(farmerStepFor(selectedProgram, detailFarmer), selectedProgram.farmerSteps.length - 1)] || selectedProgram.farmerSteps[0]}</p></div>
                  <button onClick={() => sendBroadcastForProgram(selectedProgram)} className="mt-4 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Send Broadcast for This Program</button>
                </div>
              ) : (
                <div>
                  <section className="mt-4 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#F2C94C]">FEATURED PILOT • ACTIVE - PILOT</p><h2 className="mt-2 text-[20px] font-extrabold">{PILOT_PROGRAM_NAME}</h2><p className="mt-1 text-[14px] text-[#DCE9DF]">Rice and Cassava farmers in Ikwuano LGA. Verified inputs + guaranteed buyer + pay-as-you-harvest.</p><p className="mt-3 rounded-2xl bg-white/10 px-4 py-3 text-[14px] font-extrabold">Target: 100 hectares in Ikwuano first • {pilotCounterText}</p><button onClick={() => { const rec = programRecords.find(r => r.value.name === PILOT_PROGRAM_NAME); if (rec) openProgramDetail(rec.id); }} className="mt-3 w-full rounded-full bg-[#F2C94C] px-5 py-3.5 text-[14px] font-extrabold text-[#0E2E1F]">View Pilot Detail →</button></section>
                  <button onClick={startIntake} className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">+ Add New Program</button>
                  <div className="mt-4 flex flex-wrap gap-2">{['All', 'Active', 'Active - Pilot', 'Draft', 'Closed'].map(c => <button key={c} onClick={() => setProgramFilter(c)} className={`rounded-full px-4 py-2.5 text-[14px] font-extrabold ${programFilter === c ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{c}</button>)}</div>
                  <div className="mt-4 space-y-4">{filteredPrograms.map(p => { const rec = programRecords.find(r => r.value.name === p.name); return <article key={p.name} className="rounded-[1.4rem] bg-white p-5 card-shadow"><button onClick={() => rec && openProgramDetail(rec.id)} className="w-full text-left"><div className="flex items-center justify-between gap-3"><h2 className="text-[20px] font-extrabold [overflow-wrap:anywhere]">{p.name}</h2><span className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-extrabold ${p.status === 'Active' ? 'bg-[#1A7A4A] text-white' : p.status === 'Draft' ? 'bg-[#FFF3C4]' : 'bg-[#E8F2EB]'}`}>{p.status}</span></div><p className="mt-2 text-[15px]"><strong>Partner:</strong> {p.partner}</p><p className="text-[15px]"><strong>Benefit:</strong> {p.benefit}</p><p className="text-[15px]"><strong>Deadline:</strong> {p.deadline} • <strong>Where:</strong> {p.where}</p><p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">Progress: Sent {p.sent} → Delivered {p.delivered} → YES {p.yes} → Verified {p.verified} → Collected {p.collected} → Paid {p.paid}</p><p className="mt-2 text-[14px] font-extrabold text-[#1A7A4A]">View detail →</p></button></article>; })}{filteredPrograms.length === 0 && <p className="rounded-2xl bg-white p-4 font-bold">No programs in this filter.</p>}</div>
                </div>
              )}
            </div>
          )}

          {appTab === 'tasks' && (
            <div><h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Tasks</h1>
              <p className="mt-2 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-bold">Works offline — will sync when agent is near gateway or back in network.</p>
              {agentOnly && joinedAgent && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Showing: {joinedAgent.community} only</span><button onClick={() => { setTaskFilter('Today'); setNotice(`Showing ${joinedAgent.community} only — your community stays on.`); }} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Clear filter</button><button onClick={() => setShowDemoData(v => !v)} aria-pressed={showDemoData} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Show Demo Data: {showDemoData ? 'ON' : 'OFF'}</button></div>}
              {agentOnly && joinedAgent && <p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">Welcome! HQ has created 6 tasks for you in {joinedAgent.community} to get you started.</p>}
              <div className="mt-4 flex flex-wrap gap-2">{['Today', 'Upcoming', 'Done'].map(g => <button key={g} onClick={() => setTaskFilter(g)} className={`rounded-full px-4 py-2.5 text-[14px] font-extrabold ${taskFilter === g ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{g}</button>)}</div>
              <div className="mt-4 space-y-3">{filteredTasks.map(t => <div key={t.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 card-shadow"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${t.value.done ? 'bg-[#1A7A4A] text-white' : 'bg-[#E8F2EB] text-[#1A7A4A]'}`}>{t.value.done ? <Check /> : <Clock size={18} />}</span><div className="min-w-0 flex-1"><p className="font-bold [overflow-wrap:anywhere]">{t.value.title}</p><span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-extrabold ${whatsappTaskIds[t.id] ? 'bg-[#25D366] text-white' : 'bg-[#E8F2EB] text-[#344A3E]'}`}>{whatsappTaskIds[t.id] ? 'WhatsApp' : 'App'}</span><p className="text-[13px] text-[#5A6E63]">{t.value.time} • {t.value.detail}</p></div>{!t.value.done && <button onClick={() => markTaskDone(t)} className="shrink-0 rounded-full bg-[#1A7A4A] px-3 py-2 text-[13px] font-extrabold text-white">Mark Done</button>}{t.value.done && <span className="text-[13px] font-extrabold text-[#1A7A4A]">Done</span>}</div>)}{filteredTasks.length === 0 && <p className="rounded-2xl bg-white p-4 font-bold">No tasks in this view.</p>}</div>
            </div>
          )}

          {appTab === 'broadcast' && (
            <div><h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Broadcast - Bulk SMS + Gateway Sync</h1>{broadcastReadyProgram && <p role="status" className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">{broadcastReadyMsg || `Ready to send to 24 farmers for ${broadcastReadyProgram}`}</p>}
              <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Phase 1: Bulk SMS + Agent. Phase 2: Gateway for offline sync.</p>
              <div className="mt-4 flex gap-2">{(['send', 'history', 'replies'] as const).map(k => <button key={k} onClick={() => setBroadcastTab(k)} className={`flex-1 rounded-full px-3 py-3 text-[14px] font-extrabold capitalize ${broadcastTab === k ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{k}</button>)}</div>
              {broadcastTab === 'send' && <div className="mt-4 space-y-4">
                <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-white p-4 card-shadow"><p className="flex items-center gap-2 font-extrabold"><Signal size={18} className="text-[#1A7A4A]" /> Bulk SMS - Primary Channel</p><p className="mt-2 text-[14px] font-bold">Via cloud — Works on all phones, no app needed.</p><p className="mt-1 text-[14px] text-[#5A6E63]">Cost ~₦3 / SMS</p></div>
                <div className="rounded-2xl bg-white p-4 card-shadow"><p className="flex items-center gap-2 font-extrabold"><Battery size={18} className="text-[#1A7A4A]" /> Gateway - Offline Sync Hub (Phase 2)</p><p className="mt-2 text-[14px] font-bold">Umudim Hall - Online - Last sync 12 min ago</p><p className="mt-1 text-[14px] text-[#5A6E63]">Gateway does NOT send SMS. It syncs agent offline work + collects sensor data when agent is near, even with no 4G.</p></div>
                <div className="rounded-2xl bg-white p-4 card-shadow"><p className="flex items-center gap-2 font-extrabold"><Radio size={18} className="text-[#1A7A4A]" /> BLE - For Agent Phone Sync Only</p><p className="mt-2 text-[14px] text-[#5A6E63]">When agent walks near gateway, app auto-syncs tasks and uploads proof. Farmers do NOT need Bluetooth or app.</p></div></div>
                <div className="rounded-2xl bg-white p-4 card-shadow"><label className="block text-[13px] font-bold">Audience — Clan</label><select value={['Oboro','Ibere','Ariam/Usaka','Oloko'].includes(bleCommunity) ? bleCommunity : 'All Communities'} onChange={e => setBleCommunity(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>All Communities</option>{IKWUANO_CLANS.map(c => <option key={c}>{c}</option>)}</select><label className="mt-3 block text-[13px] font-bold">Audience — Village</label><select value={Object.values(IKWUANO_VILLAGES_BY_CLAN).flat().includes(bleCommunity) ? bleCommunity : ''} onChange={e => setBleCommunity(e.target.value || 'All Communities')} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option value="">All villages</option>{Object.entries(IKWUANO_VILLAGES_BY_CLAN).map(([clan, vs]) => <optgroup key={clan} label={clan}>{vs.map(v => <option key={v}>{v}</option>)}</optgroup>)}</select><p className="mt-2 text-[12px] font-bold text-[#5A6E63]">Ikwuano, Abia only. HQ is Isiala Oboro.</p>
                <label className="mt-3 block text-[13px] font-bold">Choose Program</label><select value={bleProgram} onChange={e => setBleProgram(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3">{programsDisplay.map(p => <option key={p.name}>{p.name}</option>)}</select>
                <div className="mt-3 flex flex-wrap gap-2">{['Fertilizer is available this week.', 'Reply YES to confirm your visit.', 'Your visit is tomorrow at 11:00 AM.'].map(t => <button key={t} onClick={() => setBroadcastMsg(t)} className="rounded-full bg-[#E8F2EB] px-3 py-2 text-[12px] font-bold">Use template: {t}</button>)}</div>
                <label className="mt-3 block text-[13px] font-bold">Message</label><textarea value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)} rows={4} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                <p className="mt-3 font-bold">Recipients: <strong>{recipients} farmers</strong> • {bleCommunity} • {bleProgram}</p>
                {confirmSend && <p className="mt-2 rounded-xl bg-[#FFF3C4] p-3 text-[14px] font-bold">Send this message to {recipients} farmers? Tap Send again to confirm.</p>}
                {sending && <div className="mt-2"><div className="h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A] transition-all" style={{ width: `${sendProgress}%` }} /></div><p className="mt-1 text-[13px] font-bold">Sending… {sendProgress}%</p></div>}
                {sendDone && <div className="mt-2 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-bold text-[#1A7A4A]">Sent to {recipients} farmers ✓ via SMS network.</p><p className="mt-1 text-[14px] font-bold">Sent {recipients} • Delivered {Math.max(0, recipients - 2)} • Replied YES {Math.min(14, Math.max(0, recipients - 2))}</p><p className="mt-1 text-[13px] text-[#5A6E63]">Delivery is via SMS network, not BLE.</p></div>}
                <button onClick={startSend} disabled={sending || busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#1A7A4A] py-4 text-[17px] font-extrabold text-white disabled:opacity-60"><Send size={19} /> {sending ? 'Sending…' : `Send Bulk SMS to ${recipients} Farmers`}</button></div>
              </div>}
              {broadcastTab === 'history' && <div className="mt-4 space-y-3">{agentOnly && joinedAgent && <p className="rounded-2xl bg-white p-4 font-bold">Showing: {joinedAgent.community} only • Broadcasts: 0</p>}{displayBroadcasts.map(b => <article key={b.id} className="rounded-2xl bg-white p-4 card-shadow"><p className="font-bold [overflow-wrap:anywhere]">{b.value.message}</p><p className="mt-1 text-[13px] text-[#5A6E63]">{b.value.community} • {b.value.program} • {b.value.recipients} recipients • {b.value.created}</p></article>)}</div>}
              {broadcastTab === 'replies' && <div className="mt-4"><button onClick={simulateReply} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-[#1A7A4A] px-5 py-3 font-extrabold text-white"><Plus size={18} /> Simulate New Reply</button><div className="mt-4 space-y-3">{displayReplies.map(r => <div key={r.id} className="rounded-2xl bg-white p-4 card-shadow"><p className="font-bold">{r.value.farmer}</p><p className="mt-1 inline-block rounded-2xl bg-[#E8F2EB] px-3 py-1.5 font-extrabold">{r.value.text}</p><p className="mt-1 text-[13px] text-[#5A6E63]">{r.value.kind}{r.value.kind === 'Confirmed' ? ' — farmer moved to Confirmed' : ' — follow-up task created'}</p></div>)}</div></div>}
            </div>
          )}

          {appTab === 'harvest' && (
            <div><h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Harvest</h1>
              <div className="mt-4 flex flex-wrap items-center gap-1 text-[12px] font-extrabold">{stages.map((s, i) => <span key={s} className="flex items-center gap-1"><span className="rounded-full bg-white px-3 py-2 card-shadow">{s}</span>{i < 3 && <span>→</span>}</span>)}</div>
              <form onSubmit={recordHarvest} className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Record Harvest</h2>
                <label className="mt-3 block text-[13px] font-bold">Farmer</label><select value={newHarvest.farmer} onChange={e => setNewHarvest({ ...newHarvest, farmer: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3">{farmers.map(f => <option key={f.id}>{f.value.name}</option>)}</select>
                <div className="grid gap-3 sm:grid-cols-2"><label className="mt-3 block text-[13px] font-bold">Bags<input type="number" min={1} value={newHarvest.bags} onChange={e => setNewHarvest({ ...newHarvest, bags: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Price per bag (₦)<input type="number" min={0} value={newHarvest.price} onChange={e => setNewHarvest({ ...newHarvest, price: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label></div>
                <div className="mt-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="text-[13px] font-bold text-[#5A6E63]">Live calculation • Total {fmt(newHarvestTotal)}</p><p className="mt-1 text-[15px]">Farmer 95%: <strong>{fmt(newHarvestTotal * 0.95)}</strong> • FAaaS 5%: <strong>{fmt(newHarvestTotal * 0.05)}</strong></p></div>
                <button disabled={busy} className="mt-4 rounded-full bg-[#1A7A4A] px-5 py-3 font-extrabold text-white disabled:opacity-60">Save Harvest</button>
              </form>
              <section className="mt-4 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white"><h2 className="font-extrabold">Next Season</h2><p className="mt-1 text-[14px] text-[#DCE9DF]">Deliver → Priority for next program. Side-sell twice → lose priority.</p>{firstPaid ? <><p className="mt-2 text-[15px] font-bold">{firstPaid.farmer} Paid {fmt(firstPaid.farmerShare)} — Eligible for Next Program: Yes</p><button onClick={() => sendNextSeason(firstPaid.farmer, firstPaid.farmerShare)} className="mt-3 rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Send Thank-you + Next Offer</button></> : <p className="mt-2 text-[14px]">No paid farmer yet.</p>}</section>
              {agentOnly && joinedAgent && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Showing: {joinedAgent.community} only</span><span className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Harvest: 0</span></div>}
              <div className="mt-4 space-y-3">{displayHarvests.map(h => { const idx = stages.indexOf(h.value.stage); return <article key={h.id} className="rounded-2xl bg-white p-4 card-shadow"><div className="flex justify-between gap-3"><div><p className="font-extrabold">{h.value.farmer}</p><p className="text-[13px] text-[#5A6E63]">{h.value.crop} • {h.value.bags} bags • {fmt(h.value.bags * h.value.price)}</p></div><span className="rounded-full bg-[#F2C94C] px-3 py-1 text-[12px] font-extrabold h-fit">{h.value.stage}</span></div><div className="mt-3 flex flex-wrap gap-2">{idx < stages.length - 1 && <button onClick={() => advanceHarvest(h)} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Mark {stages[idx + 1]}</button>}{idx === 0 && <span className="text-[13px] font-bold text-[#5A6E63] py-2">Pipeline: Ready → Harvested → Delivered → Paid</span>}</div></article>; })}</div>
            </div>
          )}

          {appTab === 'complaints' && (
            <div>
              <h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Complaints / Help</h1>
              <p className="mt-1 text-[15px] text-[#5A6E63]">Problems are logged, assigned, and resolved — with proof.</p>
              <div className="mt-4 flex flex-wrap gap-2"><button onClick={simulateComplaint} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-[#1A7A4A] px-5 py-3 font-extrabold text-white disabled:opacity-60"><Plus size={18} /> Simulate New Complaint</button><span className="rounded-full bg-white px-4 py-3 text-[13px] font-extrabold card-shadow">{complaints.filter(c => c.value.status === 'Open').length} Open • {complaints.filter(c => c.value.status === 'Resolved').length} Resolved</span></div>
              <div className="mt-4 space-y-3">
                {complaints.map(c => (
                  <article key={c.id} className="rounded-2xl bg-white p-4 card-shadow">
                    <button onClick={() => setSelectedComplaint(selectedComplaint === c.id ? null : c.id)} className="flex w-full items-start justify-between gap-3 text-left"><div className="min-w-0"><p className="font-extrabold [overflow-wrap:anywhere]">#{c.value.ticket} — {c.value.description}</p><p className="mt-1 text-[13px] text-[#5A6E63]">Farmer {c.value.farmer} • Category {c.value.category} • Assigned to {c.value.assigned} • {c.value.created}</p></div><span className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-extrabold ${c.value.status === 'Resolved' ? 'bg-[#1A7A4A] text-white' : 'bg-[#FFF3C4] text-[#0E2E1F]'}`}>{c.value.status}</span></button>
                    {selectedComplaint === c.id && <div className="mt-4 rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">Ticket Detail</p><p className="mt-1 text-[14px]">Farmer: {c.value.farmer}</p><p className="text-[14px]">Category: {c.value.category}</p><p className="mt-2 font-extrabold">Timeline</p><p className="mt-1 text-[14px]">• {c.value.created} — Ticket created and assigned to {c.value.assigned}</p><p className="text-[14px]">• Agent contacted farmer to confirm the problem</p><p className="text-[14px]">• {c.value.status === 'Resolved' ? 'Issue resolved and confirmed with farmer' : 'Waiting for resolution'}</p>{c.value.status !== 'Resolved' && <button onClick={() => resolveComplaint(c)} className="mt-3 rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white">Mark Resolved</button>}</div>}
                  </article>
                ))}
              </div>
              <form onSubmit={submitComplaint} className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow">
                <h2 className="text-[19px] font-extrabold">New Complaint</h2>
                <label className="mt-3 block text-[13px] font-bold">Farmer</label><select value={complaintFarmer} onChange={e => setComplaintFarmer(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3">{farmers.map(f => <option key={f.id}>{f.value.name}</option>)}</select>
                <label className="mt-3 block text-[13px] font-bold">Category</label><select value={complaintCategory} onChange={e => setComplaintCategory(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Money</option><option>Delivery</option><option>Agent Behaviour</option></select>
                <label className="mt-3 block text-[13px] font-bold">Description</label><textarea value={complaintDesc} onChange={e => setComplaintDesc(e.target.value)} rows={3} placeholder="Describe what happened" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                <button disabled={busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#1A7A4A] py-4 text-[16px] font-extrabold text-white disabled:opacity-60"><LifeBuoy size={19} /> {busy ? 'Saving…' : 'Create Ticket'}</button>
              </form>
            </div>
          )}

          {appTab === 'hq' && (
            <div>
              <section className="rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#F2C94C]">FAaaS HQ — HEADQUARTERS</p><h1 className="font-display mt-2 text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">HQ Dashboard</h1><p className="mt-1 text-[14px] text-[#DCE9DF]">Admin: HQ Manager • {currentDateTime} • All agents, farmers, programs, payments and proof in one place.</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => { setHqTab('reports'); setHqReport('government'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Generate Government Report</button><button onClick={() => { setHqTab('reports'); setHqReport('investor'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-white/15 px-4 py-2.5 text-[13px] font-extrabold">Investor Report</button><button onClick={() => { setHqExportCount(248); setNotice('Exported 248 farmers ✓ — Excel / PDF ready for the current filters.'); setHqTab('farmers'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-white/15 px-4 py-2.5 text-[13px] font-extrabold">Export Farmers</button></div></section>
              <LocationGuide />
              <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="HQ tabs">{([['overview', 'Overview'], ['agents', 'Agents'], ['tasks', 'Tasks'], ['farmers', 'Farmers'], ['programs', 'Programs & Delivery'], ['payments', 'Payments & Off-Take'], ['verification', 'Verification & Proof'], ['complaints', 'Complaints & Support'], ['opportunities', 'Opportunities'], ['reports', 'Reports'], ['integrations', 'Integrations'], ['settings', 'Settings']] as const).map(([k, label]) => <button key={k} role="tab" aria-selected={hqTab === k} onClick={() => { setHqTab(k); window.scrollTo({ top: 0 }); }} className={`shrink-0 rounded-full px-4 py-3 text-[13px] font-extrabold ${hqTab === k ? 'bg-[#0E2E1F] text-white' : 'bg-white text-[#344A3E]'}`}>{label}</button>)}</div>
              {hqTab === 'overview' && <div><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">IKWUANO PILOT</p><h2 className="mt-1 text-[19px] font-extrabold">{pilotCounterText}</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Pilot goal: 80% verified, 70% deliver to buyer, 90% paid same day. {pilotVerifiedCount} verified so far.</p><button onClick={() => { setHqTab('programs'); window.scrollTo({ top: 0 }); setNotice(`${pilotCounterText} — open HQ Programs to see the rollout to the remaining 16 LGAs.`); }} className="mt-3 rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white">View Pilot + Rollout →</button></section><div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{[{ v: '248', l: 'Total Farmers', s: 'Active 214 • Pending 22 • Draft 12', t: '↑ 12%', tab: 'farmers' as const }, { v: '342.5 ha', l: 'Total Farmland Verified', s: 'Verified 312 ha • Pending 30.5 ha', t: '↑ 8%', tab: 'verification' as const }, { v: '4', l: 'Total Programs Active', s: 'Fertilizer, Cassava Stems, Dry Season, Seeds', t: '↑ 12%', tab: 'programs' as const }, { v: '1,842 bags', l: 'Total Delivered', s: 'Inputs delivered', t: '↑ 18%', tab: 'programs' as const }, { v: '184 tons', l: 'Total Harvest Aggregated', s: 'Across all aggregators', t: '↑ 12%', tab: 'payments' as const }, { v: '₦28,450,000', l: 'Total Paid to Farmers', s: '95% of harvest value', t: '↑ 15%', tab: 'payments' as const }, { v: '₦1,497,368', l: 'Total FAaaS Commission', s: '5% of harvest value', t: '↑ 15%', tab: 'payments' as const }, { v: '12', l: 'Active Agents', s: 'On field 10 • Offline 2', t: '↑ 9%', tab: 'agents' as const }, { v: '14', l: 'Complaints', s: 'Resolved 11 • Open 3', t: '↓ 3 open', tab: 'complaints' as const }, { v: '4,820', l: 'SMS Sent', s: 'Delivered 4,610 (95.6%) • YES 2,840', t: '↑ 12%', tab: 'overview' as const }].map(c => <button key={c.l} onClick={() => { setHqKpiDetail(c.l); setNotice(`${c.l}: ${c.v} — ${c.s}`); if (c.tab !== 'overview') setHqTab(c.tab); window.scrollTo({ top: 0 }); }} className="rounded-[1.3rem] bg-white p-4 text-left card-shadow hover:bg-[#F7FAF8]"><p className="text-[22px] font-extrabold [overflow-wrap:anywhere]">{c.v}</p><p className="text-[12px] font-bold text-[#5A6E63]">{c.l}</p><p className="mt-1 text-[12px] text-[#344A3E]">{c.s}</p><p className="mt-1 text-[12px] font-extrabold text-[#1A7A4A]">{c.t}</p><p className="mt-1 text-[12px] font-extrabold text-[#1A7A4A]">Tap for detail →</p></button>)}</div>{hqKpiDetail && <div className="mt-3 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">HQ detail — {hqKpiDetail}</p><p className="mt-1 text-[14px]">Proof approved: {proofApprovedCount} • Flagged: {proofFlaggedCount} • Exported: {hqExportCount} farmers</p><div className="mt-2 flex flex-wrap gap-2"><button onClick={() => { setHqTab('verification'); window.scrollTo({ top: 0 }); }} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Open Proof Gallery</button><button onClick={() => setHqKpiDetail(null)} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold">Close detail</button></div></div>}<div className="mt-4 grid gap-3 sm:grid-cols-2"><button onClick={() => setHqTab('agents')} className="rounded-2xl bg-white p-4 text-left card-shadow"><p className="font-extrabold">Top agent this week</p><p className="mt-1 text-[14px] text-[#5A6E63]">Chiamaka Okafor — Umudim • 48 farmers • 12 visits • 94% tasks done</p><p className="mt-2 font-extrabold text-[#1A7A4A]">View Agents →</p></button><button onClick={() => setHqTab('verification')} className="rounded-2xl bg-white p-4 text-left card-shadow"><p className="font-extrabold">Needs HQ attention</p><p className="mt-1 text-[14px] text-[#5A6E63]">2 farms overlap — needs review • 3 complaints open</p><p className="mt-2 font-extrabold text-[#1A7A4A]">View Verification →</p></button></div></div>}
              {hqTab === 'agents' && <div><div className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Agents</h2><p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-bold">Agents appear here only after they complete onboarding. HQ does not add demo agents.</p>{hqAgentsList.length === 0 && <p className="mt-3 rounded-2xl bg-[#F7FAF8] p-4 font-bold">No agents yet. When a real agent onboards, they appear here with their full Ikwuano location.</p>}<div className="mt-4 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-[13px]"><thead><tr className="border-b"><th className="py-2 pr-2">Agent</th><th className="py-2 pr-2">Agent ID</th><th className="py-2 pr-2">Community</th><th className="py-2 pr-2">Language</th><th className="py-2 pr-2">Farmers</th><th className="py-2 pr-2">Visits / Week</th><th className="py-2 pr-2">Tasks Done</th><th className="py-2 pr-2">Verified</th><th className="py-2 pr-2">Status</th><th className="py-2 pr-2">Tasks Auto-Created</th><th className="py-2">Score</th></tr></thead><tbody>{hqAgentsList.map((a, i) => <tr key={a.name} className={i % 2 ? 'bg-[#F7FAF8]' : ''}><td className="py-3 pr-2 font-extrabold"><button onClick={() => setHqAgentName(hqAgentName === a.name ? null : a.name)} className="text-left text-[#1A7A4A] underline underline-offset-2">{a.name}</button></td><td className="py-3 pr-2 font-extrabold [overflow-wrap:anywhere]">{a.agentCode || '—'}</td><td className="py-3 pr-2">{a.community}</td><td className="py-3 pr-2">{a.language || '—'}</td><td className="py-3 pr-2">{farmers.filter(f => (f.value.agentId || '') && (f.value.agentId === a.agentCode)).length}</td><td className="py-3 pr-2">{a.visits}</td><td className="py-3 pr-2">{a.tasksDone}%</td><td className="py-3 pr-2">{a.verified}</td><td className="py-3 pr-2">{a.status}{a.status === 'New Agent' && <span className="ml-1 block text-[11px] font-bold text-[#1A7A4A]">Just joined - Tasks created</span>}<span className={`mt-1 ${biginBadge(a.zoho_bigin_status, a.zoho_bigin_sent_at).className}`}>{biginBadge(a.zoho_bigin_status, a.zoho_bigin_sent_at).label}</span></td><td className="py-3 pr-2">{a.tasksAutoCreated ?? '—'}</td><td className="py-3 font-extrabold">{a.score}</td></tr>)}</tbody></table></div></div>{hqAgentName && (() => { const a = hqAgentsList.find(x => x.name === hqAgentName); if (!a) return null; return <div className="mt-3 rounded-[1.4rem] bg-white p-5 card-shadow"><div className="flex justify-between gap-2"><h2 className="text-[19px] font-extrabold">{a.name} — Detail</h2><button onClick={() => setHqAgentName(null)} className="rounded-full bg-[#E8F2EB] px-3 py-2 text-[12px] font-extrabold">Close</button></div><p className="mt-2 text-[13px] font-extrabold tracking-widest text-[#1A7A4A]">AGENT ID</p><p className="text-[26px] font-extrabold tracking-wide [overflow-wrap:anywhere]">{a.agentCode || '—'}</p><p className="mt-1 text-[14px] font-extrabold">{agentLocationLine(a)}</p><p className="mt-1 text-[14px]">Phone: {a.phone} • Languages: {(a.languages || (a.language ? [a.language] : [])).join(', ') || '—'} • Can walk: {a.canWalk || '—'} • Lives here: {a.livesHere || '—'}</p><p className="mt-1 text-[14px]">Guarantor: {a.guarantorName || '—'} • {a.guarantorPhone || ''} • Agreement: {a.agreementMethod || '—'}</p><p className="mt-1 text-[14px]">{a.farmers} farmers • {a.visits} visits this week • {a.tasksDone}% tasks done • {a.verified} verified • {a.status}</p><p className="mt-3 font-extrabold">Their farmers</p><p className="mt-1 text-[14px]">{farmers.filter(f => (f.value.agentId || '') && f.value.agentId === a.agentCode).map(f => f.value.name).join(', ') || 'No farmers registered under this agent yet.'}</p><p className="mt-3 font-extrabold">Their tasks</p><p className="mt-1 text-[14px]">{tasks.filter(t => isTaskForAgent(t.value, a)).map(t => t.value.title).join(' • ') || 'No tasks assigned to this agent yet.'}</p>{a.tasksAutoCreated ? <p className="mt-1 text-[13px] font-extrabold text-[#1A7A4A]">Tasks Auto-Created: {a.tasksAutoCreated} • {a.joinedLabel || 'Just joined - Tasks created'}</p> : null}<p className="mt-3 font-extrabold">Their recordings</p><p className="mt-1 text-[14px]">{visits.slice(0, 2).map(v => `${v.value.farmer} — ${v.value.type} — ${v.value.recordedAt}`).join(' • ') || 'No recordings yet.'}</p><p className="mt-3 font-extrabold">GPS logs</p><p className="mt-1 text-[14px]">Ikwuano Hall — 5.123, 7.456 • Last sync 12 min ago • Farm visits GPS 5.123, 7.456</p><p className="mt-3 font-extrabold">Channel: WhatsApp {waChannelPct}% / App {100 - waChannelPct}%</p><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#25D366]" style={{ width: `${waChannelPct}%` }} /></div><p className="mt-1 text-[13px] font-bold">WhatsApp actions from test console: {waActionCount} • Status: {waConnected ? 'Connected ✓' : 'Not Connected'}</p><p className="mt-3 font-extrabold">WhatsApp log</p><div className="mt-1 space-y-1">{whatsappLog.slice(0, 5).map((l, i) => <p key={i} className="text-[14px]">• {l.text} — {l.time}</p>)}</div><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => setNotice(`Calling ${a.name} — agent in ${a.community}.`)} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Call {a.name}</button><button onClick={() => { setHqCommunity(a.community); setHqSearch(''); setHqTab('farmers'); window.scrollTo({ top: 0 }); setNotice(`Showing farmers in ${a.community} for ${a.name}.`); }} className="rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">View Their Farmers</button></div></div>; })()}</div>}
              {hqTab === 'farmers' && <div><div className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><div className="flex flex-wrap gap-2"><label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-2xl border border-[#DCE9DF] px-3 py-2"><Search size={18} className="text-[#5A6E63]" /><input value={hqSearch} onChange={e => setHqSearch(e.target.value)} placeholder="Search by name / phone" aria-label="Search HQ farmers by name or phone" className="w-full outline-none" /></label><select value={hqCommunity} onChange={e => setHqCommunity(e.target.value)} aria-label="Filter by community"><option>All</option><option>Umudim</option><option>Obowo</option><option>Isiala</option></select><select value={hqCrop} onChange={e => setHqCrop(e.target.value)} aria-label="Filter by crop"><option>All</option><option>Cassava</option><option>Yam</option><option>Maize</option><option>Vegetables</option></select><select value={hqAgreement} onChange={e => setHqAgreement(e.target.value)} aria-label="Filter by agreement"><option>All</option><option>Signed</option><option>Pending</option></select><select value={hqProgram} onChange={e => setHqProgram(e.target.value)} aria-label="Filter by program"><option>All</option>{programsDisplay.map(p => <option key={p.name}>{p.name}</option>)}</select><select value={hqAgentFilter} onChange={e => setHqAgentFilter(e.target.value)} aria-label="Filter by Agent"><option value="All">Filter by Agent: All agents</option><option value="Unassigned">Unassigned</option>{hqAgentsList.map(a => <option key={a.agentCode || a.name} value={a.agentCode || a.name}>{a.name} ({a.agentCode || 'No ID'})</option>)}</select></div><div className="mt-4"><p className="text-[13px] font-extrabold">ADDS filter</p><div className="mt-2 flex flex-wrap gap-2">{(['All', 'Verified', 'Pending', 'Not registered', 'Not found'] as const).map(v => <button key={v} onClick={() => setHqAddsFilter(v)} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${hqAddsFilter === v ? 'bg-[#1A7A4A] text-white' : 'bg-[#E8F2EB]'}`}>{v}{v !== 'All' ? ` (${farmers.filter(f => (f.value.adds_verified || 'Pending') === v).length})` : ` (${farmers.length})`}</button>)}</div><div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4"><div className="rounded-2xl bg-[#F7FAF8] p-3"><p className="text-[20px] font-extrabold">{addsTotal}</p><p className="text-[12px] font-bold text-[#5A6E63]">Total Farmers</p></div><div className="rounded-2xl bg-[#F7FAF8] p-3"><p className="text-[20px] font-extrabold">{addsVerifiedCount}</p><p className="text-[12px] font-bold text-[#5A6E63]">ADDS Verified</p></div><div className="rounded-2xl bg-[#F7FAF8] p-3"><p className="text-[20px] font-extrabold">{addsCoveragePct}%</p><p className="text-[12px] font-bold text-[#5A6E63]">ADDS Coverage</p></div><div className="rounded-2xl bg-[#F7FAF8] p-3"><p className="text-[20px] font-extrabold">{addsNotYetCount}</p><p className="text-[12px] font-bold text-[#5A6E63]">Not yet verified</p></div></div><div className="mt-3"><div className="mt-3"><p className="text-[13px] font-extrabold">Health filter — Satellite Check</p><div className="mt-2 flex flex-wrap gap-2">{(['All', 'Healthy', 'Growing', 'Early-Weak', 'Bare-Stressed', 'No check'] as const).map(v => <button key={v} onClick={() => setHqHealthFilter(v)} aria-pressed={hqHealthFilter === v} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${hqHealthFilter === v ? 'bg-[#1A7A4A] text-white' : 'bg-[#E8F2EB]'}`}>{v} ({v === 'All' ? farmers.length : v === 'Healthy' ? farmers.filter(f => satHealthKeyFor(f.value.name) === 'healthy').length : v === 'Growing' ? farmers.filter(f => satHealthKeyFor(f.value.name) === 'growing').length : v === 'Early-Weak' ? farmers.filter(f => satHealthKeyFor(f.value.name) === 'early').length : v === 'Bare-Stressed' ? farmers.filter(f => satHealthKeyFor(f.value.name) === 'bare').length : farmers.filter(f => satHealthKeyFor(f.value.name) === 'none').length})</button>)}</div></div><p className="text-[13px] font-extrabold">AFAN filter</p><div className="mt-2 flex flex-wrap gap-2">{(['All', 'Has AFAN ID', 'No AFAN ID'] as const).map(v => <button key={v} onClick={() => setHqAfanFilter(v)} aria-pressed={hqAfanFilter === v} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${hqAfanFilter === v ? 'bg-[#334155] text-white' : 'bg-[#E8F2EB]'}`}>{v === 'All' ? `All AFAN (${farmers.length})` : `${v} (${farmers.filter(f => v === 'Has AFAN ID' ? !!(f.value.afan_id || '').trim() : !(f.value.afan_id || '').trim()).length})`}</button>)}</div><p className="mt-2 text-[13px] text-[#5A6E63]">AFAN is optional national membership. ADDS is the state check for this programme.</p></div><p className="mt-2 rounded-2xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-bold">ADDS is the state registry. FAaaS is the delivery service. Do not copy personal data from ADDS without farmer consent.</p><div className="mt-3 rounded-2xl bg-[#F7FAF8] p-3"><p className="font-extrabold">Farmers not yet verified in ADDS ({addsNotYetCount})</p>{addsNotYet.length === 0 ? <p className="mt-1 text-[13px] font-bold">All farmers are ADDS Verified.</p> : addsNotYet.slice(0, 8).map(f => <div key={f.id} className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-3"><span className="text-[14px]"><strong className="[overflow-wrap:anywhere]">{f.value.name}</strong> • {f.value.community} • {f.value.adds_registered || 'Not sure'}{f.value.adds_id ? ` • ADDS: ${f.value.adds_id}` : ''}</span><button onClick={() => openAddsTask(f.value.name)} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Verify</button></div>)}</div></div><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => { setHqExportCount(248); setNotice('Exported 248 farmers ✓ — Excel / PDF ready for the current filters.'); }} className="rounded-full bg-[#1A7A4A] px-4 py-3 text-[13px] font-extrabold text-white">Export to Excel / PDF</button>{hqExportCount > 0 && <span className="rounded-full bg-[#E8F2EB] px-3 py-2.5 text-[13px] font-extrabold text-[#1A7A4A]">Exported {hqExportCount} farmers ✓</span>}<button onClick={() => { setHqSearch(''); setHqCommunity('All'); setHqCrop('All'); setHqAgreement('All'); setHqProgram('All'); setHqAgentFilter('All'); setHqAddsFilter('All'); setHqAfanFilter('All'); setHqHealthFilter('All'); }} className="rounded-full bg-[#E8F2EB] px-4 py-3 text-[13px] font-extrabold">Clear filters</button></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[820px] text-left text-[13px]"><thead><tr className="border-b"><th className="py-2 pr-2">Name</th><th className="py-2 pr-2">Agent</th><th className="py-2 pr-2">Community</th><th className="py-2 pr-2">Crop</th><th className="py-2 pr-2">Farm Size</th><th className="py-2 pr-2">Verification</th><th className="py-2 pr-2">Agreement</th><th className="py-2 pr-2">Program Step</th><th className="py-2 pr-2">Health</th><th className="py-2 pr-2">ADDS</th><th className="py-2">Payment</th></tr></thead><tbody>{farmers.filter(f => { const q = hqSearch.trim().toLowerCase(); return (!q || f.value.name.toLowerCase().includes(q) || (f.value.phone || '').toLowerCase().includes(q) || (f.value.adds_id || '').toLowerCase().includes(q) || (f.value.adds_ward || '').toLowerCase().includes(q) || (f.value.afan_id || '').toLowerCase().includes(q)) && (hqAddsFilter === 'All' || (f.value.adds_verified || 'Pending') === hqAddsFilter) && (hqHealthFilter === 'All' || satHealthKeyFor(f.value.name) === (hqHealthFilter === 'Healthy' ? 'healthy' : hqHealthFilter === 'Growing' ? 'growing' : hqHealthFilter === 'Early-Weak' ? 'early' : hqHealthFilter === 'Bare-Stressed' ? 'bare' : 'none')) && (hqAfanFilter === 'All' || (hqAfanFilter === 'Has AFAN ID' ? !!(f.value.afan_id || '').trim() : !(f.value.afan_id || '').trim())) && (hqCommunity === 'All' || f.value.community === hqCommunity) && (hqCrop === 'All' || f.value.crop === hqCrop) && (hqAgreement === 'All' || (hqAgreement === 'Signed' ? hasAgreement(f.value.name) : !hasAgreement(f.value.name))) && (hqProgram === 'All' || f.value.program === hqProgram) && (hqAgentFilter === 'All' || (hqAgentFilter === 'Unassigned' ? !(f.value.agentId || '').trim() : (f.value.agentId === hqAgentFilter || f.value.agentName === hqAgentFilter))); }).map((f, i) => { const fl = farmlandFor(f.value.name); const pay = payments.find(p => p.value.farmer === f.value.name); return <tr key={f.id} className={i % 2 ? 'bg-[#F7FAF8]' : ''}><td className="py-3 pr-2 font-extrabold [overflow-wrap:anywhere]">{f.value.name}<span className="block text-[11px] font-semibold text-[#5A6E63]">{f.value.phone}</span>{f.value.afan_id && <span className="mt-1 inline-block rounded-full bg-[#E8EEF5] px-2 py-0.5 text-[11px] font-bold text-[#334155]">AFAN</span>}<span className={`mt-1 ${biginBadge(f.value.zoho_bigin_status, f.value.zoho_bigin_sent_at).className}`}>{biginBadge(f.value.zoho_bigin_status, f.value.zoho_bigin_sent_at).label}</span></td><td className="py-3 pr-2 [overflow-wrap:anywhere]">{(f.value.agentId || f.value.agentName) ? `${f.value.agentName || f.value.assignedAgent || 'Agent'} (${f.value.agentId || ''})` : 'HQ / Unassigned'}</td><td className="py-3 pr-2">{f.value.community}</td><td className="py-3 pr-2">{f.value.crop}</td><td className="py-3 pr-2">{fl ? `${fl.areaHa} ha` : '—'}</td><td className="py-3 pr-2">{f.value.status}</td><td className="py-3 pr-2">{hasAgreement(f.value.name) ? 'Signed ✓' : 'Pending'}</td><td className="py-3 pr-2">{f.value.program}</td><td className="py-3 pr-2">{(() => { const c = satChecksFor(f.value.name)[0]?.value; return c ? `NDVI ${c.ndvi.toFixed(2)} • ${satHealthLabel(satHealthKey(c.ndvi))}` : 'No check'; })()}</td><td className="py-3 pr-2"><span className={addsBadge(f.value.adds_verified).className}>{addsBadge(f.value.adds_verified).label}</span>{f.value.adds_id && <span className="block text-[11px] font-semibold text-[#5A6E63] [overflow-wrap:anywhere]">ADDS: {f.value.adds_id}</span>}</td><td className="py-3">{pay ? pay.value.status : 'No payment'}</td></tr>; })}</tbody></table></div></div></div>}
              {hqTab === 'programs' && <div><section className="mt-4 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#F2C94C]">FEATURED PILOT • ACTIVE - PILOT</p><h2 className="mt-2 text-[20px] font-extrabold">{PILOT_PROGRAM_NAME}</h2><p className="mt-1 text-[14px] text-[#DCE9DF]">Rice and Cassava smallholder farmers 0.5 - 2 ha in Ikwuano LGA • Collection points across its 4 clans: Oboro, Ibere, Ariam/Usaka, Oloko</p><p className="mt-3 rounded-2xl bg-white/10 px-4 py-3 text-[14px] font-extrabold">Target: 100 hectares in Ikwuano first • {pilotCounterText}</p><p className="mt-2 text-[13px] text-[#DCE9DF]">Benefit: Verified inputs + guaranteed buyer + pay-as-you-harvest • Deadline: Pilot 90 days from launch</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => { setShowHqRollout(v => !v); setNotice(showHqRollout ? 'Rollout closed.' : 'Rollout - 17 LGAs: Ikwuano pilot first, then one LGA at a time.'); }} aria-expanded={showHqRollout} className="rounded-full bg-[#F2C94C] px-5 py-3 text-[14px] font-extrabold text-[#0E2E1F]">{showHqRollout ? 'Hide Rollout - 17 LGAs' : 'View Rollout - 17 LGAs'}</button><button onClick={() => { setAppTab('programs'); const rec = programRecords.find(r => r.value.name === PILOT_PROGRAM_NAME); if (rec) openProgramDetail(rec.id); window.scrollTo({ top: 0 }); }} className="rounded-full bg-white/15 px-5 py-3 text-[14px] font-extrabold">Open Pilot Detail</button></div></section>{showHqRollout && renderRollout()}<div className="mt-4 space-y-3">{hqPrograms.map(p => <article key={p.name} className="rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[18px] font-extrabold">{p.name}</h2><p className="mt-1 text-[13px] font-bold">Funnel: Sent {p.sent} → Delivered {p.delivered} → YES {p.yes} → Verified {p.verified} → Collected {p.collected} → Planted {p.planted} → Harvested {p.harvested} → Paid {p.paid}</p><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A]" style={{ width: `${Math.round(p.paid / Math.max(1, p.sent) * 100)}%` }} /></div><p className="mt-2 text-[13px]">Paid rate: {Math.round(p.paid / Math.max(1, p.sent) * 100)}% • Stock — Bags in Hall: {p.stockIn} • Given: {p.stockGiven} • Left: {p.stockLeft}</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => { setBleProgram(p.name); setBroadcastMsg(`Good morning. ${p.name} is available. Reply YES to confirm your visit.`); setBroadcastTab('send'); setAppTab('broadcast'); window.scrollTo({ top: 0 }); setNotice(`Broadcast ready for ${p.name} — send to farmers.`); }} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Send Broadcast</button><button onClick={() => { setHqTab('farmers'); window.scrollTo({ top: 0 }); setNotice(`Farmers for ${p.name} — use the HQ Farmers filters.`); }} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">View Farmers</button></div></article>)}</div><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Delivery Log</h2><div className="mt-3 space-y-2">{deliveries.map(d => <p key={d.id} className="rounded-2xl bg-[#F7FAF8] p-3 text-[13px]"><strong>{d.value.date || 'Today'}</strong> • {d.value.farmer} • {d.value.program} • {d.value.collected}/{d.value.expected} bags • {d.value.status} • Signature ✓ • Photo ✓</p>)}</div></section></div>}
              {hqTab === 'payments' && <div><section className="mt-4 rounded-[1.4rem] bg-[#0E2E1F] p-5 text-white card-shadow"><h2 className="text-[19px] font-extrabold">Payment Reconciliation</h2><p className="mt-2 text-[15px]">Aggregator Paid <strong>₦2,700,000</strong> → Farmers Paid <strong>₦2,565,000</strong> → FAaaS <strong>₦135,000</strong> → Unpaid <strong>₦0</strong></p><p className="mt-1 text-[13px] text-[#DCE9DF]">Green Harvest Ltd — 15 tons × ₦180/kg. Every split is 95% farmer / 5% FAaaS.</p><button onClick={() => { setHqTab('reports'); setHqReport('government'); window.scrollTo({ top: 0 }); }} className="mt-3 rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold text-[#0E2E1F]">Generate Report for Government</button></section><div className="mt-4 overflow-x-auto rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Aggregators</h2><table className="mt-3 w-full min-w-[760px] text-left text-[13px]"><thead><tr className="border-b"><th className="py-2 pr-2">Aggregator</th><th className="py-2 pr-2">Demand</th><th className="py-2 pr-2">Collected</th><th className="py-2 pr-2">Delivered</th><th className="py-2 pr-2">Paid to FAaaS</th><th className="py-2 pr-2">Paid to Farmers</th><th className="py-2 pr-2">Commission</th><th className="py-2">Status</th></tr></thead><tbody>{hqAggregatorsList.map((a, i) => <tr key={a.name} className={i % 2 ? 'bg-[#F7FAF8]' : ''}><td className="py-3 pr-2 font-extrabold">{a.name}</td><td className="py-3 pr-2">{a.demand}</td><td className="py-3 pr-2">{a.collected}</td><td className="py-3 pr-2">{a.delivered}</td><td className="py-3 pr-2">{fmt(a.paidToFaaas)}</td><td className="py-3 pr-2">{fmt(a.paidToFarmers)}</td><td className="py-3 pr-2">{fmt(a.commission)}</td><td className="py-3">{a.status === 'Pending' ? <button onClick={() => { setHqAggregatorsList(prev => prev.map(x => x.name === a.name ? { ...x, status: 'Paid ✓' } : x)); setAggregatorPaid(true); setNotice(`${a.name} marked Paid ✓ — Reconciliation updated: Farmers 95% • FAaaS 5% • Receipt SMS sent.`); }} className="rounded-full bg-[#1A7A4A] px-3 py-2 text-[12px] font-extrabold text-white">Mark Paid</button> : <span className="font-extrabold text-[#1A7A4A]">{a.status}</span>}</td></tr>)}</tbody></table></div><div className="mt-4 overflow-x-auto rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Per-Farmer Payments</h2><table className="mt-3 w-full min-w-[640px] text-left text-[13px]"><thead><tr className="border-b"><th className="py-2 pr-2">Farmer</th><th className="py-2 pr-2">Weight</th><th className="py-2 pr-2">Total</th><th className="py-2 pr-2">Farmer Share</th><th className="py-2 pr-2">Status</th><th className="py-2">Receipt SMS</th></tr></thead><tbody>{payments.map((p, i) => <tr key={p.id} className={i % 2 ? 'bg-[#F7FAF8]' : ''}><td className="py-3 pr-2 font-extrabold">{p.value.farmer}</td><td className="py-3 pr-2">{p.value.weight}kg</td><td className="py-3 pr-2">{fmt(p.value.total)}</td><td className="py-3 pr-2">{fmt(p.value.farmerShare)}</td><td className="py-3 pr-2">{p.value.status}</td><td className="py-3">{p.value.status === 'Paid' ? <button onClick={() => setNotice(`Receipt SMS re-sent to ${p.value.farmer} — ${fmt(p.value.farmerShare)} for ${p.value.weight}kg.`)} className="rounded-full bg-[#1A7A4A] px-3 py-2 text-[12px] font-extrabold text-white">Re-send Receipt ✓</button> : <button onClick={() => { setPayFarmer(p.value.farmer); setAppTab('payments'); window.scrollTo({ top: 0 }); setNotice(`Record payment for ${p.value.farmer}.`); }} className="rounded-full bg-[#F2C94C] px-3 py-2 text-[12px] font-extrabold">Record Payment</button>}</td></tr>)}</tbody></table></div></div>}
              {hqTab === 'verification' && <div><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Map Summary — Verified Farms</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Verified farmlands in Umudim — schematic summary, not a geographic map.</p><svg viewBox="0 0 400 300" className="mt-3 w-full rounded-xl border border-[#DCE9DF] bg-[#E8F2EB]" role="img" aria-label="Verified farms summary"><polygon points={adaezePoints.map(p => `${p.x},${p.y}`).join(' ')} fill="#1A7A4A" fillOpacity="0.4" stroke="#0E2E1F" strokeWidth="2" /><polygon points={chidiPoints.map(p => `${p.x},${p.y}`).join(' ')} fill="#2563EB" fillOpacity="0.4" stroke="#1E3A8A" strokeWidth="2" /><text x="90" y="140" fontSize="12" fontWeight="800">Adaeze • 1.5 ha</text><text x="295" y="90" fontSize="12" fontWeight="800">Chidi • 0.9 ha</text></svg><p className="mt-3 rounded-2xl bg-red-100 px-4 py-3 text-[14px] font-bold text-red-800">Overlaps flagged: 2 farms overlap — Needs review. Adaeze boundary and Chidi boundary are shown for HQ review.</p></section><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Proof Gallery</h2><p className="mt-1 text-[13px] font-bold text-[#1A7A4A]">Approved: {proofApprovedCount} • Flagged: {proofFlaggedCount} • Showing {filteredProof.length} of 6</p><label className="mt-3 flex items-center gap-2 rounded-2xl border border-[#DCE9DF] px-3 py-2"><Search size={18} className="text-[#5A6E63]" /><input value={proofSearch} onChange={e => setProofSearch(e.target.value)} placeholder="Search by farmer name" aria-label="Search proof gallery by farmer name" className="w-full outline-none" /></label><div className="mt-3 flex flex-wrap gap-2">{(['All', 'Photos', 'Signatures', 'Maps', 'Receipts'] as const).map(c => <button key={c} onClick={() => setProofFilter(c)} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${proofFilter === c ? 'bg-[#0E2E1F] text-white' : 'bg-[#E8F2EB]'}`}>{c}</button>)}</div><div className="mt-4 grid gap-3 sm:grid-cols-2">{filteredProof.map(p => <article key={p.id} className="overflow-hidden rounded-2xl bg-[#F7FAF8]"><button onClick={() => { setProofViewer(p.id); setProofFull(false); setProofFlagging(false); }} className="w-full text-left">{p.img ? <img src={p.img} alt={p.title} className="h-44 w-full object-cover" /> : <div className="grid h-44 place-items-center bg-[#0E2E1F] px-4 text-center text-white"><p className="font-display text-[26px] italic">{p.id === 'agreement' ? 'Sample Farmer 1 — Verbal ✓' : 'Receipt — 2 bags • Signed ✓'}</p><p className="mt-1 text-[12px] text-[#DCE9DF]">{p.id === 'agreement' ? 'Witness: Chiamaka Okafor • 9 Dec 10:14am' : 'Fertilizer Subsidy • Umudim Hall'}</p></div>}<span className="block p-4"><span className="block font-extrabold">{p.title}</span><span className="mt-1 block text-[13px] text-[#5A6E63]">{p.detail}</span><span className="mt-2 inline-block rounded-full bg-[#1A7A4A] px-2 py-1 text-[12px] font-bold text-white">{proofStatus[p.id]}</span>{proofDownloaded[p.id] && <span className="ml-1 inline-block rounded-full bg-[#F2C94C] px-2 py-1 text-[12px] font-bold">Downloaded ✓</span>}<span className="mt-2 block font-extrabold text-[#1A7A4A]">Tap to view →</span></span></button><div className="flex flex-wrap gap-2 px-4 pb-4"><button onClick={() => approveProof(p.id)} className="rounded-full bg-[#1A7A4A] px-3 py-2 text-[12px] font-extrabold text-white">Approve</button><button onClick={() => { setProofViewer(p.id); setProofFlagging(true); }} className="rounded-full bg-red-600 px-3 py-2 text-[12px] font-extrabold text-white">Flag</button><button onClick={() => downloadProof(p.id)} className="rounded-full bg-white px-3 py-2 text-[12px] font-extrabold card-shadow">Download</button></div></article>)}</div>{filteredProof.length === 0 && <p className="mt-3 rounded-2xl bg-[#F7FAF8] p-4 font-bold">No proof matches this search / filter.</p>}{proofFlaggedCount > 0 && <div className="mt-4 rounded-2xl bg-red-50 p-4"><p className="font-extrabold text-red-800">Flagged list — moved to review ({proofFlaggedCount})</p>{proofItems.filter(p => proofStatus[p.id]?.includes('Flagged')).map(p => <p key={p.id} className="mt-1 text-[13px] font-bold text-red-800">{p.title} — {proofStatus[p.id]}</p>)}</div>}</section><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Audit Trail — Who changed what, when</h2><div className="mt-3 space-y-2">{hqAudit.map(a => <p key={a.what} className="rounded-2xl bg-[#F7FAF8] p-3 text-[13px]"><strong>{a.who}</strong> {a.what} on {a.when}, {a.proof}</p>)}</div></section></div>}
              {hqTab === 'tasks' && <div><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">HQ — Assign a task to one agent</h2><p className="mt-1 text-[14px] text-[#5A6E63]">The task appears only for that agent.</p><label className="mt-3 block text-[13px] font-bold">Agent</label><select value={hqTaskAgent} onChange={e => setHqTaskAgent(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option value="">Choose an agent</option>{hqAgentsList.map(a => <option key={a.name} value={a.name}>{a.name} — {agentLocationLine(a)}</option>)}</select><label className="mt-3 block text-[13px] font-bold">Task title</label><input value={hqTaskTitle} onChange={e => setHqTaskTitle(e.target.value)} placeholder="Task for this agent" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><label className="mt-3 block text-[13px] font-bold">Detail</label><input value={hqTaskDetail} onChange={e => setHqTaskDetail(e.target.value)} placeholder="What should the agent do?" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><button onClick={createHqTaskForAgent} disabled={busy} className="mt-3 w-full rounded-full bg-[#1A7A4A] px-5 py-3.5 text-[14px] font-extrabold text-white disabled:opacity-60">{busy ? 'Assigning…' : 'Assign task to this agent'}</button></section><div className="mt-4 flex flex-wrap gap-2">{(['All', 'New Agents'] as const).map(f => <button key={f} onClick={() => setHqTasksFilter(f)} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${hqTasksFilter === f ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{f}</button>)}</div>{hqTasksFilter === 'New Agents' && <p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">For New Agents — starter tasks HQ created when each new agent joined.</p>}<div className="mt-4 space-y-3">{tasks.filter(t => hqTasksFilter === 'All' || !!t.value.isAuto).map(t => <article key={t.id} className="rounded-2xl bg-white p-4 card-shadow"><p className="font-extrabold [overflow-wrap:anywhere]">{t.value.title}</p><p className="mt-1 text-[13px] text-[#5A6E63]">{t.value.forAgent ? `For New Agent ${t.value.forAgent} • ` : ''}{t.value.community ? `${t.value.community} • ` : ''}{t.value.time} • {t.value.detail}</p><p className="mt-1 text-[13px] font-extrabold">{t.value.done ? 'Done' : 'Open'}</p>{t.value.title === 'Verify farmer in ADDS' && t.value.farmer && !t.value.done && <div className="mt-2 flex flex-wrap gap-2"><button onClick={() => markAddsStatus(t.value.farmer || '', 'Verified')} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Mark Verified</button><button onClick={() => markAddsStatus(t.value.farmer || '', 'Not found')} className="rounded-full bg-red-600 px-4 py-2.5 text-[13px] font-extrabold text-white">Mark Not Found</button></div>}{addsTaskId === t.id && <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-3 py-2 text-[13px] font-bold">Open ADDS task — check the ADDS ID and ward, then choose Verified or Not Found.</p>}</article>)}</div>{tasks.filter(t => hqTasksFilter === 'All' || !!t.value.isAuto).length === 0 && <p className="mt-3 rounded-2xl bg-white p-4 font-bold">No tasks for new agents yet.</p>}</div>}
              {hqTab === 'complaints' && <div><div className="mt-4 space-y-3">{complaints.map(c => <article key={c.id} className="rounded-2xl bg-white p-4 card-shadow"><p className="font-extrabold [overflow-wrap:anywhere]">#{c.value.ticket} — {c.value.description}</p><p className="mt-1 text-[13px] text-[#5A6E63]">Farmer {c.value.farmer} • Date {c.value.created} • Agent Assigned {c.value.assigned} • Status {c.value.status}</p><p className="mt-1 text-[13px]">Resolution: {c.value.status === 'Resolved' ? 'Resolved — farmer confirmed' : 'In progress — agent following up'} • Days Open: {c.value.status === 'Resolved' ? '2 days' : '1 day'}</p>{c.value.status !== 'Resolved' && <button onClick={() => resolveComplaint(c)} className="mt-2 rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Mark Resolved</button>}</article>)}</div><div className="mt-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">Example</p><p className="mt-1 text-[14px]">Adaeze — “Fertilizer bag torn” — Resolved in 2 days • Replacement bag delivered, signature captured.</p></div></div>}
              {hqTab === 'integrations' && <div><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">HQ INTEGRATIONS</p><h2 className="mt-1 text-[19px] font-extrabold">Zoho Bigin</h2><p className="mt-2"><span className={`inline-block rounded-full px-3 py-1.5 text-[13px] font-extrabold ${biginConnected ? 'bg-[#1A7A4A] text-white' : 'bg-[#FFF3C4] text-[#0E2E1F]'}`}>{biginConnected ? 'Connected' : 'Not connected'}</span></p><p className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold leading-relaxed">No — not yet. When a farmer or agent enters their details, they are saved here first (farmers / agents). You will only see them in Zoho Bigin after a configured bridge responds successfully. Until then every record shows Pending sync, never Sent to Bigin.</p><label className="mt-4 block text-[13px] font-bold">Bridge URL<input value={biginBridgeDraft} onChange={e => setBiginBridgeDraft(e.target.value)} placeholder="https://your-bridge.onrender.com" aria-label="Zoho Bigin Bridge URL" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><p className="mt-1 text-[12px] font-bold text-[#5A6E63] [overflow-wrap:anywhere]">{biginBridgeUrl ? `Saved Bridge URL: ${biginBridgeUrl}` : 'No Bridge URL saved.'} Keys stay on the bridge server, never in this app.</p><label className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[#F7FAF8] px-4 py-3"><span className="text-[14px] font-extrabold">Auto-send new farmers and agents to Bigin</span><input type="checkbox" checked={biginAutoSend} onChange={e => saveBiginSettings(biginBridgeDraft, e.target.checked)} aria-label="Auto-send to Zoho Bigin" className="h-6 w-6 shrink-0" /></label><p className="mt-1 text-[12px] font-bold text-[#5A6E63]">Auto-send only works after a successful bridge response. While Not connected, submissions still save here and stay Pending sync.</p><div className="mt-4 flex flex-wrap gap-2"><button onClick={() => saveBiginSettings(biginBridgeDraft, biginAutoSend)} disabled={busy || biginTesting} className="rounded-full bg-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save Bridge URL'}</button><button onClick={testBiginConnection} disabled={busy || biginTesting} className="rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{biginTesting ? 'Testing…' : 'Test Connection'}</button></div>{biginMsg && <p role="status" className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-bold leading-relaxed">{biginMsg}</p>}<div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-[#F7FAF8] p-4"><p className="text-[20px] font-extrabold">{farmers.filter(f => f.value.zoho_bigin_status !== 'Sent to Bigin').length}</p><p className="text-[12px] font-bold text-[#5A6E63]">Farmers Pending sync</p></div><div className="rounded-2xl bg-[#F7FAF8] p-4"><p className="text-[20px] font-extrabold">{hqAgentsList.filter(a => a.zoho_bigin_status !== 'Sent to Bigin').length}</p><p className="text-[12px] font-bold text-[#5A6E63]">Agents Pending sync</p></div></div><p className="mt-3 text-[13px] leading-relaxed text-[#5A6E63]">Each farmer and agent record in HQ Farmers / HQ Agents shows its own sync status. It changes to Sent to Bigin, with a timestamp, only after the bridge confirms success.</p></section></div>}
              {hqTab === 'settings' && <div><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">HQ Settings</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Change the Bot number once here. All Open in WhatsApp buttons across the app use this number.</p><label className="mt-4 block text-[13px] font-bold">FAaaS WhatsApp Bot Number</label>{!whatsappBotEditing ? <div className="mt-2 flex flex-wrap items-center gap-3"><p className="flex-1 rounded-xl border border-[#DCE9DF] bg-[#F7FAF8] px-3 py-3 text-[15px] font-extrabold [overflow-wrap:anywhere]">{whatsappBotNumber}</p><button onClick={() => { setWhatsappBotDraft(whatsappBotNumber); setWhatsappBotEditing(true); }} className="rounded-full bg-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold text-white">Edit</button><a href={waLink('TASKS')} target="_blank" rel="noopener" className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-[14px] font-extrabold text-white"><MessageSquare size={17} /> Test in WhatsApp</a></div> : <div className="mt-2"><input value={whatsappBotDraft} onChange={e => setWhatsappBotDraft(e.target.value)} placeholder="+234 800 000 0000" aria-label="FAaaS WhatsApp Bot Number" className="w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><p className="mt-2 text-[13px] text-[#5A6E63]">Use international format, e.g. +234 800 000 0000.</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={saveWhatsappBotNumber} disabled={busy} className="rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save Bot Number'}</button><button onClick={() => { setWhatsappBotDraft(whatsappBotNumber); setWhatsappBotEditing(false); }} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold">Cancel</button></div></div>}<p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[13px] font-bold">Saved number updates every Open in WhatsApp button — header, Home, WhatsApp Bot screen and landing page.</p></section><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Sentinel-2 Bridge</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Live satellite refresh goes through the server bridge action only. This app never calls the bridge directly from the browser, and it never invents NDVI.</p><label className="mt-4 block text-[13px] font-bold">Sentinel-2 Bridge URL</label>{!bridgeEditing ? <div className="mt-2 flex flex-wrap items-center gap-3"><p className="flex-1 rounded-xl border border-[#DCE9DF] bg-[#F7FAF8] px-3 py-3 text-[15px] font-extrabold [overflow-wrap:anywhere]">{bridgeUrl || 'No Bridge URL saved'}</p><button onClick={() => { setBridgeUrlDraft(bridgeUrl); setBridgeEditing(true); }} className="rounded-full bg-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold text-white">Edit</button></div> : <div className="mt-2"><input value={bridgeUrlDraft} onChange={e => setBridgeUrlDraft(e.target.value)} placeholder="https://your-bridge.onrender.com" aria-label="Sentinel-2 Bridge URL" className="w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><p className="mt-2 text-[13px] text-[#5A6E63]">Paste your Render bridge URL, e.g. https://your-bridge.onrender.com — no trailing slash. Keys stay in Render env, never in this app.</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={saveBridgeUrl} disabled={busy} className="rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save Bridge URL'}</button><button onClick={() => { setBridgeUrlDraft(bridgeUrl); setBridgeEditing(false); }} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold">Cancel</button></div></div>}{!bridgeEditing && <p className="mt-2 text-[13px] text-[#5A6E63]">Paste your Render bridge URL, e.g. https://your-bridge.onrender.com — no trailing slash. Keys stay in Render env, never in this app.</p>}{bridgeSaved && bridgeUrl && <p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">Bridge URL saved.</p>}<div className="mt-3 rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">Bridge setup</p><p className="mt-1 text-[14px] leading-relaxed">1. Deploy a small Render service that reads its Sentinel-2 key from Render env. 2. That service exposes POST /sentinel2/ndvi and accepts {'{lat, lon}'} only. 3. Paste its URL above. 4. Add lat/lon on each farm. 5. Tap Refresh from Satellite (Live) in a farm&apos;s Satellite Check. On success the server action auto-saves NDVI + cloud + date + health + source “Live — Sentinel-2 L2A”. On failure it shows the bridge error in plain words and keeps manual entry.</p></div></section><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Opportunities Bridge URL</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Same Render bridge as Sentinel-2 — App → Bridge → official sites. Leave blank to use last verified list.</p><p className="mt-3 rounded-xl border border-[#DCE9DF] bg-[#F7FAF8] px-3 py-3 text-[15px] font-extrabold [overflow-wrap:anywhere]">{bridgeUrl || 'No Bridge URL saved'}</p><button onClick={() => { setBridgeUrlDraft(bridgeUrl); setBridgeEditing(true); window.scrollTo({ top: 0 }); }} className="mt-3 rounded-full bg-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold text-white">Edit Bridge URL</button>{bridgeEditing && <div className="mt-3"><input value={bridgeUrlDraft} onChange={e => setBridgeUrlDraft(e.target.value)} placeholder="https://your-bridge.onrender.com" aria-label="Opportunities Bridge URL" className="w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><div className="mt-3 flex flex-wrap gap-2"><button onClick={saveBridgeUrl} disabled={busy} className="rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save Bridge URL'}</button><button onClick={() => setBridgeEditing(false)} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold">Cancel</button></div></div>}</section><section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h2 className="text-[19px] font-extrabold">Data model — farmer record</h2><p className="mt-2 text-[14px] leading-relaxed">Farmer records store: <code>afan_id text nullable</code> and <code>afan_verified boolean default false</code>.</p><p className="mt-2 text-[14px] leading-relaxed">AFAN ID is optional and independent from <code>adds_id</code> / <code>adds_verified</code>. Leaving it blank is valid. ADDS remains the primary verification for this programme.</p></section></div>}
              {hqTab === 'opportunities' && <div>
                <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-[19px] font-extrabold">Government Opportunities</h2><p className="mt-1 text-[14px] text-[#5A6E63]">Ministry of Agriculture + Bank of Agriculture + NADF. Last verified 2026-12-15.</p><p className="mt-1 text-[13px] font-bold">Last synced: {oppLastSyncAttempt || 'Not synced yet'}{oppLastSyncAttempt ? ' • Updated just now after sync' : ''}</p></div><button onClick={syncOpportunities} disabled={oppSyncing || busy} className="rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{oppSyncing ? 'Syncing…' : 'Sync Now'}</button></div>
                <div className="mt-3 rounded-2xl bg-[#F7FAF8] p-3"><p className="text-[13px] font-bold">Bridge URL (same as Sentinel-2)</p><p className="mt-1 text-[14px] [overflow-wrap:anywhere]">{bridgeUrl || 'No Bridge URL saved — leave blank to use last verified list.'}</p><button onClick={() => { setHqTab('settings'); window.scrollTo({ top: 0 }); }} className="mt-2 rounded-full bg-[#0E2E1F] px-4 py-2.5 text-[13px] font-extrabold text-white">Edit Bridge URL in Settings</button></div>
                {oppSyncMsg && <p role="status" className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">{oppSyncMsg}</p>}
                <p className="mt-3 text-[13px] text-[#5A6E63]">App → Bridge → official sites. The app never calls agriculture.gov.ng / boanig.com directly.</p></section>
                <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => { setOppEditingId(null); setOppForm({ title: '', source: 'BOA', sourceShort: 'BOA', type: '', value: '', crops: ['Rice'], eligibility: '', deadlineLabel: 'Rolling', applyVia: 'via FAC', requirements: ['NIN', 'BVN'], officialUrl: '', status: 'Open', lastVerified: '2026-12-15', nextSteps: ['Verify NIN + BVN', 'Confirm FAC registration'], isPublished: false, createdAt: todayISO(), syncedAt: todayISO() }); setOppFormOpen(true); window.scrollTo({ top: 0 }); }} className="rounded-full bg-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold text-white">+ Add Opportunity</button><button onClick={() => setOppShowArchived(v => !v)} className="rounded-full bg-white px-4 py-3 text-[13px] font-extrabold card-shadow">{oppShowArchived ? 'Hide archived' : 'Show archived'}</button></div>
                {oppFormOpen && <form onSubmit={saveOpportunity} className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><h3 className="text-[18px] font-extrabold">{oppEditingId ? 'Edit Opportunity' : 'Add Opportunity'}</h3>
                <label className="mt-3 block text-[13px] font-bold">Title<input value={oppForm.title} onChange={e => setOppForm({ ...oppForm, title: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                <div className="grid gap-3 sm:grid-cols-3"><label className="mt-3 block text-[13px] font-bold">Source<select value={oppForm.source} onChange={e => setOppForm({ ...oppForm, source: e.target.value as any })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Ministry</option><option>BOA</option><option>NADF</option></select></label><label className="mt-3 block text-[13px] font-bold">Source label<input value={oppForm.sourceShort} onChange={e => setOppForm({ ...oppForm, sourceShort: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Status<select value={oppForm.status} onChange={e => setOppForm({ ...oppForm, status: e.target.value as any })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Open</option><option>Watch</option><option>Closed</option></select></label></div>
                <div className="grid gap-3 sm:grid-cols-2"><label className="mt-3 block text-[13px] font-bold">Type<input value={oppForm.type} onChange={e => setOppForm({ ...oppForm, type: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Value<input value={oppForm.value} onChange={e => setOppForm({ ...oppForm, value: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label></div>
                <p className="mt-3 text-[13px] font-bold">Crops</p><div className="mt-1 flex flex-wrap gap-2">{OPP_CROPS.map(c => <button type="button" key={c} onClick={() => setOppForm({ ...oppForm, crops: oppForm.crops.includes(c) ? oppForm.crops.filter(x => x !== c) : [...oppForm.crops, c] })} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${oppForm.crops.includes(c) ? 'bg-[#1A7A4A] text-white' : 'bg-[#F7FAF8]'}`}>{c}</button>)}</div>
                <label className="mt-3 block text-[13px] font-bold">Eligibility<textarea value={oppForm.eligibility} onChange={e => setOppForm({ ...oppForm, eligibility: e.target.value })} rows={2} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                <div className="grid gap-3 sm:grid-cols-2"><label className="mt-3 block text-[13px] font-bold">Deadline label<input value={oppForm.deadlineLabel} onChange={e => setOppForm({ ...oppForm, deadlineLabel: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Apply via<input value={oppForm.applyVia} onChange={e => setOppForm({ ...oppForm, applyVia: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label></div>
                <label className="mt-3 block text-[13px] font-bold">Official URL / reference (text)<input value={oppForm.officialUrl} onChange={e => setOppForm({ ...oppForm, officialUrl: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                <label className="mt-3 block text-[13px] font-bold">Requirements (one per line)<textarea value={oppForm.requirements.join('\n')} onChange={e => setOppForm({ ...oppForm, requirements: e.target.value.split('\n') })} rows={3} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                <label className="mt-3 block text-[13px] font-bold">Next steps (one per line)<textarea value={oppForm.nextSteps.join('\n')} onChange={e => setOppForm({ ...oppForm, nextSteps: e.target.value.split('\n') })} rows={4} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                <div className="mt-4 flex flex-wrap gap-2"><button disabled={busy} className="rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save Opportunity'}</button><button type="button" onClick={() => { setOppFormOpen(false); setOppEditingId(null); }} className="rounded-full border-2 border-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold">Cancel</button></div></form>}
                <div className="mt-4 grid gap-2"><label className="block text-[13px] font-bold">Search<input value={oppSearch} onChange={e => setOppSearch(e.target.value)} placeholder="Search opportunities" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><div className="flex flex-wrap gap-2">{(['All', 'Ministry', 'BOA', 'NADF'] as const).map(s => <button key={s} onClick={() => setOppSourceFilter(s)} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${oppSourceFilter === s ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{s}</button>)}{(['All', 'Open', 'Watch', 'Closed'] as const).map(s => <button key={s} onClick={() => setOppStatusFilter(s)} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${oppStatusFilter === s ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{s}</button>)}</div><div className="flex flex-wrap gap-2"><select value={oppTypeFilter} onChange={e => setOppTypeFilter(e.target.value)} className="rounded-full border border-[#DCE9DF] bg-white px-3 py-3 text-[13px] font-extrabold"><option value="All">All types</option>{oppTypeOptions.map(t => <option key={t}>{t}</option>)}</select><select value={oppCropFilter} onChange={e => setOppCropFilter(e.target.value)} className="rounded-full border border-[#DCE9DF] bg-white px-3 py-3 text-[13px] font-extrabold"><option value="All">All crops</option>{OPP_CROPS.map(c => <option key={c}>{c}</option>)}</select></div></div>
                <div className="mt-4 space-y-3">{opportunities.filter(o => (oppShowArchived || !o.value.archived) && (oppSourceFilter === 'All' || o.value.source === oppSourceFilter) && (oppStatusFilter === 'All' || o.value.status === oppStatusFilter) && (oppTypeFilter === 'All' || o.value.type === oppTypeFilter) && (oppCropFilter === 'All' || o.value.crops.includes(oppCropFilter)) && (!oppSearch.trim() || o.value.title.toLowerCase().includes(oppSearch.trim().toLowerCase()))).map(o => { const elig = oppEligibleFarmers(o.value); const ot = oppTasksFor(o.id); const done = ot.filter(t => t.value.done).length; return <article key={o.id} className="rounded-2xl bg-white p-4 card-shadow"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><p className="font-extrabold [overflow-wrap:anywhere]">{o.value.title}</p><p className="mt-1 text-[13px] text-[#5A6E63]">{o.value.sourceShort} • {o.value.type} • {o.value.value}</p><p className="mt-1 text-[13px]">Crops: {o.value.crops.join(', ')} • Deadline: {o.value.deadlineLabel} • Apply: {o.value.applyVia}</p></div><span className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-extrabold ${o.value.status === 'Open' ? 'bg-[#1A7A4A] text-white' : o.value.status === 'Watch' ? 'bg-[#FFF3C4] text-[#0E2E1F]' : 'bg-[#E8F2EB] text-[#5A6E63]'}`}>{o.value.status}{o.value.archived ? ' • Archived' : ''}</span></div><p className="mt-2 text-[13px] font-bold">Eligible farmers: {elig.length} • Tasks: {done}/{ot.length} done • {o.value.isPublished ? 'Published' : 'Not published'}</p><div className="mt-2 flex flex-wrap gap-2"><button onClick={() => setOppDetailId(oppDetailId === o.id ? null : o.id)} className="rounded-full bg-[#E8F2EB] px-4 py-2.5 text-[13px] font-extrabold">{oppDetailId === o.id ? 'Hide details' : 'View details'}</button>{o.value.isPublished ? <button onClick={() => setOpportunityPublished(o, false)} className="rounded-full bg-[#FFF3C4] px-4 py-2.5 text-[13px] font-extrabold">Unpublish</button> : <button onClick={() => setOpportunityPublished(o, true)} disabled={busy} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white disabled:opacity-60">Publish to Agents</button>}<button onClick={() => openOppEdit(o)} className="rounded-full border-2 border-[#0E2E1F] px-4 py-2.5 text-[13px] font-extrabold">Edit</button>{!o.value.archived && <button onClick={() => archiveOpportunity(o)} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Archive</button>}</div>{oppDetailId === o.id && <div className="mt-3 rounded-2xl bg-[#F7FAF8] p-3 text-[14px]"><p className="font-extrabold">Eligibility</p><p className="mt-1">{o.value.eligibility}</p>{o.value.status === 'Watch' && <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-3 py-2 font-bold">Watch — prepare only. Do NOT promise Abia bags yet.</p>}<p className="mt-3 font-extrabold">Requirements</p><p className="mt-1">{o.value.requirements.join(' • ')}</p><p className="mt-3 font-extrabold">Official link (text)</p><p className="mt-1 [overflow-wrap:anywhere]">{o.value.officialUrl}</p><p className="mt-3 font-extrabold">Next steps</p>{o.value.nextSteps.map((s, i) => <p key={i} className="mt-1">{i + 1}. {s}</p>)}<p className="mt-2 text-[13px] text-[#5A6E63]">Last verified: {o.value.lastVerified} • Synced: {o.value.syncedAt}</p></div>}</article>; })}</div>
              </div>}
              {hqTab === 'reports' && <div><div className="mt-4 flex flex-wrap gap-2"><span className="text-[13px] font-bold">Date range:</span>{['Last 7 days', 'Last 30 days', 'Season'].map(r => <button key={r} onClick={() => setHqRange(r)} className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold ${hqRange === r ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{r}</button>)}</div><div className="mt-3 grid gap-3 sm:grid-cols-2"><button onClick={() => setHqReport('government')} className="rounded-[1.4rem] bg-[#1A7A4A] p-5 text-left text-white card-shadow"><p className="font-extrabold">Generate Government Report (PDF)</p><p className="mt-1 text-[14px] text-[#DCE9DF]">One-page report with KPIs, funnel, map, proof photos, signatures.</p><p className="mt-2 font-extrabold">Generate →</p></button><button onClick={() => setHqReport('investor')} className="rounded-[1.4rem] bg-[#0E2E1F] p-5 text-left text-white card-shadow"><p className="font-extrabold">Generate Investor Report</p><p className="mt-1 text-[14px] text-[#DCE9DF]">Runway, cost per farmer, revenue.</p><p className="mt-2 font-extrabold">Generate →</p></button></div>{hqReport === 'government' && <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">GOVERNMENT REPORT PREVIEW • {hqRange.toUpperCase()}</p><h2 className="mt-2 text-[20px] font-extrabold">FAaaS Delivery Report — {hqRange}</h2><p className="mt-2 text-[14px]">Farmers: 248 (Active 214) • Farmland Verified: 342.5 ha • Programs Active: 4 • Delivered: 1,842 bags • Harvest: 184 tons • Paid to Farmers: ₦28,450,000 • FAaaS Commission: ₦1,497,368</p><p className="mt-2 text-[14px]">Funnel: Sent 248 → Delivered 232 → YES 196 → Verified 178 → Collected 164 → Paid 96 (Fertilizer Subsidy 2026)</p><p className="mt-2 text-[14px]">Map: Verified farms shown in Verification tab • Proof photos: Farm + delivery signatures on file • Agreement signatures: Adaeze (Verbal), Obinna (Written)</p><p className="mt-3 rounded-2xl bg-[#E8F2EB] p-3 text-[13px] font-bold">Report prepared for Government — KPIs, funnel, map, proof photos and signatures included.</p><button onClick={() => setNotice('Government Report downloaded ✓ — PDF prepared for the selected date range.')} className="mt-3 rounded-full bg-[#1A7A4A] px-4 py-3 text-[13px] font-extrabold text-white">Download / Share Report</button></section>}{hqReport === 'investor' && <section className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow"><p className="text-[12px] font-extrabold tracking-widest text-[#1A7A4A]">INVESTOR REPORT PREVIEW • {hqRange.toUpperCase()}</p><h2 className="mt-2 text-[20px] font-extrabold">FAaaS Investor Report — {hqRange}</h2><p className="mt-2 text-[14px]">Revenue (FAaaS commission): ₦1,497,368 • Paid to Farmers: ₦28,450,000 • Farmers: 248 • Cost per farmer: ₦6,040 (HQ operating cost / farmers) • Runway: 18 months at current burn • Growth: ↑ 12% farmers this period</p><p className="mt-2 text-[14px]">Model: FAaaS earns 5% only on delivered harvest. No farmer pays to join.</p><button onClick={() => setNotice('Investor Report downloaded ✓ — prepared for the selected date range.')} className="mt-3 rounded-full bg-[#0E2E1F] px-4 py-3 text-[13px] font-extrabold text-white">Download / Share Report</button></section>}</div>}
            </div>
          )}

          {appTab === 'faq' && (
            <div><h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">FAQ</h1>
              <label className="mt-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 card-shadow"><Search size={18} className="text-[#5A6E63]" /><input value={faqSearch} onChange={e => setFaqSearch(e.target.value)} placeholder="Search FAQ" className="w-full outline-none" aria-label="Search FAQ" /></label>
              <div className="mt-3 flex flex-wrap gap-2">{['All', 'Farmers', 'Technology', 'Payments', 'Replies'].map(c => <button key={c} onClick={() => setFaqFilter(c)} className={`rounded-full px-4 py-2.5 text-[14px] font-extrabold ${faqFilter === c ? 'bg-[#0E2E1F] text-white' : 'bg-white'}`}>{c}</button>)}</div>
              <div className="mt-4 space-y-3">{filteredFaq.map((f, i) => <div key={f.q} className="overflow-hidden rounded-2xl bg-white card-shadow"><button onClick={() => setOpenAppFaq(openAppFaq === i ? -1 : i)} aria-expanded={openAppFaq === i} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-extrabold">{f.q}<ChevronDown className={`shrink-0 transition-transform ${openAppFaq === i ? 'rotate-180' : ''}`} /></button>{openAppFaq === i && <p className="px-5 pb-4 leading-relaxed text-[#5A6E63]">{f.a}</p>}</div>)}{filteredFaq.length === 0 && <p className="rounded-2xl bg-white p-4 font-bold">No questions match.</p>}</div>
            </div>
          )}

          {appTab === 'add' && (
            <div><h1 className="font-display text-[clamp(1.9rem,5vw,2.8rem)] font-semibold">Add Farmer — Onboarding</h1>{wizard.program === PILOT_PROGRAM_NAME && <><p className="mt-2 text-[18px] font-extrabold text-[#0E2E1F]">Join as a Farmer - ABIA Rice + Cassava Pilot</p><p className="mt-1 text-[15px] font-bold text-[#1A7A4A]">For Rice and Cassava farmers in 17 LGA, Abia state</p></>}<p className="mt-1 text-[15px] text-[#5A6E63]">One flow: Step 1 Details → Step 2 Farm + Verification → Step 3 Review → Step 4 Agreement → Farmer Active. Saved farmers appear in Farmers and Broadcast recipients.</p><div className="mt-4 rounded-2xl bg-white p-4 card-shadow"><div className="flex justify-between text-[13px] font-extrabold"><span>{wizard.program === PILOT_PROGRAM_NAME && wizardStep === 3 ? 'Step 3 of 4 - Your Rice + Cassava Farm' : `Step ${wizardStep} of 4`}</span><span>{wizard.program === PILOT_PROGRAM_NAME ? (wizardStep === 1 ? 'Details' : wizardStep === 2 ? 'Farm + Verification' : wizardStep === 3 ? 'Your Rice + Cassava Farm' : 'Review') : (wizardStep === 1 ? 'Details' : wizardStep === 2 ? 'Farm + Verification' : wizardStep === 3 ? 'Review' : 'Agreement')}</span></div><div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E8F2EB]"><div className="h-full bg-[#1A7A4A] transition-all" style={{ width: `${wizardStep === 1 ? 25 : wizardStep === 2 ? 50 : wizardStep === 3 ? 75 : 100}%` }} /></div><p className="mt-2 text-[13px] font-bold text-[#5A6E63]">{wizard.program === PILOT_PROGRAM_NAME && wizardStep === 3 ? 'Step 3 of 4 - Your Rice + Cassava Farm' : `${wizardStep}/4 — ${wizardStep === 1 ? 'Step 1 Details' : wizardStep === 2 ? 'Step 2 Farm + Verification' : wizardStep === 3 ? (wizard.program === PILOT_PROGRAM_NAME ? 'Step 3 - Your Rice + Cassava Farm' : 'Step 3 Review') : (wizard.program === PILOT_PROGRAM_NAME ? 'Step 4 - Review' : 'Step 4 Agreement')}`} {wizardFarmerId ? '• Continuing an existing farmer' : ''}</p></div>
              <form onSubmit={(e) => { e.preventDefault(); if (wizardStep < 4) wizardNext(); else completeWizardOnboarding(); }} className="mt-4 rounded-[1.4rem] bg-white p-5 card-shadow">
                {wizardStep === 1 && <h2 className="text-[19px] font-extrabold">Step 1 — Details</h2>}
                {wizardStep === 2 && <h2 className="text-[19px] font-extrabold">Step 2 — Farm + Verification</h2>}
                {wizardStep === 3 && <h2 className="text-[19px] font-extrabold">{wizard.program === PILOT_PROGRAM_NAME ? 'Step 3 - Your Rice + Cassava Farm' : 'Step 3 — Review + Verify Farmland'}</h2>}
                {wizardStep === 4 && <h2 className="text-[19px] font-extrabold">{wizard.program === PILOT_PROGRAM_NAME ? 'Step 4 - Review' : 'Step 4 — Agreement'}</h2>}
                {wizardStep === 3 && wizard.program === PILOT_PROGRAM_NAME && <p className="mt-1 text-[14px] text-[#5A6E63]">Tell us about your rice and cassava farm in Ikwuano LGA. Only rice and cassava - nothing else.</p>}
                {wizardStep === 3 && wizard.program !== PILOT_PROGRAM_NAME && <div className="mb-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">Review — check before agreement</p><p className="mt-1 text-[14px]">Farmer: <strong>{wizard.name || '—'}</strong> • Phone: {wizard.phone || '—'} • {locationLine(wizard)} • Crop: {wizard.crop} • Program: {wizard.program}</p><p className="mt-1 text-[14px]">ID: {wizard.idType} {wizard.idNumber || '—'} • Confirmer: {wizard.confirmer || '—'}</p><p className="mt-1 text-[14px]">Farm: {wizardWalkFinished ? `${wizardMeasuredHa.toFixed(1)} ha measured` : 'Boundary not finished'} • Claimed: {wizard.claimedHa} ha • Land: {wizard.landType} • {wizard.landlord || 'No landlord recorded'} • {wizard.tenure}</p><p className="mt-1 text-[14px]">Crop check: {wizard.crop} • Planting: {wizard.plantingDate}</p><p className="mt-1 text-[14px]">Farm pin: {parseLatLon(wizard.latitude) && parseLatLon(wizard.longitude) ? `lat ${wizard.latitude}, lon ${wizard.longitude}` : 'No pin yet — add lat/lon to enable live refresh'}</p></div>}
                {wizardStep === 4 && <div>
                  {wizard.program === PILOT_PROGRAM_NAME && <div className="mb-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">Review — Rice + Cassava answers only</p><p className="mt-1 text-[14px]">Farmer: <strong>{wizard.name || '—'}</strong> • Phone: {wizard.phone || '—'} • {locationLine(wizard)} • Program: {wizard.program}</p><p className="mt-1 text-[14px]">What do you grow: <strong>{wizard.pilotGrow}</strong></p>{wizard.pilotGrow !== 'Cassava only' && <p className="mt-1 text-[14px]">Your Rice Farm: {wizard.riceSize} ha • {wizard.riceVariety} • {wizard.riceFieldType} • Last rice harvest: {wizard.riceHarvest} bags</p>}{wizard.pilotGrow !== 'Rice only' && <p className="mt-1 text-[14px]">Your Cassava Farm: {wizard.cassavaSize} ha • {wizard.cassavaVariety} • Stems: {wizard.cassavaStemsSource} • Last cassava harvest: {wizard.cassavaHarvest} bags / tonnes</p>}<p className="mt-1 text-[14px]">Water in dry season: {wizard.drySeasonWater}</p><p className="mt-1 text-[14px]">Needs from FAaaS: {wizard.pilotNeeds.length ? wizard.pilotNeeds.join(', ') : '—'}</p><p className="mt-1 text-[14px]">Pilot agreement: {wizard.pilotAgreementAgreed ? 'Agreed ✓' : 'Not yet agreed'} • Signature type: {agreementMethod}</p></div>}
                  <div className="rounded-2xl bg-[#0E2E1F] p-4 text-white"><p className="font-extrabold">FAaaS — Farmer Agreement</p><p className="mt-1 text-[15px]">Agreement between FAaaS and {wizard.name || 'farmer'}</p><p className="mt-1 text-[13px] text-[#DCE9DF]">Date: 9 Dec, 10:14am • Agent Name: Chiamaka Okafor</p></div>
                  <p className="mt-3 text-[13px] font-bold">Agreement language: {agreementLang} (from Step 1 Language)</p>
                  {agreementLang !== 'English' && <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">Igbo / Pidgin preview — full agreement below is in {agreementLang}. Switch to English to compare.</p>}
                  {wizard.program === PILOT_PROGRAM_NAME ? <div className="mt-3 rounded-2xl bg-[#E8F2EB] p-4"><p className="text-[16px] font-extrabold">Ikwuano Rice + Cassava Pilot Agreement</p><p className="mt-1 text-[16px] leading-relaxed">Ikwuano Rice + Cassava Pilot Agreement: I agree to plant within 7 days of receiving inputs, send a farm photo, and deliver my harvest to the Ikwuano collection point. I will pay small from my harvest after I sell. I understand this pilot is for rice and cassava in Ikwuano LGA only.</p><p className="mt-3 text-[14px] font-bold">Pilot agreement: {wizard.pilotAgreementAgreed ? 'Agreed ✓ (Step 3)' : 'Not yet agreed — go back to Step 3'}</p></div> : <div className="mt-3 space-y-4">{AGREEMENT_CLAUSES[agreementLang].map(c => <div key={c.title}><p className="text-[16px] font-extrabold">{c.title}</p><p className="mt-1 text-[16px] leading-relaxed">{c.body}</p></div>)}</div>}
                  <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-[#DCE9DF] bg-[#F7FAF8] p-4"><input type="checkbox" checked={agreementReadAloud} onChange={e => setAgreementReadAloud(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#1A7A4A]" /><span className="text-[15px] font-bold">Agent read this agreement aloud to farmer in their language</span></label>
                  <p className="mt-5 font-extrabold">Signature Options — choose one, all valid</p>
                  <div className="mt-2 grid gap-3">
                    <label className={`cursor-pointer rounded-2xl border-2 p-4 ${agreementMethod === 'Written' ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><span className="flex items-center gap-2"><input type="radio" name="agreementMethod" checked={agreementMethod === 'Written'} onChange={() => setAgreementMethod('Written')} /><strong>Option A — Written Signature</strong></span>{agreementMethod === 'Written' && <span className="mt-3 block"><button type="button" onClick={() => setAgreementSignature(!agreementSignature)} className="w-full rounded-full bg-[#0E2E1F] px-4 py-3 text-[14px] font-extrabold text-white">{agreementSignature ? 'Signature captured ✓ — tap to clear' : 'Sign on screen'}</button>{agreementSignature && <span className="mt-2 block rounded-xl border-2 border-dashed border-[#1A7A4A] bg-white p-4 text-center font-display text-[28px] italic">{agreementTypedName || wizard.name || 'Signed'}</span>}</span>}</label>
                    <label className={`cursor-pointer rounded-2xl border-2 p-4 ${agreementMethod === 'Thumbprint' ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><span className="flex items-center gap-2"><input type="radio" name="agreementMethod" checked={agreementMethod === 'Thumbprint'} onChange={() => setAgreementMethod('Thumbprint')} /><strong>Option B — Thumbprint</strong></span>{agreementMethod === 'Thumbprint' && <span className="mt-3 block"><button type="button" onClick={() => setAgreementThumb(true)} className="w-full rounded-full bg-[#0E2E1F] px-4 py-3 text-[14px] font-extrabold text-white">Capture Thumbprint</button>{agreementThumb && <span className="mt-2 block rounded-xl bg-white p-4 text-center"><span className="text-[40px]">👍</span><span className="block text-[14px] font-bold">Thumbprint captured ✓</span><span className="block text-[12px] text-[#5A6E63]">Thumbprint saved with this agreement</span></span>}</span>}</label>
                    <label className={`cursor-pointer rounded-2xl border-2 p-4 ${agreementMethod === 'Verbal' ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><span className="flex items-center gap-2"><input type="radio" name="agreementMethod" checked={agreementMethod === 'Verbal'} onChange={() => setAgreementMethod('Verbal')} /><strong>Option C — Verbal Agreement</strong></span>{agreementMethod === 'Verbal' && <span className="mt-3 block"><button type="button" onClick={() => setAgreementVerbal(true)} className="w-full rounded-full bg-[#0E2E1F] px-4 py-3 text-[14px] font-extrabold text-white">Record Verbal YES</button>{agreementVerbal && <span className="mt-2 block rounded-xl bg-white p-4 text-[14px] font-bold">Verbal agreement recorded: Farmer said &apos;I agree&apos; on 9 Dec, 10:14am, Witness: Chiamaka <span className="mt-1 block text-[13px] font-semibold text-[#5A6E63]">Audio note saved with this agreement.</span></span>}</span>}</label>
                  </div>
                  <label className="mt-4 block text-[13px] font-bold">Type farmer name (for signature)</label><input value={agreementTypedName} onChange={e => setAgreementTypedName(e.target.value)} placeholder="Type farmer full name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />
                  <div className="mt-4 rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">Witness</p><label className="mt-2 block text-[13px] font-bold">Agent Name</label><input value={agreementWitness} onChange={e => setAgreementWitness(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><p className="mt-2 text-[14px]">Agent Signature: <strong>Chiamaka Okafor ✓</strong> • Date auto-filled: <strong>9 Dec, 10:14am</strong></p></div>
                </div>}
                {wizardStep === 1 && <div><div className="mb-4"><p className="text-[16px] font-extrabold">Where is your farm? Start with your State</p><div className="mt-2"><LocationSelects value={wizard} onChange={(patch) => setWizard({ ...wizard, ...patch })} onJoinWaitlist={joinWaitlistForLga} /></div></div><div className="mb-4 rounded-2xl border-2 border-[#1A7A4A] bg-[#E8F2EB] p-4"><p className="text-[16px] font-extrabold">Agent</p><p className="mt-1 text-[13px] font-bold text-[#5A6E63]">{(agentMode && joinedAgent && wizardFarmerId === null) ? 'Locked — this farmer will register under you.' : 'Choose the agent who registered this farmer. Leave both empty for HQ / Unassigned.'}</p>{(agentMode && joinedAgent && wizardFarmerId === null) ? <div><label className="mt-3 block text-[13px] font-bold">Agent Name</label><input value={joinedAgent.name} readOnly aria-label="Agent Name (locked)" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /><label className="mt-3 block text-[13px] font-bold">Agent ID</label><input value={joinedAgent.agentId || ''} readOnly aria-label="Agent ID (locked)" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3 text-[18px] font-extrabold tracking-wide" /></div> : <div><label className="mt-3 block text-[13px] font-bold">Agent Name</label>{!wizardAgentCustom ? <select value={agentOptions().some(o => o.name === wizard.agentName && o.code === (wizard.agentId || '').toUpperCase()) ? (wizard.agentId || '').toUpperCase() : (wizard.agentName ? '__custom__' : '')} onChange={e => { const v = e.target.value; if (v === '') { setWizard({ ...wizard, agentName: '', agentId: '' }); setWizardAgentCustom(false); } else if (v === '__custom__') { setWizardAgentCustom(true); } else { const o = agentOptions().find(x => x.code === v); if (o) { setWizard({ ...wizard, agentName: o.name, agentId: o.code }); setWizardAgentCustom(false); } } }} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option value="">No agent — HQ / Unassigned</option>{agentOptions().map(o => <option key={o.code} value={o.code}>{o.name} — {o.code}</option>)}<option value="__custom__">Type a different name…</option></select> : <input value={wizard.agentName} onChange={e => setWizard({ ...wizard, agentName: e.target.value })} placeholder="Type agent full name" aria-label="Agent Name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" />} {wizardAgentCustom && <button type="button" onClick={() => { setWizardAgentCustom(false); setWizard({ ...wizard, agentName: '', agentId: '' }); }} className="mt-2 text-[13px] font-extrabold text-[#1A7A4A]">Back to agent list</button>}<label className="mt-3 block text-[13px] font-bold">Agent ID</label><input value={wizard.agentId} onChange={e => setWizard({ ...wizard, agentId: e.target.value.toUpperCase() })} placeholder="e.g. FA-AG-IK-001" aria-label="Agent ID" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3 text-[18px] font-extrabold tracking-wide" />{(wizard.agentName.trim() || wizard.agentId.trim()) ? (findAgentByPair(agentOptions(), wizard.agentName, wizard.agentId) ? <p className="mt-2 rounded-xl bg-white px-3 py-2 text-[13px] font-extrabold text-[#1A7A4A]">Matched: {wizard.agentName} ({(wizard.agentId || '').toUpperCase()}) ✓</p> : <p className="mt-2 rounded-xl bg-red-100 px-3 py-2 text-[13px] font-extrabold text-red-800">No agent found with that name and ID. Check the ID with the agent and try again.</p>) : <p className="mt-2 text-[13px] font-bold text-[#5A6E63]">Leave both empty to save as HQ / Unassigned.</p>}</div>}</div><label className="block text-[13px] font-bold">Full Name</label><input value={wizard.name} onChange={e => setWizard({ ...wizard, name: e.target.value })} placeholder="Enter full name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><label className="mt-3 block text-[13px] font-bold">Phone</label><input value={wizard.phone} onChange={e => setWizard({ ...wizard, phone: e.target.value })} placeholder="+15550000001" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><LocationGuide />{(wizard.lga && wizard.lga !== 'Ikwuano') && <button type="button" onClick={joinWaitlistForLga} className="mt-3 w-full rounded-full bg-[#1A7A4A] px-5 py-3 text-[14px] font-extrabold text-white">Join Waitlist for My LGA</button>}<div className="mt-5 rounded-2xl border-2 border-[#DCE9DF] p-4"><p className="text-[16px] font-extrabold">Abia ADDS</p><p className="mt-1 text-[14px] leading-relaxed">Are you registered on Abia ADDS? Abia ADDS is the state government&apos;s list of real farmers.</p><div className="mt-3 grid gap-2">{(['Yes, I am registered', 'No, not yet', 'Not sure'] as const).map(opt => { const val = opt === 'Yes, I am registered' ? 'Yes' : opt === 'No, not yet' ? 'No' : 'Not sure'; return <label key={opt} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${wizard.adds_registered === val ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><input type="radio" name="adds_registered" checked={wizard.adds_registered === val} onChange={() => setWizard({ ...wizard, adds_registered: val, adds_verified: val === 'No' ? 'Not registered' : val === 'Not sure' ? 'Pending' : (wizard.adds_verified === 'Not registered' ? 'Pending' : wizard.adds_verified) })} /> {opt}</label>; })}</div>{wizard.adds_registered === 'Yes' && <div><label className="mt-3 block text-[13px] font-bold">ADDS ID<input value={wizard.adds_id} onChange={e => setWizard({ ...wizard, adds_id: e.target.value })} placeholder="e.g. ADDS-..." className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><p className="mt-2 rounded-2xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-bold">Ward from above will be checked in ADDS.</p><p className="mt-2 rounded-2xl bg-[#E8F2EB] px-3 py-2 text-[13px] font-bold">Agent will verify this ID in ADDS.</p></div>}{wizard.adds_registered === 'No' && <p className="mt-3 rounded-2xl bg-[#FFF3C4] px-3 py-2 text-[13px] font-bold">Agent can help you register on ADDS after FAaaS onboarding. You can still join FAaaS now.</p>}{wizard.adds_registered === 'Not sure' && <p className="mt-3 rounded-2xl bg-[#FFF3C4] px-3 py-2 text-[13px] font-bold">Agent will check with you and help confirm.</p>}<label className="mt-3 block text-[13px] font-bold">Soil / fertilizer blend notes from ADDS (if available)<textarea value={wizard.adds_soil_notes} onChange={e => setWizard({ ...wizard, adds_soil_notes: e.target.value })} rows={2} placeholder="Soil or fertilizer blend notes from ADDS, if available" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><div className="grid gap-3 sm:grid-cols-2"><label className="mt-3 block text-[13px] font-bold">ADDS last checked<input type="date" value={wizard.adds_last_checked} onChange={e => setWizard({ ...wizard, adds_last_checked: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">ADDS verified on<input type="date" value={wizard.adds_verified_at} onChange={e => setWizard({ ...wizard, adds_verified_at: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label></div><p className="mt-3 rounded-2xl bg-[#F7FAF8] p-3 text-[13px] leading-relaxed"><strong>ADDS = Abia Agriculture Dynamic Database System.</strong> It counts real farmers across 17 LGAs and 184 wards, maps farms, and helps government plan inputs fairly. FAaaS does not replace ADDS. FAaaS delivers the service: visits, inputs, harvest, payment.</p></div><div className="mt-5 border-t border-[#DCE9DF] pt-4"><p className="text-[16px] font-extrabold">AFAN (Optional)</p><label className="mt-3 block text-[13px] font-bold">AFAN ID<input value={wizard.afan_id} onChange={e => setWizard({ ...wizard, afan_id: e.target.value.toUpperCase() })} placeholder="e.g. AFAN-123456" aria-label="AFAN ID (optional)" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><p className="mt-2 text-[13px] leading-relaxed text-[#5A6E63]">Optional. Does not replace ADDS verification. If you have an AFAN ID, enter it. If not, leave blank — you can still join.</p></div></div>}
                {wizardStep === 2 && <div><p className="rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">If you skip this, farmer stays Unverified. Government only pays for Verified.</p><label className="mt-3 block text-[13px] font-bold">ID Type</label><select value={wizard.idType} onChange={e => setWizard({ ...wizard, idType: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>NIN</option><option>Voter&apos;s Card</option><option>Cooperative ID</option></select><label className="mt-3 block text-[13px] font-bold">ID Number</label><input value={wizard.idNumber} onChange={e => setWizard({ ...wizard, idNumber: e.target.value })} placeholder="Enter ID number" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><div className="mt-4 overflow-hidden rounded-2xl bg-white card-shadow"><div className="relative"><img src={farmPhotoCycle[wizardPhotoIdx]} alt={`AI farm photo — ${farmPhotoLabels[wizardPhotoIdx]}`} className="h-52 w-full object-cover" /><span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-[12px] font-extrabold text-white">AI Farm Photo • Auto-captured • GPS 5.123, 7.456 • 9 Dec 10:14am</span></div><div className="p-4"><p className="font-extrabold">AI Analysis: Crop: Cassava ✓, Estimated Size: 1.5 ha, Health: Good, Rows: 42, Confidence: 94%</p><div className="mt-3 flex items-center gap-3"><img src={farmerPortraitImg} alt="Farmer Photo — Adaeze Okonkwo" className="h-14 w-14 rounded-full object-cover" /><p className="text-[13px] font-bold">Farmer Photo • {wizard.name || 'Adaeze Okonkwo'}</p></div><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => { setWizardPhotoIdx(i => (i + 1) % farmPhotoCycle.length); setWizardPhotoUsed(false); setNotice('Retake — next AI farm photo loaded.'); }} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold card-shadow">Retake Photo</button><button type="button" onClick={() => { setWizardPhotoUsed(true); setWizard({ ...wizard, farmerPhoto: true }); setNotice('Photo saved ✓ — AI farm photo attached to this farmer.'); }} className="rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Use This Photo</button><button type="button" onClick={() => setLightboxImg({ src: farmPhotoCycle[wizardPhotoIdx], caption: 'AI Farm Photo • GPS 5.123, 7.456 • 9 Dec 10:14am' })} className="rounded-full bg-[#F2C94C] px-4 py-2.5 text-[13px] font-extrabold">View Full Photo</button></div>{wizardPhotoUsed && <p className="mt-2 text-[13px] font-extrabold text-[#1A7A4A]">Photo saved ✓ — ready for Step 3.</p>}</div></div><div className="mt-3 overflow-hidden rounded-2xl"><img src={aerialImg} alt="Satellite Map — Farm Boundary Walked — 1.5 ha" className="h-40 w-full object-cover" /><p className="mt-1 text-[13px] font-bold">Satellite Map • Farm Boundary Walked • 1.5 ha</p></div><div className="mt-3 rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">Farm pin — Latitude + Longitude</p><p className="mt-1 text-[13px] text-[#5A6E63]">Saved per farm. Needed for live Sentinel-2 refresh. Example: Awomukwu ~ lat 5.52, lon 7.48.</p><div className="grid gap-3 sm:grid-cols-2"><label className="mt-2 block text-[13px] font-bold">Latitude<input type="number" min={-90} max={90} step={0.000001} value={wizard.latitude} onChange={e => setWizard({ ...wizard, latitude: e.target.value })} placeholder="5.52" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><label className="mt-2 block text-[13px] font-bold">Longitude<input type="number" min={-180} max={180} step={0.000001} value={wizard.longitude} onChange={e => setWizard({ ...wizard, longitude: e.target.value })} placeholder="7.48" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label></div>{!parseLatLon(wizard.latitude) || !parseLatLon(wizard.longitude) ? <p className="mt-2 text-[13px] font-bold">No pin yet — add lat/lon to enable live refresh</p> : <p className="mt-2 text-[13px] font-bold text-[#1A7A4A]">Pin: lat {wizard.latitude}, lon {wizard.longitude}</p>}</div><label className="mt-3 block text-[13px] font-bold">Second Confirmer Name</label><input value={wizard.confirmer} onChange={e => setWizard({ ...wizard, confirmer: e.target.value })} placeholder="Enter second confirmer name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /><label className="mt-3 block text-[13px] font-bold">Second Confirmer Phone</label><input value={wizard.confirmerPhone} onChange={e => setWizard({ ...wizard, confirmerPhone: e.target.value })} placeholder="+15550000001" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></div>}
                {wizardStep === 3 && wizard.program !== PILOT_PROGRAM_NAME && <div>
                  <h3 className="text-[16px] font-extrabold">Walk Boundary</h3><p className="mt-1 text-[14px] text-[#5A6E63]">Tap to drop pins or use Simulate Walk, then Finish Walk + Draw Map.</p>
                  <GisCheckSection key={`wizard-${wizard.name || 'new'}`} farmerName={wizard.name.trim() || 'New farmer'} farmlandId={wizardFarmerId || ''} defaultLat={wizard.latitude} defaultLon={wizard.longitude} defaultLga={wizard.lga || 'Ikwuano'} defaultVillage={wizard.village || wizard.community} bridgeUrl={gisBridgeUrl} onBridgeUrlChange={setGisBridgeUrl} />
                  <label className="mt-3 block text-[13px] font-bold">Claimed Size (hectares)<input type="number" min={0.1} step={0.1} value={wizard.claimedHa} onChange={e => setWizard({ ...wizard, claimedHa: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                  <svg viewBox="0 0 400 300" onClick={wizardMapTap} className="mt-3 w-full cursor-crosshair rounded-xl border-2 border-[#0E2E1F] bg-[#E8F2EB]" role="button" aria-label="Boundary map. Tap to drop a GPS pin.">{[0, 50, 100, 150, 200, 250, 300, 350, 400].map(x => <line key={`wv${x}`} x1={x} y1={0} x2={x} y2={300} stroke="#C9D8CE" strokeWidth="1" />)}{[0, 50, 100, 150, 200, 250, 300].map(y => <line key={`wh${y}`} x1={0} y1={y} x2={400} y2={y} stroke="#C9D8CE" strokeWidth="1" />)}{wizardWalkFinished && wizardBoundary.length >= 3 && <polygon points={wizardBoundary.map(p => `${p.x},${p.y}`).join(' ')} fill="#1A7A4A" fillOpacity="0.35" stroke="#0E2E1F" strokeWidth="2.5" />}{!wizardWalkFinished && wizardBoundary.length >= 2 && <polyline points={wizardBoundary.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#1A7A4A" strokeWidth="2" strokeDasharray="6 4" />}{wizardBoundary.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="9" fill="#F2C94C" stroke="#0E2E1F" strokeWidth="2" /><text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="800">{i + 1}</text></g>)}{wizardBoundary.length === 0 && <text x="200" y="150" textAnchor="middle" fontSize="14" fontWeight="700" fill="#5A6E63">Tap here to drop pin 1</text>}</svg>
                  <div className="mt-3 flex flex-wrap gap-2">{wizardBoundary.map((p, i) => <span key={i} className="rounded-full bg-[#E8F2EB] px-3 py-1.5 text-[12px] font-bold">Pin {i + 1}: {p.lat.toFixed(4)}, {p.lng.toFixed(4)}</span>)}</div>
                  <p className="mt-3 text-[15px] font-extrabold">Boundary: {wizardBoundary.length} points, Perimeter {wizardWalkFinished ? `${Math.round(wizardMeasuredPerimeter)}m` : '—'}, Area {wizardWalkFinished ? `${wizardMeasuredHa.toFixed(1)} ha` : '—'}</p>
                  {wizardWalkFinished && <p className="mt-1 text-[14px]">Claimed: <strong>{wizard.claimedHa.toFixed(1)} ha</strong> vs Measured: <strong>{wizardMeasuredHa.toFixed(1)} ha</strong></p>}
                  {wizardWalkFinished && wizardMismatchPct > 20 && <p className="mt-2 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-[14px] font-bold">⚠ Mismatch: Farmer claimed {wizard.claimedHa.toFixed(1)} ha, measured {wizardMeasuredHa.toFixed(1)} ha. Ask why.</p>}
                  {wizardOverlap && !wizardOverlap.overlap && <p className="mt-2 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-extrabold text-[#1A7A4A]">✓ No Overlap — Farmland Verified</p>}
                  {wizardOverlap?.overlap && <div className="mt-2 rounded-2xl bg-red-100 px-4 py-3"><p className="text-[14px] font-extrabold text-red-800">⚠ OVERLAP DETECTED: Overlap with Chidi {wizardOverlap.overlapPct}% — Cannot Verify</p><button type="button" onClick={() => setWizardShowOverlap(!wizardShowOverlap)} className="mt-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold">View Overlap on Map</button></div>}
                  {wizardShowOverlap && wizardOverlap?.overlap && <svg viewBox="0 0 400 300" className="mt-3 w-full rounded-xl border border-red-300 bg-[#FFF3C4]"><polygon points={chidiPoints.map(p => `${p.x},${p.y}`).join(' ')} fill="#F97316" fillOpacity="0.45" stroke="#C2410C" strokeWidth="2" /><polygon points={wizardBoundary.map(p => `${p.x},${p.y}`).join(' ')} fill="#EF4444" fillOpacity="0.45" stroke="#991B1B" strokeWidth="2" /><text x="330" y="25" fontSize="11" fontWeight="800" fill="#C2410C">Chidi&apos;s farm</text><text x="300" y="190" fontSize="11" fontWeight="800" fill="#991B1B">This polygon</text></svg>}
                  <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={wizardFinishWalk} className="flex-1 rounded-full bg-[#1A7A4A] px-4 py-3.5 text-[14px] font-extrabold text-white">Finish Walk + Draw Map</button><button type="button" onClick={wizardSimulateWalk} className="flex-1 rounded-full bg-[#F2C94C] px-4 py-3.5 text-[14px] font-extrabold text-[#0E2E1F]">Simulate Walk</button><button type="button" onClick={wizardTestOverlap} className="flex-1 rounded-full bg-red-600 px-4 py-3.5 text-[14px] font-extrabold text-white">Test Overlap</button><button type="button" onClick={wizardResetWalk} className="rounded-full border-2 border-[#0E2E1F] px-4 py-3.5 text-[14px] font-extrabold">Clear Pins</button></div>
                  <h3 className="mt-5 text-[16px] font-extrabold">Land Tenure</h3><div className="mt-2 grid gap-2 sm:grid-cols-2">{['Family Land', 'Rented', 'Cooperative', 'Borrowed'].map(t => <label key={t} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${wizard.landType === t ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><input type="radio" name="wizardLandType" checked={wizard.landType === t} onChange={() => setWizard({ ...wizard, landType: t })} /> {t === 'Family Land' ? 'Family' : t}</label>)}</div>
                  <label className="mt-3 block text-[13px] font-bold">Landlord / Family Head Name<input value={wizard.landlord} onChange={e => setWizard({ ...wizard, landlord: e.target.value })} placeholder="Enter landlord or family head name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                  <p className="mt-3 font-extrabold">Duration</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{['One Season', '1 Year', '2+ Years', 'Family Permanent'].map(t => <label key={t} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${wizard.tenure === t ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><input type="radio" name="wizardTenure" checked={wizard.tenure === t} onChange={() => setWizard({ ...wizard, tenure: t })} /> {t}</label>)}</div>
                  <button type="button" onClick={() => setWizard({ ...wizard, agreementPhoto: !wizard.agreementPhoto })} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-4 font-extrabold ${wizard.agreementPhoto ? 'border-[#1A7A4A] bg-[#E8F2EB] text-[#1A7A4A]' : 'border-[#DCE9DF] bg-[#F7FAF8]'}`}><Camera size={19} /> {wizard.agreementPhoto ? 'Photo saved ✓' : 'Take Photo of Agreement / Land Paper'}</button>
                  <h3 className="mt-5 text-[16px] font-extrabold">Crop Check</h3><p className="mt-2 text-[14px]">Main crop (Step 1): <strong>{wizard.crop}</strong></p>
                  <label className="mt-3 block text-[13px] font-bold">Planting Date<input type="date" value={wizard.plantingDate} onChange={e => setWizard({ ...wizard, plantingDate: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label>
                  <button type="button" onClick={() => setWizard({ ...wizard, cropPhoto: !wizard.cropPhoto })} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-4 font-extrabold ${wizard.cropPhoto ? 'border-[#1A7A4A] bg-[#E8F2EB] text-[#1A7A4A]' : 'border-[#DCE9DF] bg-[#F7FAF8]'}`}><Camera size={19} /> {wizard.cropPhoto ? 'Crop photo saved ✓' : 'Take Photo of Crop'}</button>
                  <div className="mt-4 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">Expected Yield auto-estimate</p><p className="mt-1 text-[14px]">{(wizardWalkFinished ? wizardMeasuredHa : 1.5).toFixed(1)} ha {wizard.cropCheck} = ~{wizardWalkFinished ? wizardExpectedYield : Math.round(1.5 * (wizard.cropCheck === 'Cassava' ? 10 : wizard.cropCheck === 'Yam' ? 8 : wizard.cropCheck === 'Maize' ? 4 : 6))} tons expected. If farmer delivers only 2 tons, check side-selling or crop failure.</p></div>
                  <p className="mt-3 rounded-2xl bg-[#F7FAF8] p-3 text-[13px] font-bold text-[#5A6E63]">Overlap Check: Auto-checks against existing farms. Green = No Overlap. Red = Overlap with Chidi 80% — Cannot Verify.</p>
                </div>}
                {wizardStep === 3 && wizard.program === PILOT_PROGRAM_NAME && <div>
                  <p className="mt-1 text-[14px] font-bold">What do you grow in this program? *</p>
                  <div className="mt-2 grid gap-2">{['Rice only', 'Cassava only', 'Rice + Cassava (both)'].map(opt => <label key={opt} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${wizard.pilotGrow === opt ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><input type="radio" name="pilotGrow" checked={wizard.pilotGrow === opt} onChange={() => setWizard({ ...wizard, pilotGrow: opt })} /> {opt}</label>)}</div>
                  {wizard.pilotGrow !== 'Cassava only' && <div className="mt-5 rounded-2xl bg-[#F7FAF8] p-4"><h3 className="text-[16px] font-extrabold">Your Rice Farm</h3><label className="mt-3 block text-[13px] font-bold">Rice farm size (hectares) *<input type="number" min={0.1} step={0.1} value={wizard.riceSize || ''} onChange={e => setWizard({ ...wizard, riceSize: Number(e.target.value) || 0 })} placeholder="0.5 - 2 ha for this pilot" className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><p className="mt-1 text-[13px] font-bold text-[#5A6E63]">0.5 - 2 ha for this pilot</p><label className="mt-3 block text-[13px] font-bold">Rice variety *<select value={wizard.riceVariety} onChange={e => setWizard({ ...wizard, riceVariety: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option>FARO 44</option><option>FARO 52</option><option>FARO 61</option><option>NERICA L-19</option><option>Ofada Rice</option><option>Other local rice</option></select></label><p className="mt-3 font-extrabold">Rice field type *</p><div className="mt-2 grid gap-2">{['Rain-fed lowland', 'Irrigated / fadama', 'Upland'].map(opt => <label key={opt} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${wizard.riceFieldType === opt ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF] bg-white'}`}><input type="radio" name="riceFieldType" checked={wizard.riceFieldType === opt} onChange={() => setWizard({ ...wizard, riceFieldType: opt })} /> {opt}</label>)}</div><label className="mt-3 block text-[13px] font-bold">Last rice harvest (bags) *<input type="number" min={0} value={wizard.riceHarvest || ''} onChange={e => setWizard({ ...wizard, riceHarvest: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label></div>}
                  {wizard.pilotGrow !== 'Rice only' && <div className="mt-5 rounded-2xl bg-[#F7FAF8] p-4"><h3 className="text-[16px] font-extrabold">Your Cassava Farm</h3><label className="mt-3 block text-[13px] font-bold">Cassava farm size (hectares) *<input type="number" min={0.1} step={0.1} value={wizard.cassavaSize || ''} onChange={e => setWizard({ ...wizard, cassavaSize: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Cassava variety *<select value={wizard.cassavaVariety} onChange={e => setWizard({ ...wizard, cassavaVariety: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option>TME 419</option><option>TMS 30572</option><option>TMS 0581</option><option>TMS 0505</option><option>Local cassava</option></select></label><p className="mt-3 font-extrabold">Cassava stems source *</p><div className="mt-2 grid gap-2">{['I will need stems from FAaaS', 'I have my own stems', 'I have some + need some'].map(opt => <label key={opt} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${wizard.cassavaStemsSource === opt ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF] bg-white'}`}><input type="radio" name="cassavaStemsSource" checked={wizard.cassavaStemsSource === opt} onChange={() => setWizard({ ...wizard, cassavaStemsSource: opt })} /> {opt}</label>)}</div><label className="mt-3 block text-[13px] font-bold">Last cassava harvest (bags / tonnes) *<input type="number" min={0} value={wizard.cassavaHarvest || ''} onChange={e => setWizard({ ...wizard, cassavaHarvest: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3" /></label></div>}
                  <h3 className="mt-5 text-[16px] font-extrabold">Water for this farm</h3>
                  <p className="mt-3 font-extrabold">Do you have access to water in dry season? *</p><div className="mt-2 grid gap-2 sm:grid-cols-3">{['Yes', 'No', 'Sometimes'].map(opt => <label key={opt} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${wizard.drySeasonWater === opt ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><input type="radio" name="drySeasonWater" checked={wizard.drySeasonWater === opt} onChange={() => setWizard({ ...wizard, drySeasonWater: opt })} /> {opt}</label>)}</div>

                  <p className="mt-3 font-extrabold">What do you need from FAaaS for this season? *</p><div className="mt-2 grid gap-2">{['Rice seeds', 'Cassava stems', 'NPK fertilizer for rice', 'NPK fertilizer for cassava', 'Planting advice in Igbo', 'Guaranteed buyer at harvest'].map(opt => <label key={opt} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 font-bold ${wizard.pilotNeeds.includes(opt) ? 'border-[#1A7A4A] bg-[#E8F2EB]' : 'border-[#DCE9DF]'}`}><input type="checkbox" checked={wizard.pilotNeeds.includes(opt)} onChange={() => setWizard({ ...wizard, pilotNeeds: wizard.pilotNeeds.includes(opt) ? wizard.pilotNeeds.filter(x => x !== opt) : [...wizard.pilotNeeds, opt] })} /> {opt}</label>)}</div>
                  <div className="mt-5 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">Ikwuano Rice + Cassava Pilot Agreement</p><p className="mt-1 text-[15px] leading-relaxed">Ikwuano Rice + Cassava Pilot Agreement: I agree to plant within 7 days of receiving inputs, send a farm photo, and deliver my harvest to the Ikwuano collection point. I will pay small from my harvest after I sell. I understand this pilot is for rice and cassava in Ikwuano LGA only.</p><label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-[#DCE9DF] bg-white p-4"><input type="checkbox" checked={wizard.pilotAgreementAgreed} onChange={e => setWizard({ ...wizard, pilotAgreementAgreed: e.target.checked })} className="mt-1 h-5 w-5 shrink-0 accent-[#1A7A4A]" /><span className="text-[15px] font-bold">I have heard / read this and I agree</span></label><p className="mt-3 text-[14px] font-bold">Signature type: choose in Step 4.</p></div>
                </div>}
                {wizardStep === 1 && <div><div className="grid gap-3 sm:grid-cols-2"><div><label className="mt-3 block text-[13px] font-bold">Main crop</label><select value={wizard.crop} onChange={e => setWizard({ ...wizard, crop: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3">{(wizard.program === PILOT_PROGRAM_NAME ? ['Rice', 'Cassava', 'Rice + Cassava'] : ['Rice', 'Cassava', 'Yam', 'Maize', 'Vegetables']).map(c => <option key={c}>{c}</option>)}</select></div><div><label className="mt-3 block text-[13px] font-bold">Gender</label><select value={wizard.gender} onChange={e => setWizard({ ...wizard, gender: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Female</option><option>Male</option><option>Prefer not to say</option></select></div></div><label className="mt-3 block text-[13px] font-bold">Language</label><select value={wizard.language} onChange={e => { setWizard({ ...wizard, language: e.target.value }); setAgreementLang(e.target.value as AgreementLang); }} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>Igbo</option><option>Pidgin</option><option>English</option></select></div>}
                {wizardStep === 1 && <div><label className="mt-3 block text-[13px] font-bold">Preferred Contact</label><select value={wizard.contact} onChange={e => setWizard({ ...wizard, contact: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option>SMS</option><option>Call</option><option>Voice</option></select></div>}
                {wizardStep === 1 && <div><label className="mt-3 block text-[13px] font-bold">Program</label><select value={wizard.program} onChange={e => { const nextProgram = e.target.value; setWizard({ ...wizard, program: nextProgram, community: nextProgram === PILOT_PROGRAM_NAME && !PILOT_COMMUNITIES.includes(wizard.community) ? 'Awomukwu' : wizard.community, crop: nextProgram === PILOT_PROGRAM_NAME && !['Rice', 'Cassava', 'Rice + Cassava'].includes(wizard.crop) ? 'Rice' : wizard.crop }); setWaitlistSaved(false); }} className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3"><option value="">Choose a program</option>{programsDisplay.map(p => <option key={p.name}>{p.name}</option>)}</select>{wizard.program === PILOT_PROGRAM_NAME && !PILOT_COMMUNITIES.includes(wizard.community) && <div className="mt-3 rounded-2xl bg-[#FFF3C4] px-4 py-3"><p className="text-[14px] font-bold">This program is in Ikwuano only for now. We will tell you when it reaches your LGA. You can still join the waitlist.</p>{waitlistSaved ? <p className="mt-2 text-[14px] font-extrabold text-[#1A7A4A]">You are on the waitlist for {wizard.community} ✓</p> : <button type="button" onClick={joinWaitlistForLga} className="mt-2 rounded-full bg-[#0E2E1F] px-5 py-3 text-[14px] font-extrabold text-white">Join Waitlist for My LGA</button>}</div>}{wizard.program === PILOT_PROGRAM_NAME && PILOT_COMMUNITIES.includes(wizard.community) && <p className="mt-3 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[14px] font-bold text-[#1A7A4A]">Good — this pilot is for farmers in {wizard.community}, Ikwuano LGA.</p>}</div>}
                <div className="mt-5 flex flex-wrap gap-2">{wizardStep > 1 && <button type="button" onClick={() => { setWizardStep(s => Math.max(1, s - 1)); window.scrollTo({ top: 0 }); }} className="rounded-full border-2 border-[#0E2E1F] px-5 py-4 text-[15px] font-extrabold">← Back</button>}<button type="submit" disabled={busy} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white disabled:opacity-60">{busy ? 'Saving…' : wizardStep === 1 ? 'Next → Farm + Verification' : wizardStep === 2 ? (wizard.program === PILOT_PROGRAM_NAME ? 'Next → Your Rice + Cassava Farm' : 'Next → Review') : wizardStep === 3 ? (wizard.program === PILOT_PROGRAM_NAME ? 'Continue to Step 4 - Review' : 'Next → Agreement') : 'Complete Onboarding - Farmer Active'}</button></div>
                <button type="button" onClick={saveWizardDraft} disabled={busy} className="mt-3 w-full rounded-full bg-white px-5 py-3.5 text-[14px] font-extrabold text-[#0E2E1F] card-shadow disabled:opacity-60">Save as Draft &amp; Exit</button>
                <p className="mt-2 text-center text-[13px] font-bold text-[#5A6E63]">Exiting early saves the farmer as Draft / Unverified — Needs Verification.</p>
              </form>
            </div>
          )}
        </main>

        {lightboxImg && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="flex min-h-full items-center justify-center px-4"><div className="w-full max-w-2xl rounded-3xl bg-white p-4"><div className="flex justify-between gap-2"><p className="font-extrabold [overflow-wrap:anywhere]">{lightboxImg.caption}</p><button onClick={() => setLightboxImg(null)} className="shrink-0 rounded-full bg-[#E8F2EB] px-4 py-2 text-[13px] font-extrabold">Close</button></div><img src={lightboxImg.src} alt={lightboxImg.caption} className="mt-3 max-h-[calc(100dvh-var(--safe-area-inset-top)-6rem)] w-auto max-w-full object-contain mx-auto rounded-2xl" /><button onClick={() => setLightboxImg(null)} className="mt-3 w-full rounded-full bg-[#1A7A4A] px-5 py-3 font-extrabold text-white">Done</button></div></div></div>}
        {viewingProof && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="flex min-h-full items-center justify-center px-4"><div className="w-full max-w-2xl rounded-3xl bg-white p-5"><div className="flex justify-between gap-2"><div><h2 className="text-[20px] font-extrabold">{viewingProof.title}</h2><p className="mt-1 text-[14px] text-[#5A6E63]">{viewingProof.detail}</p><p className="mt-1 text-[14px] font-bold">{viewingProof.ai}</p><p className="mt-1 text-[14px] font-extrabold text-[#1A7A4A]">Status: {proofStatus[viewingProof.id]}</p></div><button onClick={() => { setProofViewer(null); setProofFlagging(false); }} className="h-fit shrink-0 rounded-full bg-[#E8F2EB] px-4 py-2 text-[13px] font-extrabold">Close</button></div>{viewingProof.img ? <button onClick={() => setProofFull(!proofFull)} className="mt-3 w-full"><img src={viewingProof.img} alt={viewingProof.title} className={`w-full rounded-2xl object-cover ${proofFull ? 'max-h-none' : 'max-h-64'}`} /></button> : <div className="mt-3 rounded-2xl bg-[#0E2E1F] p-5 text-white"><p className="font-display text-[26px] italic">{viewingProof.id === 'agreement' ? 'Sample Farmer 1 — Verbal Agreement ✓' : 'Delivery Receipt — 2 bags • Signed ✓'}</p><p className="mt-2 text-[14px]">Witness: Chiamaka Okafor • 9 Dec 10:14am • Umudim Hall</p><p className="mt-1 text-[14px]">Thumbprint ✓ • Signature ✓ • Photo attached ✓</p></div>}{viewingProof.id === 'aerial' && <div className="mt-3 rounded-2xl bg-[#E8F2EB] p-4"><p className="font-extrabold">Farm boundaries overlay — Adaeze 1.5 ha (green) • Chidi 0.9 ha (blue)</p>{proofOverlapResult && <p className="mt-2 text-[14px] font-extrabold text-[#1A7A4A]">{proofOverlapResult}</p>}<button onClick={checkProofOverlap} className="mt-2 rounded-full bg-[#1A7A4A] px-4 py-2.5 text-[13px] font-extrabold text-white">Check Overlap</button></div>}{viewingProof.id === 'agreement' && <div className="mt-3 rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">Full agreement</p><p className="mt-1 text-[14px] leading-relaxed">FAaaS will bring government and partner farm support, explain it in your language, verify your farm, help you collect inputs, connect you to buyers, and make sure you are paid fairly. Farmer keeps 95% of off-take sales; FAaaS takes 5%. No upfront fee to join.</p><p className="mt-2 text-[14px] font-bold">Signed: Verbal • Sample Farmer 1 • Witness Chiamaka Okafor • Thumbprint ✓</p>{proofAgreementSent && <p className="mt-2 font-extrabold text-[#1A7A4A]">SMS sent to Adaeze ✓</p>}</div>}{viewingProof.id === 'receipt' && <div className="mt-3 rounded-2xl bg-[#F7FAF8] p-4"><p className="font-extrabold">Receipt — 2 bags Fertilizer</p><p className="mt-1 text-[14px]">Farmer Sample Farmer 1 • Signed ✓ • Photo ✓ • Umudim Hall • 9 Dec 10:14am</p>{proofReceiptResent && <p className="mt-2 font-extrabold text-[#1A7A4A]">Receipt re-sent ✓</p>}</div>}{proofFlagging ? <div className="mt-3 rounded-2xl bg-red-50 p-4"><label className="block text-[13px] font-bold">Flag reason</label><input value={proofFlagReason} onChange={e => setProofFlagReason(e.target.value)} placeholder="Why is this proof wrong?" className="mt-1 w-full rounded-xl border border-red-200 px-3 py-3" /><div className="mt-2 flex gap-2"><button onClick={submitFlagProof} className="rounded-full bg-red-600 px-4 py-2.5 text-[13px] font-extrabold text-white">Submit Flag</button><button onClick={() => setProofFlagging(false)} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold">Cancel</button></div></div> : null}<div className="mt-4 flex flex-wrap gap-2">{viewingProof.id === 'agreement' ? <><button onClick={() => setProofFull(!proofFull)} className="rounded-full bg-[#1A7A4A] px-4 py-3 text-[13px] font-extrabold text-white">View Agreement</button><button onClick={() => { setProofAgreementSent(true); setNotice('SMS sent to Adaeze ✓ — agreement copy sent.'); }} className="rounded-full bg-[#F2C94C] px-4 py-3 text-[13px] font-extrabold">Send Copy via SMS</button></> : viewingProof.id === 'receipt' ? <><button onClick={() => setProofFull(!proofFull)} className="rounded-full bg-[#1A7A4A] px-4 py-3 text-[13px] font-extrabold text-white">View Receipt</button><button onClick={() => { setProofStatus(prev => ({ ...prev, receipt: 'Verified ✓' })); setNotice('Receipt verified ✓'); }} className="rounded-full bg-[#1A7A4A] px-4 py-3 text-[13px] font-extrabold text-white">Verify</button><button onClick={() => { setProofReceiptResent(true); setNotice('Receipt re-sent ✓ — SMS sent to Adaeze.'); }} className="rounded-full bg-[#F2C94C] px-4 py-3 text-[13px] font-extrabold">Re-send Receipt</button></> : viewingProof.id === 'aerial' ? <><button onClick={() => setProofFull(!proofFull)} className="rounded-full bg-[#1A7A4A] px-4 py-3 text-[13px] font-extrabold text-white">View Map</button><button onClick={checkProofOverlap} className="rounded-full bg-[#F2C94C] px-4 py-3 text-[13px] font-extrabold">Check Overlap</button></> : null}<button onClick={() => setProofFull(!proofFull)} className="rounded-full bg-white px-4 py-3 text-[13px] font-extrabold card-shadow">View Full</button><button onClick={() => approveProof(viewingProof.id)} className="rounded-full bg-[#1A7A4A] px-4 py-3 text-[13px] font-extrabold text-white">Approve</button><button onClick={() => setProofFlagging(true)} className="rounded-full bg-red-600 px-4 py-3 text-[13px] font-extrabold text-white">Flag</button><button onClick={() => downloadProof(viewingProof.id)} className="rounded-full bg-white px-4 py-3 text-[13px] font-extrabold card-shadow">Download</button></div></div></div></div>}
        {appMenuOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 pt-[max(1rem,var(--safe-area-inset-top))] pb-0">
            <div className="flex min-h-full items-end justify-center">
              <div className="w-full max-w-2xl rounded-t-[28px] bg-[#F7F8F5] px-4 pb-8 pt-4 shadow-2xl">
                <div className="flex items-center justify-between"><div><p className="text-[20px] font-extrabold">Menu</p><p className="text-[13px] font-semibold text-[#5A6E63]">Everything, in one place</p></div><button onClick={() => setAppMenuOpen(false)} aria-label="Close Menu" className="grid h-11 w-11 place-items-center rounded-full bg-white card-shadow"><X size={20} /></button></div>
                {([
                  ['Main', [
                    ['home', 'Home', 'Dashboard', <Home key="mh" size={22} />, ''],
                    ['farmers', 'Farmers', `${totalFarmers} farmers`, <Users key="mf" size={22} />, ''],
                    ['hq', 'HQ Dashboard', 'See everything', <Building2 key="mhq" size={22} />, ''],
                  ]],
                  ['Onboarding', [
                    ['add', 'Add Farmer', 'Start new', <UserPlus key="ma" size={22} />, ''],
                    ['verify', 'Verify Pending', `${pendingVerifyCount} need verification`, <BadgeCheck key="mv" size={22} />, pendingVerifyCount > 0 ? String(pendingVerifyCount) : ''],
                  ]],
                  ['Operations', [
                    ['delivery', 'Delivery', `${deliveryCollected} collected`, <Truck key="md" size={22} />, ''],
                    ['payments', 'Payments', 'Receipts', <Receipt key="mp" size={22} />, ''],
                    ['harvest', 'Harvest', 'Pipeline', <TrendingUp key="mha" size={22} />, ''],
                    ['tasks', 'Tasks', 'Today', <ClipboardCheck key="mt" size={22} />, ''],
                    ['programs', 'Programs', 'See programs', <Package key="mpr" size={22} />, ''],
                  ]],
                  ['Workflows', [
                    ['journey', 'Farmer Journey', 'SMS to Paid • 7 steps', <Users key="mj" size={22} />, ''],
                    ['aggregators', 'Aggregators', 'Demand to Payment', <Truck key="mag" size={22} />, ''],
                    ['insights', 'Agent Insights', 'What the app tells you', <TrendingUp key="mi" size={22} />, ''],
                    ['record', 'Record on Farm', 'GPS + Photo + Signature', <Camera key="mr" size={22} />, ''],
                  ]],
                  ['Communication', [
                    ['broadcast', 'Broadcast', 'Bulk SMS', <Megaphone key="mb" size={22} />, ''],
                    ['whatsapp', 'WhatsApp Bot', 'No Login Needed • TASKS', <MessageSquare key="mw" size={22} />, 'New'],
                    ['whatsapp-setup', 'WhatsApp Bot Setup', 'FREE Setup • Make It Reply', <MessageSquare key="mws" size={22} />, 'FREE'],
                    ['complaints', 'Complaints', `${openComplaintsCount} open`, <LifeBuoy key="mc" size={22} />, openComplaintsCount > 0 ? String(openComplaintsCount) : ''],
                  ]],
                  ['Help', [
                    ['faq', 'FAQ', 'Answers', <HelpCircle key="mq" size={22} />, ''],
                  ]],
                ] as const).map(([group, items]) => (
                  <div key={group} className="mt-5"><p className="px-1 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#5A6E63]">{group}</p><div className="mt-2 space-y-3">{items.filter(([k]) => !(isAgentFlow && (k === 'hq' || k === 'aggregators'))).map(([k, title, desc, icon, badge]) => (
                    <button key={k} onClick={() => { if (k === 'add') { setWizard(wizardDefaults); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); } if (k === 'hq') { setHqTab('overview'); } setAppTab(k as any); setAppMenuOpen(false); setNotice(''); window.scrollTo({ top: 0 }); }} className="flex min-h-[64px] w-full items-center gap-3 rounded-[20px] bg-white p-3 text-left card-shadow">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#E8F2EB] text-[#1A7A4A]">{icon}</span>
                      <span className="min-w-0 flex-1"><span className="block text-[16px] font-extrabold [overflow-wrap:anywhere]">{title}</span><span className="block text-[13px] font-semibold text-[#5A6E63]">{desc}</span></span>
                      {badge ? <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-extrabold ${k === 'verify' ? 'bg-red-600 text-white' : 'bg-orange-100 text-orange-800'}`}>{badge}</span> : null}
                      <ChevronRight size={20} className="shrink-0 text-[#5A6E63]" />
                    </button>))}
                  </div></div>
                ))}
                <button onClick={() => { setAppMenuOpen(false); backToLanding(); }} className="mt-5 flex min-h-[64px] w-full items-center gap-3 rounded-[20px] bg-white p-3 text-left card-shadow"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#E8F2EB] text-[#1A7A4A]"><ArrowLeft size={22} /></span><span className="flex-1"><span className="block text-[16px] font-extrabold">Back to Landing Page</span><span className="block text-[13px] font-semibold text-[#5A6E63]">See the overview</span></span><ChevronRight size={20} className="text-[#5A6E63]" /></button>
                <button onClick={() => setAppMenuOpen(false)} className="mt-4 w-full rounded-full bg-[#0E2E1F] py-4 text-[16px] font-extrabold text-white">Close Menu</button>
              </div>
            </div>
          </div>
        )}
        <nav className="sticky bottom-0 z-40 border-t border-[#DCE9DF] bg-white/95 backdrop-blur">
          <div className="mx-auto grid max-w-5xl grid-cols-4 items-end gap-1 px-3 pb-3 pt-2">
            {([['home', 'Home', <Home key="h" size={24} />], ['farmers', 'Farmers', <Users key="f" size={24} />]] as const).map(([k, label, icon]) => <button key={k} onClick={() => { setAppTab(k); setNotice(''); window.scrollTo({ top: 0 }); }} aria-current={appTab === k ? 'page' : undefined} className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-full px-2 text-[13px] font-extrabold ${appTab === k ? 'bg-[#1A7A4A] text-white' : 'text-[#344A3E]'}`}>{icon}{label}</button>)}
            <span className="flex flex-col items-center gap-0.5"><button onClick={() => { setWizard(wizardDefaults); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); setAppTab('add'); setNotice(''); window.scrollTo({ top: 0 }); }} aria-label="Add Farmer" className="mx-auto -mt-8 grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#1A7A4A] to-[#2E9E5B] text-white shadow-[0_14px_28px_rgba(26,122,74,0.45)] ring-4 ring-white"><Plus size={30} /></button><span className="text-[13px] font-extrabold text-[#344A3E]">Add +</span></span>
            <button onClick={() => setAppMenuOpen(true)} aria-current={appMenuOpen ? 'page' : undefined} className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-full px-2 text-[13px] font-extrabold ${appMenuOpen ? 'bg-[#1A7A4A] text-white' : 'text-[#344A3E]'}`}><LayoutGrid size={24} />Menu</button>
          </div>
        </nav>
        </ViewErrorBoundary>
      </div>
    </div>
  ) : null;

  // ---------- LANDING ----------
  const initialSteps: never[] = [];
  function joinAsFarmer() { setWizard({ ...wizardDefaults, program: '', community: '' }); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); resetAgreementForm('', 'Igbo'); setAgentMode(false); setWaitlistOpen(false); setView('app'); setAppTab('add'); setMenuOpen(false); setNotice('Farmer Onboarding — choose your program and community in Step 1.'); window.scrollTo({ top: 0 }); }
  function joinAsIkwuanoFarmer(chosenState?: string, chosenLga?: string) { setWizard({ ...wizardDefaults, program: PILOT_PROGRAM_NAME, state: chosenState || '', lga: chosenLga || '', crop: 'Rice' }); setWizardFarmerId(null); setWizardStep(1); setWizardBoundary([]); setWizardWalkFinished(false); setWizardOverlap(null); setWizardShowOverlap(false); resetAgreementForm('', 'Igbo'); setAgentMode(false); setWaitlistSaved(false); setWaitlistOpen(false); setView('app'); setAppTab('add'); setMenuOpen(false); setNotice('Welcome — Rice & Roots starts with 20 hectares in Ikwuano, Abia State. Start by choosing your State, then your Local Government, Ward, Clan, Autonomous Community and Village / Hamlet.'); window.scrollTo({ top: 0 }); }
  function applyAsFarmer() { if ((menuState && menuState !== 'Abia') || (menuLga && menuLga !== 'Ikwuano')) { openWaitlistForm(menuLga, '', '', 'Rice', '', menuState); return; } setCfaRequireAgent(true); joinAsIkwuanoFarmer(menuState, menuLga); }
  function applyAsAgent() { if ((menuState && menuState !== 'Abia') || (menuLga && menuLga !== 'Ikwuano')) { openWaitlistForm(menuLga, '', '', 'Rice', '', menuState); return; } setMenuOpen(false); joinAsAgent(); if (!joinedAgent && menuState) setAgentForm({ ...agentDefaults, state: menuState, lga: menuLga }); }
  function openProgramsFromMenu() { setAgentMode(false); setShowDemoData(DEMO_DATA_ENABLED); setWaitlistOpen(false); setProgramFilter('All'); setSelectedProgramId(null); setProgramRecords(prev => [...prev].sort((a, b) => (a.value.name === PILOT_PROGRAM_NAME ? -1 : 0) - (b.value.name === PILOT_PROGRAM_NAME ? -1 : 0))); setView('app'); setAppTab('programs'); setMenuOpen(false); setNotice('Programs — Ikwuano Rice + Cassava Pilot is at the top.'); window.scrollTo({ top: 0 }); }
  function openWaitlistForm(lga?: string, name?: string, phone?: string, crop?: string, community?: string, state?: string) { setNotice(''); setWaitlistName(name || ''); setWaitlistPhone(phone || ''); setWaitlistState(state || ''); setWaitlistLga(lga || ''); setWaitlistCommunity(community || ''); setWaitlistCrop(crop || 'Rice'); setWaitlistLanguage('Igbo'); setWaitlistFormSaved(false); setMenuOpen(false); setAppMenuOpen(false); setWaitlistOpen(true); window.scrollTo({ top: 0 }); }
  function openWaitlistFromMenu() { if (!menuLga || menuLga === 'Ikwuano') return; openWaitlistForm(menuLga); }
  async function submitWaitlistForm(e: React.FormEvent) { e.preventDefault(); if (!waitlistState) { setNotice('Choose your State first, then your Local Government (LGA).'); return; } if (!waitlistLga.trim()) { setNotice('Now choose or type your Local Government (LGA).'); return; } if (!waitlistName.trim() || !waitlistPhone.trim()) { setNotice('Enter your name and phone number for the waitlist.'); return; } const value: WaitlistV = { farmer: waitlistName.trim(), phone: waitlistPhone.trim(), state: waitlistState, lga: waitlistLga.trim(), community: waitlistCommunity.trim(), crop: waitlistCrop, language: waitlistLanguage, created: 'Just joined waitlist' }; setBusy(true); try { const created = await createRow('waitlist', value, `waitlist-${uid()}`); setWaitlistEntries(prev => [{ id: created?.id || uid(), value }, ...prev]); } catch (error) { setApiNotice(error instanceof Error ? error.message : 'The staging API is unavailable.'); setNotice('Your waitlist application was not saved. Check your connection and try again.'); return; } finally { setBusy(false); } setWaitlistSuccessName(value.farmer); setWaitlistSuccessLga(value.lga); setWaitlistFormSaved(true); setNotice(''); }
  function joinWaitlistForLga() { openWaitlistForm(wizard.lga || menuLga || '', wizard.name, wizard.phone, wizard.crop, wizard.community, wizard.state || menuState || ''); }
  function closeLandingPanels() { setMenuOpen(false); setGetStartedOpen(false); }
  function goSection(id: string) { closeLandingPanels(); goLanding(id); }
  function goHeaderSection(id: string) { closeLandingPanels(); setView('landing'); document.body.style.overflow = ''; const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches; const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth'; window.setTimeout(() => { if (id === 'top') { window.scrollTo({ top: 0, behavior }); return; } const el = document.getElementById(id); if (!el) { window.scrollTo({ top: 0, behavior }); return; } el.scrollIntoView({ behavior, block: 'start' }); }, 90); }
  function headerNavLink(label: string, id: string, compact = false) {
    const active = activeSection === id;
    return (
      <button type="button" onClick={() => goHeaderSection(id)} aria-current={active ? 'true' : undefined} className={`group relative ${compact ? 'px-2 py-2 text-center text-[13.5px]' : 'px-4 py-2.5 text-[14.5px]'} font-bold transition-colors duration-200 ${active ? 'text-[#F2C94C]' : 'text-[#FDF6E3] hover:text-white'}`}>
        {label}
        <span aria-hidden="true" className={`absolute ${compact ? 'inset-x-3 bottom-0.5' : 'inset-x-4 bottom-1'} h-[2px] origin-left rounded-full bg-[#F2C94C] transition-transform duration-300 ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
      </button>
    );
  }
  function programsButton(compact = false) {
    const active = activeSection === 'pilot';
    return (
      <button type="button" onClick={() => goHeaderSection('pilot')} aria-current={active ? 'true' : undefined} className={`hero-shine ${compact ? 'inline-flex px-3.5 text-[13.5px] lg:hidden' : 'mx-1 hidden px-5 text-[14px] lg:inline-flex'} min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[linear-gradient(135deg,#F2C94C,#E8A33D)] py-2.5 font-extrabold text-[#0E2E1F] shadow-[0_10px_24px_rgba(242,201,76,0.35)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(242,201,76,0.5)] active:scale-[0.98] ${active ? 'ring-2 ring-white/80' : ''}`}>
        <Sprout size={compact ? 15 : 16} aria-hidden="true" />Programs
      </button>
    );
  }
  function checkMyArea() { closeLandingPanels(); goLanding('apply'); window.setTimeout(() => { document.getElementById('apply-lga')?.focus({ preventScroll: true }); }, 700); }
  function openPrototype(kind: 'farmer' | 'agent' | 'aggregator' | 'hq') { closeLandingPanels(); if (kind === 'hq') { openHqDemo(); return; } if (kind === 'agent') { if (joinedAgent) { setAgentMode(true); setShowDemoData(false); } else { setAgentMode(false); setShowDemoData(DEMO_DATA_ENABLED); } setView('app'); setAppTab('home'); setHomeView('agent'); setHeaderExpanded(true); setMenuOpen(false); setAppMenuOpen(false); setNotice(joinedAgent ? `Agent view — ${joinedAgent.community} only. You do not have HQ access.` : 'DEMO PROTOTYPE — illustrative agent dashboard; live agent work is at /agent.'); window.scrollTo({ top: 0 }); return; } setAgentMode(false); setShowDemoData(DEMO_DATA_ENABLED); setView('app'); setAppTab('home'); setHomeView(kind); setHeaderExpanded(true); setNotice(`DEMO PROTOTYPE — illustrative ${kind} dashboard.`); window.scrollTo({ top: 0 }); }
  const menuGroups = [
    { id: 'explore', label: 'Explore', items: [
      { label: 'Journey', Icon: MapPin, action: () => goHeaderSection('journey') },
      { label: 'Pilot', Icon: Sprout, action: () => goHeaderSection('rice-roots-pilot') },
      { label: 'Programs', Icon: Package, action: () => goHeaderSection('pilot') },
      { label: 'Core Technology', Icon: Satellite, action: () => goHeaderSection('core-technology') },
      { label: 'FAQ', Icon: HelpCircle, action: () => goHeaderSection('faq') },
    ] },
    { id: 'apply', label: 'Apply', items: [
      { label: 'Apply as Farmer', Icon: Leaf, action: () => { closeLandingPanels(); applyAsFarmer(); } },
      { label: 'Apply as Agent', Icon: UserPlus, action: () => { closeLandingPanels(); applyAsAgent(); } },
      { label: 'Join the Waitlist', Icon: ClipboardCheck, action: () => { closeLandingPanels(); openWaitlistForm(); } },
    ] },
    { id: 'prototype', label: 'Prototype views', items: [
      { label: 'Farmer view', Icon: Sprout, action: () => openPrototype('farmer') },
      { label: 'Agent view', Icon: User, action: () => openPrototype('agent') },
      { label: 'Aggregator view', Icon: Truck, action: () => openPrototype('aggregator') },
      { label: 'HQ dashboard', Icon: Building2, action: () => openPrototype('hq') },
    ] },
  ];
  function SectionHeading({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
    return <div className="max-w-3xl"><p className="text-[12px] font-extrabold tracking-[0.18em] text-[#1A7A4A]">{kicker}</p><h2 className="font-display mt-3 text-[clamp(2rem,5vw,3.4rem)] leading-[1.02] font-semibold text-[#0E2E1F]">{title}</h2>{sub ? <p className="mt-4 text-[17px] leading-relaxed text-[#5A6E63]">{sub}</p> : null}</div>;
  }
  const policyDoc = POLICY_DOCS.find(d => d.key === policyOpen) || null;
  return (
    <Shell>
      <ViewErrorBoundary resetKey={`landing-${menuOpen}-${waitlistOpen}`} onBackHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })} onOpenMenu={() => setMenuOpen(true)}>
      <header data-safe-area-sticky-top style={{ top: 'var(--safe-area-inset-top)' }} className={`site-header sticky z-40 border-b border-[#F2C94C]/45 bg-[#0B2417]/85 backdrop-blur-xl transition-shadow duration-300 ${headerCompact ? 'shadow-[0_14px_36px_rgba(3,12,7,0.5)]' : 'shadow-[0_6px_20px_rgba(3,12,7,0.32)]'}`}>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className={`flex items-center justify-between gap-2 transition-[padding] duration-300 sm:gap-3 ${headerCompact ? 'py-2' : 'py-3'}`}>
            <button type="button" onClick={() => goHeaderSection('top')} className="flex min-w-0 items-center rounded-xl" aria-label="FAaaS ? back to top"><FaaasLogo className={`max-w-[38vw] transition-all duration-300 ${headerCompact ? 'h-[34px] w-[88px] sm:h-[44px] sm:w-[113px]' : 'h-[38px] w-[98px] sm:h-[54px] sm:w-[139px]'}`} /></button>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Sections">
                {headerNavLink('Journey', 'journey')}
                {headerNavLink('Pilot', 'rice-roots-pilot')}
                {programsButton(false)}
                {headerNavLink('FAQ', 'faq')}
              </nav>
              {programsButton(true)}
              <button type="button" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-haspopup="dialog" aria-label={menuOpen ? 'Close menu' : 'Open menu'} className={`inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-full border px-3.5 py-2.5 text-[13.5px] font-extrabold backdrop-blur transition duration-300 active:scale-[0.98] sm:px-5 sm:text-[14px] ${menuOpen ? 'border-[#F2C94C]/80 bg-white/15 text-white' : 'border-white/40 bg-white/10 text-white hover:bg-white/20'}`}>
                <span aria-hidden="true" className="relative block h-[14px] w-[18px] shrink-0">
                  <span className={`absolute left-0 h-[2px] w-full rounded-full bg-current transition-all duration-300 ${menuOpen ? 'top-[6px] rotate-45' : 'top-0'}`} />
                  <span className={`absolute left-0 top-[6px] h-[2px] w-full rounded-full bg-current transition-all duration-300 ${menuOpen ? 'scale-x-0 opacity-0' : ''}`} />
                  <span className={`absolute left-0 h-[2px] w-full rounded-full bg-current transition-all duration-300 ${menuOpen ? 'top-[6px] -rotate-45' : 'top-[12px]'}`} />
                </span>
                Menu
              </button>
            </div>
          </div>
          <div role="navigation" aria-label="Sections on this page" className="grid grid-cols-3 border-t border-white/10 lg:hidden">
            {headerNavLink('Journey', 'journey', true)}
            {headerNavLink('Pilot', 'rice-roots-pilot', true)}
            {headerNavLink('FAQ', 'faq', true)}
          </div>
        </div>
        <div aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] bg-[linear-gradient(90deg,#F2C94C,#E8A33D)]" style={{ width: `${scrollProgress * 100}%` }} />
      </header>
      {menuOpen && (
        <div role="dialog" aria-modal="true" aria-label="Menu" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))]">
          <div className="flex min-h-full justify-end">
            <div onClick={e => e.stopPropagation()} className="flex w-full flex-col border-l border-[#F2C94C]/30 bg-[#0B2417] text-white opacity-100 shadow-2xl sm:max-w-md">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <p className="text-[13px] font-extrabold tracking-[0.18em] text-[#F2C94C]">MENU</p>
                <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-95"><X size={19} /></button>
              </div>
              <div className="flex-1 px-5 py-2">
                {menuGroups.map(group => (
                  <div key={group.id} className="border-b border-white/10 py-4 last:border-b-0">
                    <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-[#7EE2A8]">{group.label}</p>
                    <nav aria-label={group.label} className="mt-2 space-y-2">
                      {group.items.map(item => (
                        <button key={item.label} type="button" onClick={item.action} className="group flex min-h-[56px] w-full items-center gap-3 rounded-2xl bg-white px-3.5 py-3 text-left text-[16px] font-extrabold text-[#0E2E1F] opacity-100 shadow-[0_8px_20px_rgba(0,0,0,0.35)] transition hover:bg-[#FFF3C4] active:scale-[0.99]">
                          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#E8F2EB] text-[#1A7A4A]"><item.Icon size={20} strokeWidth={2.3} /></span>
                          <span className="min-w-0 flex-1 text-[#0E2E1F] [overflow-wrap:anywhere]">{item.label}</span>
                          <ChevronRight size={19} aria-hidden="true" className="shrink-0 text-[#1A7A4A] transition group-hover:translate-x-0.5" />
                        </button>
                      ))}
                    </nav>
                  </div>
                ))}
              </div>
              <p className="border-t border-white/10 px-5 py-4 text-[12px] font-semibold leading-relaxed text-[#9DB8A9]">Prototype views are for testing only. Agents do not get HQ access.</p>
            </div>
          </div>
        </div>
      )}
      <main id="top" className="landing">
        <section className="hero-premium relative overflow-x-clip text-[#FBF6EC]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'repeating-radial-gradient(circle at 88% 112%, rgba(242,201,76,0.12) 0 1px, transparent 1px 92px), linear-gradient(30deg, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(150deg, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: 'auto, 56px 56px, 56px 56px' }} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_190px_rgba(3,12,7,0.65)]" />
          <svg aria-hidden="true" viewBox="0 0 400 300" className="hero-float pointer-events-none absolute -right-10 top-8 hidden h-56 w-72 opacity-40 sm:block" fill="none" stroke="#F2C94C" strokeWidth="1.5"><polygon points="40,30 170,18 210,110 120,160 30,120" /><polygon points="170,18 320,30 350,120 210,110" /><polygon points="120,160 210,110 260,220 150,250 60,210" /></svg>
          <svg aria-hidden="true" viewBox="0 0 300 220" className="hero-float hero-float-2 pointer-events-none absolute -left-8 bottom-16 hidden h-44 w-60 opacity-30 md:block" fill="none" stroke="#A7F3D0" strokeWidth="1.5"><polygon points="30,40 150,25 190,110 100,160 20,120" /><polygon points="100,160 190,110 230,190 120,205" /></svg>
          <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
            <p className="landing-rise inline-flex items-center gap-2.5 rounded-full border border-[#F2C94C]/40 bg-white/[0.08] px-4 py-2 text-[12.5px] font-extrabold tracking-wide text-[#FDF6E3] backdrop-blur-md"><span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#F2C94C] shadow-[0_0_10px_rgba(242,201,76,0.9)]" />Ikwuano, Abia State · Rice and Cassava pilot</p>
            <h1 aria-label="No farmer should be invisible." className="font-display mt-6 max-w-3xl text-[clamp(2.75rem,10vw,5.4rem)] font-semibold leading-[1.04] text-[#FBF6EC]"><span aria-hidden="true" className="hero-word" style={{ '--d': '80ms' } as React.CSSProperties}>No</span>{' '}<span aria-hidden="true" className="hero-word" style={{ '--d': '200ms' } as React.CSSProperties}>farmer</span>{' '}<span aria-hidden="true" className="hero-word" style={{ '--d': '320ms' } as React.CSSProperties}>should</span>{' '}<span aria-hidden="true" className="hero-word" style={{ '--d': '440ms' } as React.CSSProperties}>be</span>{' '}<em aria-hidden="true" className="hero-word relative whitespace-nowrap font-semibold italic text-[#F2C94C]" style={{ '--d': '580ms' } as React.CSSProperties}>invisible.<svg aria-hidden="true" viewBox="0 0 220 14" preserveAspectRatio="none" className="hero-word-underline absolute -bottom-1 left-0 h-[0.32em] w-full"><path d="M3 10 C 60 3, 160 3, 217 8" fill="none" stroke="#F2C94C" strokeWidth="4" strokeLinecap="round" /></svg></em></h1>
            <p className="landing-rise landing-rise-3 mt-6 max-w-2xl text-[17.5px] leading-relaxed text-[#E8F2EB]/90 sm:text-[20px]">FAaaS gives every farmer a <strong className="font-extrabold text-[#FDF6E3]">named local agent</strong> from planting to sale. Each harvest bag can be <span className="font-bold text-[#F2C94C]">traced back to the farm it came from</span>. At the centre is our own model, built to <span className="font-bold text-[#F2C94C]">read cropland from satellite images</span>. We start with rice and cassava in Ikwuano, Abia State.</p>
            <ul aria-label="What FAaaS stands for" className="landing-rise landing-rise-4 mt-7 flex flex-wrap gap-2">
              {[{ label: 'Farmer support', Icon: HeartHandshake }, { label: 'Plot evidence', Icon: Shapes }, { label: 'Traceable harvest', Icon: Package }, { label: 'Fair sale', Icon: Scale }].map(({ label, Icon }, i) => (
                <li key={label} className="hero-subtopic inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13.5px] font-extrabold text-[#FDF6E3] backdrop-blur-md" style={{ '--i': i } as React.CSSProperties}><Icon size={16} aria-hidden="true" className="text-[#F2C94C]" />{label}</li>
              ))}
            </ul>
            <div className="landing-rise landing-rise-4 mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
              <button type="button" onClick={applyAsFarmer} className="hero-shine inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#14532D,#1A7A4A_55%,#2E9E5B)] px-5 py-3.5 text-[15px] font-extrabold text-white shadow-[0_16px_36px_rgba(242,201,76,0.22)] ring-1 ring-[#F2C94C]/60 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(242,201,76,0.32)] active:scale-[0.98] sm:text-[16px]">Apply as Farmer<ArrowRight size={18} aria-hidden="true" /></button>
              <button type="button" onClick={applyAsAgent} className="hero-shine inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#B45309,#D97706_55%,#E8A33D)] px-5 py-3.5 text-[15px] font-extrabold text-white shadow-[0_16px_36px_rgba(217,119,6,0.35)] ring-1 ring-[#FDE68A]/70 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(217,119,6,0.45)] active:scale-[0.98] sm:text-[16px]">Apply as Agent<ArrowRight size={18} aria-hidden="true" /></button>
            </div>
            <button type="button" onClick={() => openWaitlistForm()} className="landing-rise landing-rise-5 mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-bold text-[#E8F2EB]/75 underline decoration-[#F2C94C]/50 underline-offset-4 transition hover:text-[#F2C94C]">Outside Ikwuano? Join the waitlist for your LGA.<ArrowRight size={15} aria-hidden="true" /></button>
            <dl className="landing-rise landing-rise-5 mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {[
                { v: '27', l: 'farmers met in Awomukwu', Icon: Users, num: 'text-[#FBF6EC]' },
                { v: '17', l: 'had no government support', Icon: HeartHandshake, num: 'text-[#F5A524]' },
                { v: '20 hectares', l: 'first in Ikwuano', Icon: MapPin, num: 'text-[#FBF6EC]' },
                { v: '95%', l: 'of each sale stays with the farmer', Icon: Banknote, num: 'text-[#FBF6EC]' },
              ].map(({ v, l, Icon, num }) => <div key={l} className="rounded-2xl border border-[#F2C94C]/25 bg-white/[0.07] px-4 py-4 shadow-[0_14px_30px_rgba(3,12,7,0.35)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#F2C94C]/50 hover:bg-white/[0.10] sm:px-5"><Icon size={19} aria-hidden="true" className="text-[#F2C94C]" /><dt className="sr-only">{l}</dt><dd className={`font-display mt-2.5 font-semibold leading-none ${num} ${v === '20 hectares' ? 'whitespace-nowrap text-[clamp(1.2rem,3.4vw,1.8rem)]' : 'text-[clamp(1.55rem,4.5vw,2.2rem)]'}`}>{v}</dd><dd className="mt-1.5 text-[13px] font-semibold leading-snug text-[#DCE9DF]/85">{l}</dd></div>)}
            </dl>
          </div>
          <svg aria-hidden="true" viewBox="0 0 1440 44" preserveAspectRatio="none" className="relative block h-7 w-full"><defs><linearGradient id="heroGoldLine" x1="0" x2="1"><stop offset="0" stopColor="#F2C94C" stopOpacity="0" /><stop offset="0.5" stopColor="#F2C94C" /><stop offset="1" stopColor="#F2C94C" stopOpacity="0" /></linearGradient></defs><path d="M0,22 C360,42 1080,2 1440,22" fill="none" stroke="url(#heroGoldLine)" strokeWidth="2.5" strokeLinecap="round" /></svg>
        </section>
        <GreenScapeGovSection />
        <section id="problem" className="relative overflow-hidden bg-[#FBF3E4]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(30deg, #B45309 1px, transparent 1px), linear-gradient(150deg, #1A7A4A 1px, transparent 1px)', backgroundSize: '56px 56px' }} />
          <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="text-[12px] font-extrabold tracking-[0.18em] text-[#B45309]">THE PROBLEM WE SAW WITH OUR OWN EYES</p>
            <h2 className="font-display mt-4 max-w-3xl text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] text-[#0E2E1F]">When a farmer is not on record, help and buyers pass them by.</h2>
            <div className="mt-8 grid gap-0 overflow-hidden rounded-[1.6rem] bg-white shadow-[0_20px_50px_rgba(120,72,20,0.12)] sm:grid-cols-[minmax(0,16rem)_1fr]">
              <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#F2C94C] to-[#E8A33D] px-6 py-8 text-center sm:py-10">
                <p className="font-display text-[clamp(2.6rem,7vw,3.8rem)] font-bold leading-none text-[#0E2E1F]">17 of 27</p>
                <p className="mt-2 text-[13px] font-extrabold tracking-wide text-[#0E2E1F]/70">farmers we met in Awomukwu</p>
              </div>
              <div className="px-6 py-7 sm:px-8 sm:py-8">
                <p className="text-[16.5px] leading-relaxed text-[#344A3E]">In Awomukwu, 17 of the 27 farmers we met had received no government support at all. The rest got basically fertilizer. It is not that help does not exist. Help exists. But when nobody can say clearly who is farming, where each farm is, and where the produce came from, help cannot find the right door.</p>
                <p className="font-display mt-4 border-l-4 border-[#F2C94C] pl-4 text-[16px] italic leading-relaxed text-[#0E2E1F]">A farmer can work from morning till night, season after season, and still be invisible on paper. That is the pain we are fixing.</p>
              </div>
            </div>
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              {([
                { heading: 'Farmers miss help that fits them', emotional: 'The season does not wait for anybody.', accent: '#D97706', tint: '#FEF3C7', Icon: Sprout, items: [
                  'No clear record of who is farming, where the farm is, what is planted, or what stage the crop has reached, so help comes late, comes wrong, or does not come at all.',
                  'Real farmers can be missed while fake names collect the inputs meant for them.',
                  'Without farm records, a farmer has no proof to show for a loan, insurance, tractor service, or inputs on credit.',
                  'When pests, disease, flood, or dry weather strike, nobody knows which farms to rush to first.',
                  'Many plant with hope alone, not knowing who will buy, so the harvest spoils or is sold too cheap just to move it.',
                ] },
                { heading: 'Farmers miss better buyers', emotional: 'Good harvest should not beg for a good price.', accent: '#C05621', tint: '#FDEBD7', Icon: Package, items: [
                  'Big buyers and export buyers ask where the produce came from and how it was grown. Without proof, good produce is refused or bought cheap.',
                  'Good produce is mixed with poor produce, so the farmer who did careful work loses the extra pay for quality.',
                  'With no clear records, prices are not open, and quarrels over weight, quality, and payment are common.',
                  'If one bag is bad, buyers may reject produce from the whole community, because they cannot find the exact farm it came from.',
                  'Farmers who protect their soil and trees cannot be rewarded, because there is no proof linking the farm, the good practice, and the produce.',
                ] },
                { heading: 'Agent work cannot be checked', emotional: 'The agent who treks under the sun should be seen.', accent: '#0F766E', tint: '#CCFBF1', Icon: ClipboardCheck, items: [
                  'Visits written in notebooks can be lost, and nobody can check what truly happened on the farm.',
                  'Hardworking agents are not recognised, and neglected villages stay hidden.',
                  'Without a clear list of farmers and farms, agents cannot know who needs help first. Some places get too much attention, others get none.',
                ] },
                { heading: 'Buyers and government work with weak numbers', emotional: 'When the numbers are weak, everybody pays for the fear.', accent: '#0E2E1F', tint: '#D1FAE5', Icon: TrendingUp, items: [
                  'Buyers cannot plan how much produce will come, check where it came from, or meet the rules for safe and responsible buying. So they buy with fear, and they pay less.',
                  'Government cannot say with confidence how many farmers are active, how much land is planted, or whether support truly reached real farmers.',
                  'Roads, storage, water for farming, and processing are planned without clear farm data, and land changes are noticed late, after damage or disputes.',
                ] },
              ]).map((panel, gi) => (
                <article key={panel.heading} className="group relative overflow-hidden rounded-[1.5rem] bg-white p-6 shadow-[0_14px_36px_rgba(120,72,20,0.09)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(120,72,20,0.14)] sm:p-7">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ background: panel.accent }} />
                  <span aria-hidden="true" className="font-display pointer-events-none absolute -right-1 top-2 select-none text-[88px] font-bold leading-none" style={{ color: panel.tint }}>{String(gi + 1).padStart(2, '0')}</span>
                  <div className="relative">
                    <span className="grid h-12 w-12 place-items-center rounded-full" style={{ background: panel.tint, color: panel.accent }}><panel.Icon size={22} strokeWidth={2.2} /></span>
                    <h3 className="mt-4 text-[20px] font-extrabold leading-snug text-[#0E2E1F]">{panel.heading}</h3>
                    <p className="font-display mt-1.5 text-[16px] italic leading-snug" style={{ color: panel.accent }}>{panel.emotional}</p>
                    <ul className="mt-4 space-y-3">
                      {panel.items.map(item => <li key={item} className="flex gap-3 text-[15.5px] leading-relaxed text-[#344A3E]"><span aria-hidden="true" className="mt-[0.45em] grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ background: panel.tint, color: panel.accent }}><AlertTriangle size={11} strokeWidth={3} /></span><span>{item}</span></li>)}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-10 rounded-[1.6rem] bg-gradient-to-br from-[#0E2E1F] via-[#14532D] to-[#1A7A4A] px-6 py-10 text-center shadow-[0_24px_50px_rgba(14,46,31,0.28)] sm:px-10">
              <p className="mx-auto max-w-2xl text-[clamp(1.15rem,2.6vw,1.6rem)] font-extrabold leading-relaxed text-white">FAaaS keeps one clear record from farmer to buyer. Help can find the farmer. Buyers can trust the produce. Government can trust the numbers.</p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-1 gap-y-3" aria-label="Record chain: Farmer, Agent, Farm plot, Proof, Harvest, Bags, Buyer">{['Farmer', 'Agent', 'Farm plot', 'Proof', 'Harvest', 'Bags', 'Buyer'].map((step, i, arr) => <span key={step} className="flex items-center"><span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[13.5px] font-extrabold text-white ring-1 ring-white/25"><span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: ['#F2C94C', '#F59E0B', '#34D399', '#2DD4BF', '#F2C94C', '#FB923C', '#A7F3D0'][i] }} />{step}</span>{i < arr.length - 1 && <span aria-hidden="true" className="mx-1 h-px w-4 bg-white/40 sm:w-6" />}</span>)}</div>
            </div>
          </div>
        </section>


        <section id="benefits" className="bg-gradient-to-b from-[#FBF3E4] via-[#F3F7EE] to-[#EAF4EC]">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="text-[12px] font-extrabold tracking-[0.18em] text-[#1A7A4A]">WHAT FAaaS BRINGS</p>
            <h2 className="font-display mt-4 max-w-3xl text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] text-[#0E2E1F]">One clear record, and everybody can do their part well.</h2>
            <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-[#344A3E]">When the farmer is known, the farm is mapped, and the harvest can be traced, help stops guessing and starts reaching the right people.</p>
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {([
                { label: 'For farmers', heading: 'You are known. Your farm is known. Your harvest has a name.', Icon: Sprout, card: 'bg-[#EAF7EE] ring-[#BBE3C8]', iconBg: 'bg-[#1A7A4A] text-white', accent: '#1A7A4A', checkBg: 'bg-[#1A7A4A] text-white', text: 'text-[#1E3A2C]', items: [
                  'Help that fits your crop, your farm, and your season, not help that arrives after the season has passed you by.',
                  'A named agent close to home, who knows your name and stays with you from planting to sale.',
                  'A farm record that can open doors to inputs, loans, insurance, tractor service, and better buyers.',
                  'A fairer sale: you keep 95% of your sale, and if there is no sale, you pay nothing.',
                ] },
                { label: 'For agents', heading: 'Your community. Your farmers. Your good work, seen.', Icon: Users, card: 'bg-[#FEF6E0] ring-[#F0D9A0]', iconBg: 'bg-[#D97706] text-white', accent: '#B45309', checkBg: 'bg-[#D97706] text-white', text: 'text-[#3A2A12]', items: [
                  'Your own farmer list in your own community, farmers registered under your name and your unique Agent ID.',
                  'Clear tasks through WhatsApp, without needing to log in all the time.',
                  'Your visits and results are recorded, so the good work you do under the sun can be seen and recognised.',
                ] },
                { label: 'For buyers', heading: 'Buy with open eyes, not with fear.', Icon: Package, card: 'bg-[#E6F7F5] ring-[#A7E8E0]', iconBg: 'bg-[#0F766E] text-white', accent: '#0F766E', checkBg: 'bg-[#0F766E] text-white', text: 'text-[#143A36]', items: [
                  'Know exactly which farms each harvest bag came from.',
                  'Plan your expected volume early, and keep good quality separate so quality is rewarded.',
                  'Meet buyer rules on origin, safety, and responsible farming, with fewer quarrels over weight, quality, and payment.',
                ] },
                { label: 'For government and community', heading: 'True numbers you can stand on.', Icon: Building2, card: 'bg-[#0E2E1F] ring-[#1A7A4A]', iconBg: 'bg-[#F2C94C] text-[#0E2E1F]', accent: '#F2C94C', checkBg: 'bg-[#F2C94C] text-[#0E2E1F]', text: 'text-[#EAF4EC]', items: [
                  'True numbers: active farmers, planted area checked on the ground, and support delivered to real people.',
                  'Support reaches real farmers, with less lost to fake names.',
                  'Better planning for storage, roads, water, and processing, plus local agent jobs and a trusted name for Ikwuano produce.',
                ] },
              ]).map(card => (
                <article key={card.label} className={`rounded-[1.5rem] p-6 shadow-[0_16px_40px_rgba(14,46,31,0.10)] ring-1 transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_52px_rgba(14,46,31,0.16)] sm:p-8 ${card.card}`}>
                  <div className="flex items-center gap-4">
                    <span className={`grid h-13 w-13 shrink-0 place-items-center rounded-full ${card.iconBg}`} style={{ height: 52, width: 52 }}><card.Icon size={24} strokeWidth={2.2} /></span>
                    <p className="text-[12px] font-extrabold tracking-[0.16em]" style={{ color: card.accent }}>{card.label.toUpperCase()}</p>
                  </div>
                  <h3 className={`font-display mt-4 text-[clamp(1.35rem,3vw,1.7rem)] font-semibold leading-snug ${card.label === 'For government and community' ? 'text-white' : 'text-[#0E2E1F]'}`}>{card.heading}</h3>
                  <ul className="mt-5 space-y-3.5">{card.items.map(item => <li key={item} className={`flex gap-3 text-[15.5px] leading-relaxed ${card.text}`}><span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${card.checkBg}`}><Check size={14} strokeWidth={3} /></span><span>{item}</span></li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="core-technology" className="bg-[radial-gradient(52rem_26rem_at_92%_-6%,rgba(242,201,76,0.20),transparent_60%),radial-gradient(44rem_24rem_at_-8%_38%,rgba(26,122,74,0.12),transparent_58%),linear-gradient(180deg,#FDF9F0_0%,#FBF6EC_100%)]">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="landing-rise flex items-center gap-3 text-[12px] font-extrabold uppercase tracking-[0.22em] text-[#1A7A4A]"><span aria-hidden="true" className="h-[2px] w-10 rounded-full bg-[linear-gradient(90deg,#1A7A4A,#F2C94C)]" />Core technology</p>
            <h2 className="font-display landing-rise landing-rise-2 mt-4 max-w-3xl text-[clamp(2.1rem,5.5vw,3.6rem)] font-semibold leading-[1.04] text-[#0E2E1F]">We built a model that can <span className="bg-[linear-gradient(100deg,#1A7A4A_10%,#2E9E5B_45%,#C9A227_95%)] bg-clip-text italic text-transparent">read farmland</span>.</h2>
            <p className="landing-rise landing-rise-3 mt-5 max-w-3xl text-[16.5px] leading-relaxed text-[#344A3E] sm:text-[17.5px]">At the centre of FAaaS is <strong className="font-extrabold text-[#0E2E1F] underline decoration-[#F2C94C] decoration-[3px] underline-offset-4">our own image segmentation model</strong>. In simple words, it is software that separates a satellite image into meaningful parts. We <strong className="font-extrabold text-[#0E2E1F] underline decoration-[#F2C94C] decoration-[3px] underline-offset-4">built it from scratch</strong> to understand cropland and farmland, not as a generic map tool. It separates cropland from grassland, trees and tall vegetation, built-up areas, bare ground, and water.</p>
            <figure className="landing-rise landing-rise-4 group relative mt-9 overflow-hidden rounded-[24px] border border-[#C9A227]/50 shadow-[0_36px_80px_rgba(8,31,19,0.38),0_10px_28px_rgba(8,31,19,0.22)] ring-1 ring-[#1A7A4A]/25">
              <img src={coreTechFarmPolygonsImg} alt="Realistic 3D view of farmland separated into coloured farm polygons, with one plot marked for an agent to visit" loading="lazy" className="aspect-[4/3] w-full object-cover object-[50%_62%] transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none sm:aspect-[16/10]" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-[linear-gradient(180deg,transparent,rgba(6,24,15,0.55)_55%,rgba(6,24,15,0.88))]" />
              <figcaption className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-10 text-[13px] font-semibold leading-relaxed text-[#FBF6EC] sm:px-7 sm:pb-5 sm:text-[14.5px]">Illustration of farm plot shapes. The marked plot is the one an agent visits and confirms.</figcaption>
            </figure>
            <ul aria-label="Land types the model separates" className="landing-rise landing-rise-5 mt-4 flex flex-wrap gap-2">
              {[['Cropland', '#2E9E5B'], ['Grassland', '#A9C94C'], ['Trees and tall vegetation', '#14532D'], ['Built-up areas', '#B07A52'], ['Bare ground', '#C2A06B'], ['Water', '#3E7CB1']].map(([label, colour]) => <li key={label} className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-3 py-1.5 text-[12.5px] font-bold text-[#0E2E1F] shadow-[0_6px_18px_rgba(14,46,31,0.10)] backdrop-blur-md sm:text-[13px]"><span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/80" style={{ backgroundColor: colour }} />{label}</li>)}
            </ul>
            <div className="landing-rise landing-rise-6 mt-8 max-w-3xl">
              <p className="text-[16.5px] leading-relaxed text-[#344A3E] sm:text-[17.5px]">It does not stop at coloured pixels. It turns what it sees into clean polygon shapes on a map. A polygon is simply a shape drawn around one piece of land. Each polygon carries the size of the land, its location, its land type, and how it changes over time. When a polygon is linked to a farmer and an agent, it becomes part of that farm&apos;s <strong className="font-extrabold text-[#9A7B12]">Plot Passport</strong>.</p>
              <ul aria-label="What each polygon carries" className="mt-4 flex flex-wrap gap-2">
                {['Size of the land', 'Location', 'Land type', 'Change over time'].map(tag => <li key={tag} className="inline-flex items-center gap-2 rounded-full border border-[#1A7A4A]/25 bg-[#E8F2EB]/80 px-3 py-1.5 text-[12.5px] font-extrabold text-[#14532D]"><span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9A227]" />{tag}</li>)}
              </ul>
            </div>
            <ol aria-label="How the model is used" className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-3">
              {['Satellite image', 'Model reads the land', 'Farm polygons', 'Agent confirms', 'Better decisions'].map((step, i) => { const StepIcon = [Satellite, ScanLine, Shapes, MapPin, TrendingUp][i]; return <li key={step} className={`landing-rise landing-rise-${Math.min(i + 2, 6)} flex items-center gap-2`}><span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[13px] font-extrabold backdrop-blur-md sm:text-[13.5px] ${i === 2 ? 'bg-[linear-gradient(120deg,#F2C94C,#E8A33D)] text-[#0E2E1F] shadow-[0_10px_24px_rgba(201,162,39,0.35)]' : 'border border-[#1A7A4A]/20 bg-white/65 text-[#0E2E1F] shadow-[0_8px_20px_rgba(14,46,31,0.10)]'}`}><StepIcon size={16} aria-hidden="true" className={i === 2 ? 'text-[#0E2E1F]' : 'text-[#1A7A4A]'} />{step}</span>{i < 4 && <ArrowRight size={17} aria-hidden="true" className="core-arrow shrink-0 text-[#C9A227]" style={{ animationDelay: `${i * 0.28}s` }} />}</li>; })}
            </ol>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="landing-rise landing-rise-3 rounded-[1.6rem] bg-[linear-gradient(155deg,#081F13_0%,#0E2E1F_52%,#14532D_100%)] p-6 text-[#FBF6EC] shadow-[0_28px_56px_rgba(8,31,19,0.32)] sm:p-8">
                <h3 className="flex items-center gap-3 text-[19px] font-extrabold"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F2C94C]/20 text-[#F2C94C]"><Building2 size={19} aria-hidden="true" /></span>How HQ uses it</h3>
                <ul className="mt-5 space-y-3.5">{['See the full picture: how much land is planted, and where', 'Send support to the farms and communities that need it most', 'Plan expected harvest volume before harvest season', 'Notice land change early, such as flooding, clearing, or abandoned plots', 'Report true numbers, backed by mapped farm plots'].map(item => <li key={item} className="flex gap-3 text-[15.5px] leading-relaxed text-[#E4EFE6]"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#F2C94C] text-[#0E2E1F]"><Check size={14} strokeWidth={3.5} aria-hidden="true" /></span><span>{item}</span></li>)}</ul>
              </div>
              <div className="landing-rise landing-rise-4 rounded-[1.6rem] bg-[linear-gradient(155deg,#F7C948_0%,#E8A33D_48%,#C96F3B_100%)] p-6 text-[#3A2110] shadow-[0_28px_56px_rgba(160,90,30,0.32)] sm:p-8">
                <h3 className="flex items-center gap-3 text-[19px] font-extrabold"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/30 text-[#5C3410]"><Users size={19} aria-hidden="true" /></span>How agents use it</h3>
                <ul className="mt-5 space-y-3.5">{['See simple map tasks for your own community', 'Visit the exact plot the model has marked', 'Confirm the boundary, the crop, and the condition on the ground', 'Check any change the model noticed, and update the record'].map(item => <li key={item} className="flex gap-3 text-[15.5px] font-semibold leading-relaxed"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#0E2E1F] text-[#F2C94C]"><Check size={14} strokeWidth={3.5} aria-hidden="true" /></span><span>{item}</span></li>)}</ul>
                <p className="mt-5 rounded-2xl bg-white/30 px-4 py-3.5 text-[15.5px] font-extrabold leading-relaxed ring-1 ring-white/40">No map training needed. The model does the heavy reading, you confirm the truth.</p>
              </div>
            </div>
            <div className="landing-rise landing-rise-5 relative mt-6 overflow-hidden rounded-[1.6rem] bg-[linear-gradient(140deg,#081F13_0%,#0E2E1F_58%,#123B28_100%)] px-6 py-8 shadow-[0_28px_56px_rgba(8,31,19,0.32)] sm:px-10 sm:py-10">
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-[linear-gradient(180deg,#F2C94C,#C9A227)]" />
              <p className="font-display max-w-3xl text-[clamp(1.55rem,3.8vw,2.4rem)] font-semibold leading-snug text-white">The model points. The agent confirms. <span className="italic text-[#F2C94C]">HQ decides with evidence.</span></p>
              <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#B9CFC0]">Every plot an agent confirms makes our farmland data stronger, so the map improves as FAaaS grows from Ikwuano to new LGAs.</p>
            </div>
          </div>
        </section>
        <JourneySection onApplyFarmer={applyAsFarmer} onApplyAgent={applyAsAgent} />

        <ProgramsSection onJoinWaitlist={() => openWaitlistForm()} />


















        <PlainTalkFaqSection onApplyFarmer={applyAsFarmer} onApplyAgent={applyAsAgent} />

      </main>

      {waitlistOpen && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))]"><div className="flex min-h-full items-end justify-center sm:items-center"><div className="w-full max-w-xl rounded-t-[2rem] bg-white p-5 pb-8 shadow-2xl sm:rounded-[2rem]"><div className="flex items-start justify-between gap-3"><h2 className="font-display text-[26px] font-semibold">Join Waitlist for My LGA</h2><button onClick={() => setWaitlistOpen(false)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EEF2EF]" aria-label="Close waitlist"><X size={20} /></button></div>{(waitlistLga && waitlistLga !== 'Ikwuano') && <p role="status" className="mt-1 rounded-xl bg-[#FFF3C4] px-3 py-2 text-[14px] font-bold text-[#0E2E1F]">This program is in Ikwuano only for now. We will tell you when it reaches your LGA. You can still join the waitlist.</p>}{(waitlistLga === 'Ikwuano') && <p className="mt-1 text-[14px] font-bold text-[#5A6E63]">Ikwuano is active — join as a farmer for Rice + Cassava.</p>}{waitlistFormSaved ? <p role="status" className="mt-4 rounded-2xl bg-[#E8F2EB] px-4 py-3 text-[15px] font-extrabold text-[#1A7A4A]">You are on the waitlist for {waitlistLga}.</p> : <form onSubmit={submitWaitlistForm} className="mt-4"><label className="block text-[13px] font-bold">Name<input value={waitlistName} onChange={e => setWaitlistName(e.target.value)} placeholder="Your full name" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><label className="mt-3 block text-[13px] font-bold">Phone<input value={waitlistPhone} onChange={e => setWaitlistPhone(e.target.value)} placeholder="+15550000001" className="mt-1 w-full rounded-xl border border-[#DCE9DF] px-3 py-3" /></label><div className="mt-3"><LocationSelects value={{ state: waitlistState, lga: waitlistLga, clan: waitlistClan, ward: waitlistWard, autonomousCommunity: waitlistAutonomous, village: waitlistVillage, community: waitlistCommunity }} onChange={(patch) => { if ('state' in patch) setWaitlistState(patch.state || ''); if ('lga' in patch) setWaitlistLga(patch.lga || ''); if ('clan' in patch) setWaitlistClan(patch.clan || ''); if ('ward' in patch) setWaitlistWard(patch.ward || ''); if ('autonomousCommunity' in patch) setWaitlistAutonomous(patch.autonomousCommunity || ''); if ('village' in patch) { setWaitlistVillage(patch.village || ''); setWaitlistCommunity(patch.village || ''); } if ('community' in patch && !('village' in patch)) setWaitlistCommunity(patch.community || ''); }} /></div><label className="mt-3 block text-[13px] font-bold">Crop<select value={waitlistCrop} onChange={e => setWaitlistCrop(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DCE9DF] bg-white px-3 py-3"><option>Rice</option><option>Cassava</option><option>Other</option></select></label>{(waitlistLga && waitlistLga !== 'Ikwuano') ? <button className="mt-5 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Join Waitlist</button> : waitlistLga === 'Ikwuano' ? <button type="button" onClick={() => joinAsIkwuanoFarmer()} className="mt-5 w-full rounded-full bg-[#1A7A4A] px-5 py-4 text-[16px] font-extrabold text-white">Join as Farmer — Ikwuano</button> : null}</form>}</div></div></div>}
      <footer className="relative overflow-x-clip border-t-[3px] border-[#F2C94C] bg-[linear-gradient(160deg,#07180F_0%,#0E2E1F_48%,#14532D_100%)] text-white">
        <svg aria-hidden="true" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.10]" fill="none" stroke="#F2C94C" strokeWidth="1.4">
          <polygon points="60,80 260,50 340,190 180,270 50,200" />
          <polygon points="260,50 520,70 560,210 340,190" />
          <polygon points="180,270 340,190 430,340 260,420 140,360" />
          <polygon points="700,60 940,40 1020,180 820,240 680,170" />
          <polygon points="820,240 1020,180 1080,340 900,420 760,340" />
          <polygon points="430,340 560,210 700,300 640,450 480,460" />
          <path d="M-20,440 C220,395 400,465 640,430 C880,395 1040,460 1240,425" stroke="#7EE2A8" />
          <path d="M-20,470 C240,420 420,500 660,460 C900,420 1060,490 1240,450" stroke="#7EE2A8" />
          <path d="M-20,500 C260,455 460,530 700,490 C940,450 1080,520 1240,480" stroke="#7EE2A8" />
        </svg>
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pt-16">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.55fr_0.95fr_1.15fr_1.15fr_0.9fr_1.05fr] lg:gap-9">
            <div>
              <FaaasLogo className="h-[72px] w-[185px] max-w-full" />
              <p className="font-display mt-5 max-w-sm text-[clamp(1.35rem,2.6vw,1.7rem)] font-semibold leading-snug text-[#FDF6E3]">A named local agent for every farmer, and each harvest bag traced back to its farm.</p>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#B9CFC0]">For farmers generally, starting with rice and cassava in Ikwuano, Abia State.</p>
              <ul aria-label="FAaaS trust promises" className="mt-5 flex flex-wrap gap-2">
                {['Free to join', '95% stays with the farmer', 'No sale, no fee'].map(chip => <li key={chip} className="inline-flex items-center gap-1.5 rounded-full border border-[#F2C94C]/45 bg-white/[0.07] px-3 py-1.5 text-[12.5px] font-extrabold text-[#FDF6E3]"><Check size={13} strokeWidth={3.2} aria-hidden="true" className="text-[#F2C94C]" />{chip}</li>)}
              </ul>
            </div>
            <nav aria-label="Apply">
              <p className="text-[12px] font-extrabold tracking-[0.16em] text-[#F2C94C]">APPLY</p>
              <ul className="mt-3 space-y-1">
                <li><button type="button" onClick={applyAsFarmer} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Apply as Farmer</button></li>
                <li><button type="button" onClick={applyAsAgent} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Apply as Agent</button></li>
                <li><button type="button" onClick={() => openWaitlistForm()} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Join the Waitlist</button></li>
              </ul>
            </nav>
            <nav aria-label="Rice and Roots pilot">
              <p className="text-[12px] font-extrabold tracking-[0.16em] text-[#F2C94C]">RICE AND ROOTS PILOT</p>
              <ul className="mt-3 space-y-1">
                <li><button type="button" onClick={() => goSection('pilot')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">20 hectares first in Ikwuano</button></li>
                <li><button type="button" onClick={() => goSection('pilot')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Oboro, Ibere, Ariam/Usaka, Oloko</button></li>
                <li><button type="button" onClick={() => goSection('pilot')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Then across Abia State&apos;s 17 LGAs</button></li>
                <li><button type="button" onClick={() => goSection('pilot')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Toward 20 hectares in each of Nigeria&apos;s 774 LGAs</button></li>
              </ul>
            </nav>
            <nav aria-label="Trust and record">
              <p className="text-[12px] font-extrabold tracking-[0.16em] text-[#F2C94C]">TRUST AND RECORD</p>
              <ul className="mt-3 space-y-1">
                <li><button type="button" onClick={() => goSection('core-technology')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">One record for every checked farm plot</button></li>
                <li><button type="button" onClick={() => goSection('core-technology')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Farm plots mapped as polygons, checked by agents</button></li>
                <li><button type="button" onClick={() => goSection('faq')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">95% of each sale stays with the farmer</button></li>
                <li><button type="button" onClick={() => goSection('faq')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">No sale, no fee</button></li>
              </ul>
            </nav>
            <nav aria-label="Explore">
              <p className="text-[12px] font-extrabold tracking-[0.16em] text-[#F2C94C]">EXPLORE</p>
              <ul className="mt-3 space-y-1">
                <li><button type="button" onClick={() => goSection('pilot')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Programs</button></li>
                <li><button type="button" onClick={() => goSection('core-technology')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">Core Technology</button></li>
                <li><button type="button" onClick={() => goSection('journey')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">How It Works</button></li>
                <li><button type="button" onClick={() => goSection('faq')} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">FAQ</button></li>
              </ul>
            </nav>
            <nav aria-label="Policies">
              <p className="text-[12px] font-extrabold tracking-[0.16em] text-[#F2C94C]">POLICIES</p>
              <ul className="mt-3 space-y-1">
                {([['privacy', 'Privacy Policy'], ['terms', 'Terms of Use'], ['data', 'Data Protection'], ['farmer-agreement', 'Farmer Agreement'], ['agent-conduct', 'Agent Code of Conduct'], ['cookies', 'Cookie Notice']] as [PolicyKey, string][]).map(([key, label]) => (
                  <li key={key}><button type="button" onClick={() => setPolicyOpen(key)} aria-haspopup="dialog" className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-left text-[15.5px] font-bold text-[#EAF4EC] transition hover:text-[#F2C94C] hover:underline hover:underline-offset-4 active:scale-[0.98]">{label}</button></li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="mt-12 border-t border-white/15 pt-6">
            <div className="flex flex-col gap-2 text-[14px] text-[#9DB8A9] sm:flex-row sm:items-center sm:justify-between">
              <p>© 2026 FAaaS. All rights reserved.</p>
              <p>Starting in Ikwuano, Abia State, Nigeria.</p>
            </div>
            <p className="mt-3 max-w-3xl text-[12.5px] leading-relaxed text-[#7E968A]">The FAaaS name, logo, content, and platform are protected. No part may be copied or reused without written permission. Open-source components remain under their own licenses.</p>
          </div>
        </div>
      </footer>
      {policyDoc && <PolicyDialog doc={policyDoc} onClose={() => setPolicyOpen(null)} />}
      {appOverlay}
      </ViewErrorBoundary>
    </Shell>
  );
}
