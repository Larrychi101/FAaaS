import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell, Menu, X, Sprout, Wheat, Users, ShieldCheck, Handshake, Landmark, ChevronRight,
  Phone, MapPin, Camera, Check, Clock, AlertTriangle, MessageCircle, User, Home,
  ClipboardList, Image as ImageIcon, Package, Wallet, BarChart3, Settings, ArrowLeft,
  Lock, Search, Filter, Plus, Send, BadgeCheck, Leaf, Scale, FileText, Volume2,
  Minus, ChevronDown, Layers, Flag,
} from "lucide-react";
import heroUrl from "../assets/plain-mobile/e2f0032ee547e711-image_b6d47cac56d7.webp";
import riceUrl from "../assets/plain-mobile/48f527515f95816d-image_da33c18f83c9.webp";
import cassavaUrl from "../assets/plain-mobile/20b692958453b37d-image_880419ddd131.webp";

/* ---------- public application API ---------- */
const API_BASE = ((import.meta.env.PUBLIC_API_URL || import.meta.env.VITE_API_BASE_URL || "")).replace(/\/+$/, "");
async function api(path: string, body: any) {
  const r = await fetch(`${API_BASE}${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.message || j.error || "Could not submit the application");
  return j;
}

/* ---------- small helpers ---------- */
const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");
const phoneOk = (p: string) => /^(\+234|0)[789][01]\d{8}$/.test(p.replace(/[\s-]/g, ""));
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
let uid = 100;
const nid = (p: string) => p + (++uid);

function Btn({ children, onClick, kind = "green", full, disabled, small }: any) {
  const base = "inline-flex items-center justify-center gap-2 font-bold rounded-full transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none " +
    (small ? "min-h-[44px] px-4 text-sm " : "min-h-[52px] px-6 text-base ") + (full ? "w-full " : "");
  const styles: any = {
    green: "bg-[var(--green)] text-white hover:bg-[var(--green2)] shadow-[0_8px_20px_rgba(20,83,45,.25)]",
    gold: "bg-[var(--gold)] text-[#3a2a00] hover:bg-[var(--gold2)] shadow-[0_8px_20px_rgba(232,169,28,.35)]",
    line: "bg-white text-[var(--green)] border-2 border-[var(--green)] hover:bg-[var(--soft)]",
    soft: "bg-[var(--soft)] text-[var(--green)] hover:bg-[#e2ecd2]",
    danger: "bg-white text-[var(--red)] border-2 border-[#e5b8ae] hover:bg-[#fdf0ec]",
    dark: "bg-[var(--deep)] text-white hover:bg-[var(--green)]",
  };
  return <button type="button" disabled={disabled} onClick={onClick} className={base + styles[kind]}>{children}</button>;
}
function Card({ children, className = "" }: any) {
  return <div className={"bg-[var(--paper)] border border-[var(--line)] rounded-3xl p-5 shadow-[0_2px_14px_rgba(60,50,10,.05)] " + className}>{children}</div>;
}
function Tag({ children, tone = "soft" }: any) {
  const tones: any = {
    soft: "bg-[var(--soft)] text-[var(--green)]", gold: "bg-[var(--amber-bg)] text-[#7a5800]",
    red: "bg-[#fdf0ec] text-[var(--red)]", dark: "bg-[var(--green)] text-white", grey: "bg-[#eef0ea] text-[var(--muted)]",
  };
  return <span className={"inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full " + tones[tone]}>{children}</span>;
}
const statusTone = (s: string) => /accept|paid|ready|sold|done|booked|resolved/i.test(s) && !/not|failed/i.test(s) ? "dark" : /wait|more|marked/i.test(s) ? "gold" : /not|failed|sent back/i.test(s) ? "red" : "soft";
const plainPictureStatus = (c: any) => !c ? "Farm picture check waiting"
  : c.status === "Accepted" ? "Farm picture check accepted"
  : c.status === "Sent back to agent" ? "Agent will check farm again"
  : "Farm picture check waiting";
function Row({ label, value }: any) {
  return <div className="flex items-start justify-between gap-4 py-2 border-b border-dashed border-[var(--line)] last:border-0">
    <span className="text-sm text-[var(--muted)] font-medium shrink-0">{label}</span>
    <span className="text-sm font-bold text-right [overflow-wrap:anywhere]">{value}</span></div>;
}
function Field({ label, error, children, hint }: any) {
  return <label className="block">
    <span className="block text-sm font-bold mb-1.5">{label}</span>{children}
    {hint && !error && <span className="block text-xs text-[var(--muted)] mt-1">{hint}</span>}
    {error && <span className="flex items-center gap-1 text-sm font-semibold text-[var(--red)] mt-1.5"><AlertTriangle size={15} />{error}</span>}
  </label>;
}
const inputCls = "w-full min-h-[52px] rounded-2xl border-2 border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--green2)] placeholder:text-[#9aa79b]";
function TextIn(props: any) { return <input {...props} className={inputCls + (props.className || "")} />; }
function Sel({ value, onChange, options, placeholder }: any) {
  return <select value={value} onChange={e => onChange(e.target.value)} className={inputCls}>
    {placeholder && <option value="">{placeholder}</option>}
    {options.map((o: any) => <option key={o} value={o}>{o}</option>)}
  </select>;
}
function Sheet({ title, onClose, children, footer }: any) {
  return <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/55 pt-[max(1rem,var(--safe-area-inset-top))]" role="dialog" aria-label={title}>
    <div className="min-h-full flex items-end sm:items-center justify-center">
      <div className="bg-[var(--paper)] w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl max-h-none flex flex-col rise">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--line)] sticky top-0 bg-[var(--paper)] rounded-t-3xl z-10">
          <h2 className="font-display text-xl font-bold [overflow-wrap:anywhere]">{title}</h2>
          <button aria-label="Close" onClick={onClose} className="w-11 h-11 shrink-0 grid place-items-center rounded-full bg-[var(--soft)]"><X size={20} /></button>
        </div>
        <div className="px-5 py-4 space-y-4">{children}</div>
        {footer && <div className="sticky bottom-0 bg-[var(--paper)] border-t border-[var(--line)] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-col sm:flex-row gap-3">{footer}</div>}
      </div>
    </div>
  </div>;
}
function Nums({ items }: any) {
  return <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
    {items.map((it: any) => <div key={it.label} className="bg-[var(--paper)] border border-[var(--line)] rounded-3xl p-4">
      <div className="font-display text-[clamp(1.5rem,6vw,2.2rem)] font-black leading-none text-[var(--green)]">{it.value}</div>
      <div className="text-xs sm:text-sm font-semibold text-[var(--muted)] mt-1.5">{it.label}</div></div>)}
  </div>;
}
function SectionTitle({ children, sub }: any) {
  return <div className="mb-6 sm:mb-8"><h2 className="font-display text-[clamp(1.7rem,5.5vw,2.6rem)] font-black leading-tight">{children}</h2>
    {sub && <p className="text-[var(--muted)] mt-2 max-w-2xl leading-relaxed">{sub}</p>}</div>;
}

/* ---------- seed demo data ---------- */
const CLANS = ["Oboro", "Ibere", "Ariam/Usaka", "Oloko"];
const seedFarmers = [
  { id: "F1", name: "Adaeze Nwosu", phone: "08034561234", clan: "Oboro", ward: "Oboro Ward 2", community: "Nnono Oboro", village: "Umuagu", crop: "Rice", hectares: 1.2, status: "Accepted", agentId: "AGT-101", agreement: "Agreed by voice (Igbo)" },
  { id: "F2", name: "Chinedu Okafor", phone: "07051239876", clan: "Ibere", ward: "Ibere Ward 1", community: "Isiala Ibere", village: "Umueze", crop: "Cassava", hectares: 0.8, status: "Accepted", agentId: "AGT-102", agreement: "Signed" },
  { id: "F3", name: "Ngozi Eze", phone: "08123456789", clan: "Oloko", ward: "Oloko Ward 3", community: "Oloko", village: "Amaoba", crop: "Rice", hectares: 1.5, status: "Waiting", agentId: "", agreement: "Agreed by voice (Pidgin)" },
  { id: "F4", name: "Emeka Obi", phone: "09034567812", clan: "Ariam/Usaka", ward: "Ariam Ward 1", community: "Ariam Ala-Ala", village: "Umuokpo", crop: "Cassava", hectares: 2, status: "Accepted", agentId: "AGT-101", agreement: "Signed" },
  { id: "F5", name: "Chiamaka Ude", phone: "08067891234", clan: "Oboro", ward: "Oboro Ward 4", community: "Obuohia", village: "Umuawa", crop: "Cassava", hectares: 0.6, status: "Waiting", agentId: "", agreement: "Not yet agreed" },
  { id: "F6", name: "Ikechukwu Nnamdi", phone: "07089876543", clan: "Ibere", ward: "Ibere Ward 2", community: "Iyalu Ibere", village: "Amizi", crop: "Rice", hectares: 1, status: "More details asked", agentId: "AGT-103", agreement: "Agreed by voice (English)" },
  { id: "F7", name: "Uchechi Amadi", phone: "08156784321", clan: "Oloko", ward: "Oloko Ward 1", community: "Oloko", village: "Umuosisi", crop: "Rice", hectares: 0.9, status: "Accepted", agentId: "AGT-103", agreement: "Signed" },
  { id: "F8", name: "Obinna Kalu", phone: "09012348765", clan: "Ariam/Usaka", ward: "Usaka Ward 2", community: "Usaka Eleogu", village: "Umuire", crop: "Cassava", hectares: 1.4, status: "Waiting", agentId: "", agreement: "Agreed by voice (Igbo)" },
];
const seedAgents = [
  { id: "A1", agentId: "AGT-101", name: "Somtochukwu Ibe", phone: "08031234567", community: "Nnono Oboro", clan: "Oboro", language: "Igbo, English, Pidgin", experience: "5 years farming rice with family", status: "Accepted", why: "I know the farmers here by name." },
  { id: "A2", agentId: "AGT-102", name: "Blessing Anyanwu", phone: "07064567891", community: "Isiala Ibere", clan: "Ibere", language: "Igbo, Pidgin", experience: "Cassava farming and women group leader", status: "Accepted", why: "I want our cassava to reach buyers." },
  { id: "A3", agentId: "AGT-103", name: "Tochukwu Onuoha", phone: "08145678912", community: "Oloko", clan: "Oloko", language: "Igbo, English", experience: "Worked with a farmers group for 3 years", status: "Accepted", why: "Farmers here trust me to walk with them." },
  { id: "A4", agentId: "AGT-104", name: "Kelechi Madu", phone: "09056781234", community: "Ariam Ala-Ala", clan: "Ariam/Usaka", language: "Igbo, Pidgin", experience: "Rice farming since childhood", status: "Waiting", why: "I can visit farms near my village every week." },
];
const seedWork = [
  { id: "W1", title: "Check Ngozi Eze joining form", who: "Main office", urgency: "Urgent", status: "Waiting", detail: "Rice farmer in Oloko. No agent yet." },
  { id: "W2", title: "Look at photo proof from Somtochukwu Ibe", who: "Main office", urgency: "Urgent", status: "Waiting", detail: "Adaeze Nwosu rice farm, week 6 visit." },
  { id: "W3", title: "Find agent for Chiamaka Ude", who: "Main office", urgency: "Normal", status: "Waiting", detail: "Cassava farmer in Obuohia, Oboro." },
  { id: "W4", title: "Visit Emeka Obi cassava farm", who: "Somtochukwu Ibe", urgency: "Normal", status: "Waiting", detail: "Check water level in crop and take photo." },
];
const seedProof = [
  { id: "P1", farmer: "Adaeze Nwosu", agent: "Somtochukwu Ibe", note: "Rice is growing well. Water level in crop is good. No pest seen.", when: "Today, 9:40 am", status: "Waiting", place: "Demo farm place: Nnono Oboro (simulated)" },
  { id: "P2", farmer: "Emeka Obi", agent: "Somtochukwu Ibe", note: "Cassava leaves are strong. We cleared weeds together.", when: "Yesterday", status: "Accepted", place: "Demo farm place: Ariam Ala-Ala (simulated)" },
  { id: "P3", farmer: "Uchechi Amadi", agent: "Tochukwu Onuoha", note: "Rice nursery is ready to move to main farm.", when: "2 days ago", status: "Waiting", place: "Demo farm place: Oloko (simulated)" },
];
const seedHarvest = [
  { id: "H1", farmer: "Adaeze Nwosu", crop: "Rice", kg: 850, price: 620, status: "Ready to book", buyer: "", clan: "Oboro" },
  { id: "H2", farmer: "Chinedu Okafor", crop: "Cassava", kg: 1200, price: 180, status: "Ready to book", buyer: "", clan: "Ibere" },
  { id: "H3", farmer: "Emeka Obi", crop: "Cassava", kg: 900, price: 175, status: "Booked", buyer: "Abia Agro Buyers Ltd", clan: "Ariam/Usaka" },
  { id: "H4", farmer: "Uchechi Amadi", crop: "Rice", kg: 640, price: 610, status: "Sold", buyer: "Abia Agro Buyers Ltd", clan: "Oloko" },
];
const seedSales = [
  { id: "S1", harvestId: "H4", farmer: "Uchechi Amadi", crop: "Rice", total: 640 * 610, status: "Waiting payment", buyer: "Abia Agro Buyers Ltd" },
];
const seedRecords: any = {
  F1: { area: "1.2 hectares", water: "Good", edge: "Agent walked the farm edge", lastVisit: "Today", note: "Rice week 6. Agent visits every week." },
  F2: { area: "0.8 hectares", water: "A little low", edge: "Agent walked the farm edge", lastVisit: "3 days ago", note: "Cassava month 4." },
  F4: { area: "2 hectares", water: "Good", edge: "Farm edge check waiting", lastVisit: "Yesterday", note: "Cassava ready soon." },
  F7: { area: "0.9 hectares", water: "Good", edge: "Agent walked the farm edge", lastVisit: "2 days ago", note: "Harvest batch sold. Waiting payment." },
};
/* ---------- GreenScape farm picture check (simulated, Main Office only) ---------- */
const CLASS_INFO = [
  { key: "cropland", name: "Cropland", plain: "crop land", color: "#7fb069" },
  { key: "grassland", name: "Grassland", plain: "grass", color: "#d3d95f" },
  { key: "tall", name: "Tall vegetation", plain: "trees and tall bush", color: "#2d6a4f" },
  { key: "bare", name: "Bare ground", plain: "open soil", color: "#c08552" },
  { key: "built", name: "Built-up", plain: "houses", color: "#a08b7d" },
  { key: "water", name: "Water", plain: "stream or pond", color: "#4a90d9" },
  { key: "other", name: "Other", plain: "not clear", color: "#b8b8a8" },
];
const PIN_TYPES = ["Farm edge wrong here", "Grass not crop", "Tree cover", "Water here", "Bare ground", "Farmer says edge is different"];
const seedChecks = [
  { id: "PC1", farmerId: "F1", farmer: "Adaeze Nwosu", crop: "Rice", clan: "Oboro", community: "Nnono Oboro", hectares: 1.2, estimate: 1.1, status: "Agent marked spots to check", confidence: 82, perClass: { cropland: 88, grassland: 54, tall: 79 }, classes: { cropland: 46, grassland: 18, tall: 20, bare: 6, built: 4, water: 4, other: 2 }, polygon: "70,55 235,38 318,105 295,225 150,258 62,190", seed: 0, date: "Today", reason: "" },
  { id: "PC2", farmerId: "F2", farmer: "Chinedu Okafor", crop: "Cassava", clan: "Ibere", community: "Isiala Ibere", hectares: 0.8, estimate: 0.7, status: "Waiting for main office", confidence: 64, perClass: { cropland: 71, grassland: 46, tall: 68 }, classes: { cropland: 38, grassland: 26, tall: 14, bare: 10, built: 5, water: 2, other: 5 }, polygon: "95,70 260,52 330,140 270,240 120,235 70,150", seed: 3, date: "Yesterday", reason: "" },
  { id: "PC3", farmerId: "F4", farmer: "Emeka Obi", crop: "Cassava", clan: "Ariam/Usaka", community: "Ariam Ala-Ala", hectares: 2, estimate: 1.7, status: "Sent back to agent", confidence: 48, perClass: { cropland: 58, grassland: 39, tall: 61 }, classes: { cropland: 34, grassland: 30, tall: 12, bare: 12, built: 4, water: 3, other: 5 }, polygon: "55,85 210,45 345,95 320,235 165,265 48,205", seed: 6, date: "2 days ago", reason: "Grass and crop mixed" },
  { id: "PC4", farmerId: "F7", farmer: "Uchechi Amadi", crop: "Rice", clan: "Oloko", community: "Oloko", hectares: 0.9, estimate: 0.85, status: "Accepted", confidence: 88, perClass: { cropland: 92, grassland: 66, tall: 84 }, classes: { cropland: 52, grassland: 12, tall: 22, bare: 4, built: 3, water: 5, other: 2 }, polygon: "85,60 250,70 315,150 260,245 110,240 65,145", seed: 9, date: "3 days ago", reason: "Agent proof matches picture" },
  { id: "PC5", farmerId: "F6", farmer: "Ikechukwu Nnamdi", crop: "Rice", clan: "Ibere", community: "Iyalu Ibere", hectares: 1, estimate: 0.9, status: "Waiting for main office", confidence: 73, perClass: { cropland: 80, grassland: 58, tall: 74 }, classes: { cropland: 44, grassland: 22, tall: 16, bare: 7, built: 4, water: 4, other: 3 }, polygon: "75,45 240,60 325,130 285,230 135,250 60,160", seed: 12, date: "Today", reason: "" },
  { id: "PC6", farmerId: "F8", farmer: "Obinna Kalu", crop: "Cassava", clan: "Ariam/Usaka", community: "Usaka Eleogu", hectares: 1.4, estimate: 1.2, status: "Agent marked spots to check", confidence: 57, perClass: { cropland: 64, grassland: 42, tall: 70 }, classes: { cropland: 40, grassland: 24, tall: 18, bare: 8, built: 3, water: 2, other: 5 }, polygon: "60,75 225,40 335,115 300,240 145,260 55,175", seed: 15, date: "Yesterday", reason: "" },
];
const seedPins = [
  { id: "PIN1", checkId: "PC1", farmer: "Adaeze Nwosu", agent: "Somtochukwu Ibe", x: 24, y: 28, type: "Farm edge wrong here", note: "Edge follows the footpath here, not the straight line.", photo: "Photo proof waiting check", place: "North edge near footpath", status: "Waiting", reason: "" },
  { id: "PIN2", checkId: "PC1", farmer: "Adaeze Nwosu", agent: "Somtochukwu Ibe", x: 60, y: 58, type: "Grass not crop", note: "This patch is grass inside the rice farm.", photo: "Photo proof waiting check", place: "Middle of farm", status: "Waiting", reason: "" },
  { id: "PIN3", checkId: "PC1", farmer: "Adaeze Nwosu", agent: "Somtochukwu Ibe", x: 78, y: 24, type: "Tree cover", note: "Tall trees shade this corner.", photo: "Photo proof accepted", place: "Top right corner", status: "Accepted", reason: "Agent proof matches picture" },
  { id: "PIN4", checkId: "PC2", farmer: "Chinedu Okafor", agent: "Blessing Anyanwu", x: 45, y: 45, type: "Grass not crop", note: "Young cassava and grass look alike here.", photo: "No photo yet", place: "Middle of farm", status: "Waiting", reason: "" },
  { id: "PIN5", checkId: "PC2", farmer: "Chinedu Okafor", agent: "Blessing Anyanwu", x: 70, y: 72, type: "Bare ground", note: "Open soil where cassava did not grow.", photo: "Photo proof waiting check", place: "Bottom right", status: "Waiting", reason: "" },
  { id: "PIN6", checkId: "PC3", farmer: "Emeka Obi", agent: "Somtochukwu Ibe", x: 35, y: 65, type: "Farmer says edge is different", note: "Farmer says his edge reaches the big tree.", photo: "Photo proof waiting check", place: "Left edge near big tree", status: "Sent back", reason: "Pin needs ground check" },
  { id: "PIN7", checkId: "PC3", farmer: "Emeka Obi", agent: "Somtochukwu Ibe", x: 82, y: 40, type: "Water here", note: "Small stream crosses this side in rainy season.", photo: "No photo yet", place: "Right edge near stream", status: "Waiting", reason: "" },
  { id: "PIN8", checkId: "PC4", farmer: "Uchechi Amadi", agent: "Tochukwu Onuoha", x: 66, y: 30, type: "Tree cover", note: "Trees at farm edge confirmed on ground.", photo: "Photo proof accepted", place: "Top edge", status: "Resolved", reason: "Correction pins resolved" },
  { id: "PIN9", checkId: "PC5", farmer: "Ikechukwu Nnamdi", agent: "Tochukwu Onuoha", x: 30, y: 70, type: "Farm edge wrong here", note: "Edge cuts through neighbour fallow land here.", photo: "Photo proof waiting check", place: "Bottom left edge", status: "Waiting", reason: "" },
  { id: "PIN10", checkId: "PC6", farmer: "Obinna Kalu", agent: "Somtochukwu Ibe", x: 52, y: 50, type: "Grass not crop", note: "Grass patch between cassava rows.", photo: "No photo yet", place: "Middle of farm", status: "Waiting", reason: "" },
];
const seedNeeds = [
  { id: "N1", crop: "Rice", kg: 2000, whenPay: "Pay 3 days after crop reaches buyer store" },
  { id: "N2", crop: "Cassava", kg: 3000, whenPay: "Pay on the day crop is picked up" },
];

const POLICIES: any = {
  Privacy: ["We keep your name, phone number, farm place, and farm record so your agent and main office can work with you.", "We do not sell your details. Buyer sees crop and harvest batch details needed to buy.", "This is a demo page. Demo records here are for showing how FAaaS will work."],
  Terms: ["Joining is free. We will stay with you from planting to sale. When your crop sells, you keep 95%. FAaaS keeps 5%. If no sale, no fee.", "FAaaS is starting in Ikwuano, Abia State, with rice and cassava. Other places join the waitlist for now.", "Demo pages use simulated records. They are not live payment, message, or government records."],
  "Farmer Agreement": ["Your agent can read this agreement aloud in English, Igbo, or Pidgin before you agree.", "You can agree by voice or by signature. No NIN is required to join.", "Joining is free. When your crop sells, you keep 95%. FAaaS keeps 5%. If no sale, no fee.", "You agree that your agent can visit your farm, take farm photos, and send photo proof to main office."],
  "Agent Rules": ["Know your farmers by name. Walk the farm with the farmer. Stay from planting to sale.", "Send true photo proof and true notes. Main office checks every proof.", "Never collect money from a farmer for joining. Joining is free.", "Your Agent ID starts working only after main office accepts you."],
  Contact: ["FAaaS Main Office (demo): Ikwuano, Abia State.", "Phone (demo): 0803 000 0000. Email (demo): hello@faaas.example", "Farmers without phone can speak to a local agent in Oboro, Ibere, Ariam/Usaka, or Oloko."],
};
const FAQS = [
  ["What does agent do?", "Your agent knows your name, walks your farm with you, helps you follow good planting steps, takes photo proof of visits, and stays with you from planting to sale."],
  ["Why small BLE device?", "The small device helps prove the agent truly visited your farm. It works with the agent phone, even where network is weak. It is demo and simulated on this page."],
  ["Does device replace agent?", "No. The device helps agent prove visit and farm record. Human agent still knows farmer and walks farm. The device cannot know your name or see your crop problem."],
  ["Is joining free?", "Yes. Joining is free. We will stay with you from planting to sale. When your crop sells, you keep 95%. FAaaS keeps 5%. If no sale, no fee."],
  ["What if farmer has no agent?", "Join anyway. Main office will find agent near your community and tell you the agent name."],
  ["What if farmer is outside Ikwuano?", "This program is in Ikwuano only for now. Join the waitlist for your LGA and we will tell you when FAaaS reaches your place."],
  ["How does farmer get paid?", "When buyer pays for your harvest batch, you keep 95% and FAaaS keeps 5%. Main office shows you the sale and payment status on your page and through your agent."],
  ["Does farm picture check decide land ownership?", "No. Farm picture check can point to possible crop area. Agent confirms on the farm. Main office decides with proof. It does not decide land ownership, legal farm edge, farmer record, or exact harvest amount."],
];

export default function App() {
  const [view, setView] = useState("landing");
  const [farmers, setFarmers] = useState<any[]>(seedFarmers);
  const [agents, setAgents] = useState<any[]>(seedAgents);
  const [work, setWork] = useState<any[]>(seedWork);
  const [proof, setProof] = useState<any[]>(seedProof);
  const [harvest, setHarvest] = useState<any[]>(seedHarvest);
  const [sales, setSales] = useState<any[]>(seedSales);
  const [records, setRecords] = useState<any>(seedRecords);
  const [checks, setChecks] = useState<any[]>(seedChecks);
  const [pins, setPins] = useState<any[]>(seedPins);
  const [needs, setNeeds] = useState<any[]>(seedNeeds);
  const [messages, setMessages] = useState<any[]>([
    { id: "M1", to: "Adaeze Nwosu", text: "Your agent Somtochukwu visited today. Photo proof sent to main office. (simulated message)", when: "Today" },
    { id: "M2", to: "Main office", text: "Uchechi Amadi rice sale is waiting payment. (simulated message)", when: "Yesterday" },
  ]);
  const [changes, setChanges] = useState<any[]>([{ id: "C1", text: "Demo records loaded for Ikwuano pilot.", when: "Today" }]);
  const [toasts, setToasts] = useState<any[]>([]);
  const [sheet, setSheet] = useState<any>(null); // {title, body, footer}
  const [profiles, setProfiles] = useState<any>({
    office: { name: "Nkiru Obi", phone: "08030001122", email: "office@faaas.example", place: "Ikwuano Main Office", extra: "", extraLabel: "Office place", locked: "Role: Main office" },
    agent: { name: "Somtochukwu Ibe", phone: "08031234567", email: "", place: "Nnono Oboro", extra: "Igbo, English, Pidgin", extraLabel: "Languages you speak", locked: "Agent ID: AGT-101 (checked by main office)" },
    farmer: { name: "Adaeze Nwosu", phone: "08034561234", email: "", place: "Umuagu, Nnono Oboro", extra: "1.2", extraLabel: "Farm size (hectares)", locked: "Clan and ward: Oboro, Oboro Ward 2 (checked by main office)" },
    buyer: { name: "Abia Agro Buyers Ltd", phone: "07040003344", email: "buy@abiaagro.example", place: "Umuahia", extra: "5000", extraLabel: "How much buyer can buy (kg)", locked: "Buyer name checked by main office" },
  });

  const toast = (text: string) => { const id = nid("T"); setToasts(t => [...t, { id, text }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200); };
  const act = (text: string, msgTo?: string | string[], msgText?: string) => {
    toast(text);
    setChanges(c => [{ id: nid("C"), text, when: "Just now" }, ...c]);
    if (msgTo) {
      const tos = Array.isArray(msgTo) ? msgTo : [msgTo];
      setMessages(m => [...tos.map(to => ({ id: nid("M"), to, text: (msgText || text) + " (simulated message)", when: "Just now" })), ...m]);
    }
  };

  const ctx: any = {
    view, setView, farmers, setFarmers, agents, setAgents, work, setWork, proof, setProof,
    harvest, setHarvest, sales, setSales, records, setRecords, checks, setChecks, pins, setPins,
    needs, setNeeds, messages, changes, act, toast, setSheet, profiles, setProfiles,
  };
  const go = (v: string) => { setView(v); window.scrollTo({ top: 0 }); };
  ctx.go = go;

  return (
    <div data-safe-area-inset-root className="min-h-screen bg-[var(--cream)] overflow-x-clip" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      {view === "landing" && <Landing ctx={ctx} />}
      {view === "joinFarmer" && <JoinFarmer ctx={ctx} />}
      {view === "joinAgent" && <JoinAgent ctx={ctx} />}
      {["office", "agent", "farmer", "buyer"].includes(view) && <DemoPage key={view} ctx={ctx} role={view} />}

      {sheet && <Sheet title={sheet.title} onClose={() => setSheet(null)} footer={sheet.footer}>{sheet.body}</Sheet>}

      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-[380px] z-[90] space-y-2 pointer-events-none">
        {toasts.map(t => <div key={t.id} className="toastin bg-[var(--deep)] text-white rounded-2xl px-4 py-3.5 shadow-xl flex gap-2.5 items-start">
          <BadgeCheck size={20} className="text-[var(--gold2)] shrink-0 mt-0.5" /><span className="text-sm font-semibold [overflow-wrap:anywhere]">{t.text}</span></div>)}
      </div>
    </div>
  );
}

/* ================= LANDING ================= */
function Logo({ onClick, light }: any) {
  return <button onClick={onClick} aria-label="FAaaS home" className="flex items-center gap-2 min-h-[48px]">
    <span className="w-10 h-10 rounded-2xl bg-[var(--green)] grid place-items-center text-[var(--gold2)]"><Sprout size={22} /></span>
    <span className={"font-display text-2xl font-black tracking-tight " + (light ? "text-white" : "text-[var(--deep)]")}>FAaaS</span>
  </button>;
}
function Landing({ ctx }: any) {
  const [menu, setMenu] = useState(false);
  const jump = (id: string) => { setMenu(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };
  const policy = (name: string) => ctx.setSheet({
    title: name,
    body: <div className="space-y-3">{POLICIES[name].map((p: string) => <p key={p} className="leading-relaxed text-[15px]">{p}</p>)}</div>,
    footer: <Btn full onClick={() => ctx.setSheet(null)}>Close</Btn>,
  });
  return <div>
    <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-50 bg-[var(--cream)]/95 backdrop-blur border-b border-[var(--line)]">
      <div className="max-w-6xl mx-auto px-2.5 sm:px-4 h-[68px] flex items-center gap-0.5 sm:gap-5">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="FAaaS home" className="flex items-center gap-1.5 min-h-[48px] shrink-0">
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[var(--green)] grid place-items-center text-[var(--gold2)]"><Sprout size={20} /></span>
          <span className="font-display text-lg sm:text-2xl font-black tracking-tight text-[var(--deep)]">FAaaS</span>
        </button>
        <nav className="hidden md:flex items-center gap-1 ml-4">
          {[["Journey", "journey"], ["Pilot", "pilot"], ["FAQ", "faq"]].map(([l, id]) =>
            <button key={id} onClick={() => jump(id)} className="min-h-[48px] px-4 font-bold text-[var(--green)] rounded-full hover:bg-[var(--soft)]">{l}</button>)}
        </nav>
        <div className="ml-auto flex items-center gap-0 sm:gap-2 shrink-0">
          <button onClick={() => jump("journey")} className="md:hidden min-h-[48px] px-1 font-bold text-[13px] text-[var(--green)]">Journey</button>
          <button onClick={() => jump("pilot")} className="md:hidden min-h-[48px] px-1 font-bold text-[13px] text-[var(--green)]">Pilot</button>
          <button onClick={() => jump("faq")} className="md:hidden min-h-[48px] px-1 font-bold text-[13px] text-[var(--green)]">FAQ</button>
          <div className="relative">
            <button aria-label="Menu" onClick={() => setMenu(!menu)} className="min-h-[48px] px-1.5 sm:px-3 flex items-center gap-1.5 font-bold text-[var(--green)] rounded-full hover:bg-[var(--soft)]"><Menu size={20} /><span className="hidden lg:inline">Menu</span></button>
            {menu && <div className="absolute right-0 top-[54px] w-64 bg-white border border-[var(--line)] rounded-3xl shadow-2xl p-2 z-50 rise">
              {[["Join as Farmer", () => ctx.go("joinFarmer")], ["Join as Agent", () => ctx.go("joinAgent")],
                ["Open Demo Pages", () => ctx.go("office")], ["Contact", () => policy("Contact")]].map(([l, fn]: any) =>
                <button key={l} onClick={() => { setMenu(false); fn(); }} className="w-full text-left min-h-[52px] px-4 rounded-2xl font-bold hover:bg-[var(--soft)] flex items-center justify-between">{l}<ChevronRight size={17} className="text-[var(--muted)]" /></button>)}
              <div className="border-t border-[var(--line)] mt-1 pt-1 px-4 py-2 text-xs font-bold text-[var(--muted)]">DEMO PAGES</div>
              {[["Main Office demo", "office"], ["Agent demo", "agent"], ["Farmer demo", "farmer"], ["Bulk Buyer demo", "buyer"]].map(([l, v]) =>
                <button key={v} onClick={() => { setMenu(false); ctx.go(v); }} className="w-full text-left min-h-[48px] px-4 rounded-2xl font-semibold hover:bg-[var(--soft)]">{l}</button>)}
            </div>}
          </div>
          <button onClick={() => jump("programs")} className="min-h-[48px] px-3 sm:px-6 rounded-full bg-[var(--gold)] text-[#3a2a00] text-sm sm:text-base font-extrabold shadow hover:bg-[var(--gold2)] shrink-0">Programs</button>
        </div>
      </div>
    </header>

    {/* HERO */}
    <section className="max-w-6xl mx-auto px-4 pt-4 sm:pt-8">
      <div className="relative rounded-[2rem] overflow-hidden min-h-[560px] sm:min-h-[600px] flex items-end">
        <img src={heroUrl.src} alt="Farmer and agent walking together in a rice and cassava farm" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07240f]/95 via-[#07240f]/55 to-transparent" />
        <div className="relative p-5 sm:p-10 max-w-2xl text-white rise">
          <Tag tone="gold"><MapPin size={13} /> Starting in Ikwuano, Abia State · Demo</Tag>
          <h1 className="font-display text-[clamp(2.3rem,8vw,4.2rem)] font-black leading-[1.04] mt-4">FAaaS is for every farmer.</h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-white/92">
            Starting in Abia State with <strong>Ikwuano Rice and Roots</strong>. Your local agent knows your name,
            walks your farm with you, and stays with you from planting to sale. Rice and cassava are the first pilot crops.
          </p>
          <p className="mt-3 font-bold text-[var(--gold2)]">Joining is free. When your crop sells, you keep 95%. FAaaS keeps 5%. If no sale, no fee.</p>
          <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3">
            <Btn kind="gold" onClick={() => jump("programs")}>See Programs</Btn>
            <Btn onClick={() => ctx.go("joinFarmer")}>Join as Farmer</Btn>
            <button onClick={() => ctx.go("joinAgent")} className="min-h-[52px] px-6 rounded-full border-2 border-white/80 text-white font-bold hover:bg-white/10">Join as Agent</button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        {[["20 hectares", "first pilot farms in Ikwuano"], ["4 clans", "Oboro · Ibere · Ariam/Usaka · Oloko"], ["95% to farmer", "when crop sells, 5% to FAaaS"], ["Free to join", "no sale, no fee"]].map(([a, b]) =>
          <div key={a} className="bg-[var(--paper)] border border-[var(--line)] rounded-3xl p-4">
            <div className="font-display text-xl sm:text-2xl font-black text-[var(--green)]">{a}</div>
            <div className="text-xs sm:text-sm text-[var(--muted)] font-medium mt-1">{b}</div></div>)}
      </div>
    </section>

    {/* HOW IT WORKS */}
    <section id="journey" className="max-w-6xl mx-auto px-4 py-14 sm:py-20">
      <SectionTitle sub="Simple steps. One person stays with you the whole way — your local agent.">How it works</SectionTitle>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          [Users, "1. Join free", "Join as farmer or agent. Main office checks your form. No NIN is required."],
          [Sprout, "2. Agent walks your farm", "Your agent knows your name, sees your farm, and helps you plant rice or cassava well."],
          [Camera, "3. Proof at every visit", "Agent sends photo proof. Main office checks it. Your Farm Record Card grows step by step."],
          [Wallet, "4. Sell and get paid", "Buyer who buys in bulk books your harvest batch. You keep 95%. FAaaS keeps 5%."],
        ].map(([Icon, t, d]: any) => <Card key={t} className="hover:-translate-y-1 transition">
          <span className="w-12 h-12 rounded-2xl bg-[var(--soft)] grid place-items-center text-[var(--green)]"><Icon size={24} /></span>
          <h3 className="font-display text-xl font-bold mt-4">{t}</h3><p className="text-[var(--muted)] mt-2 leading-relaxed text-[15px]">{d}</p></Card>)}
      </div>

      <div className="mt-6 bg-[var(--deep)] text-white rounded-[2rem] p-6 sm:p-10 grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          <h3 className="font-display text-[clamp(1.6rem,5vw,2.3rem)] font-black leading-tight">Why farmers need support</h3>
          <p className="mt-4 text-white/85 leading-relaxed">Many small farmers plant alone, buy inputs alone, and look for buyer alone. Support that is promised far away often does not reach the farm. FAaaS starts near home: a local agent from your own community who knows your name and walks your farm.</p>
          <p className="mt-3 text-white/85 leading-relaxed">We write down every visit, every farm record, and every sale, so farmer, buyer, and government can follow where crop came from.</p>
        </div>
        <div className="lg:col-span-2 bg-white/10 border border-white/15 rounded-3xl p-5">
          <div className="text-sm font-bold text-[var(--gold2)]">WHAT WE HEARD IN AWOMUKWU</div>
          <div className="flex items-end gap-3 mt-3"><span className="font-display text-6xl font-black leading-none">27</span><span className="font-semibold pb-1">farmers spoken with</span></div>
          <div className="mt-4 space-y-3 text-[15px]">
            <p><strong className="text-[var(--gold2)]">17 farmers</strong> said no government support reached them.</p>
            <p>The rest said <strong className="text-[var(--gold2)]">fertilizer only</strong> reached them.</p>
          </div>
        </div>
      </div>
    </section>

    {/* BENEFITS */}
    <section className="bg-[var(--soft)]/70 border-y border-[var(--line)]">
      <div className="max-w-6xl mx-auto px-4 py-14 sm:py-20">
        <SectionTitle>Good for everybody who touches the crop</SectionTitle>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            [Sprout, "For farmers", "Free to join. Agent stays from planting to sale. You keep 95% when crop sells."],
            [Users, "For agents", "Work near your own community. Your visits and photo proof are checked and recorded."],
            [Package, "For buyers who buy in bulk", "See harvest batches early. Know where crop came from before you book it."],
            [Landmark, "For government", "One record from ward to federal: farmer, plot, agent visits, harvest batch, buyer, payment."],
          ].map(([Icon, t, d]: any) => <Card key={t}>
            <span className="w-12 h-12 rounded-2xl bg-[var(--amber-bg)] grid place-items-center text-[#7a5800]"><Icon size={24} /></span>
            <h3 className="font-display text-xl font-bold mt-4">{t}</h3><p className="text-[var(--muted)] mt-2 leading-relaxed text-[15px]">{d}</p></Card>)}
        </div>
      </div>
    </section>

    {/* PILOT */}
    <section id="pilot" className="max-w-6xl mx-auto px-4 py-14 sm:py-20">
      <SectionTitle sub="We start small, prove it works, then grow step by step.">Pilot: where FAaaS starts</SectionTitle>
      <div className="grid md:grid-cols-3 gap-4">
        {[
          ["First", "20 hectares in Ikwuano", "Across the four clans: Oboro, Ibere, Ariam/Usaka, and Oloko. Rice and cassava only."],
          ["Next", "All Abia — 17 LGAs", "After Ikwuano works well, FAaaS grows to every LGA in Abia State."],
          ["Long term", "20 hectares per LGA, Nigeria 774 LGAs", "The same simple steps, LGA by LGA, with local agents who know farmers by name."],
        ].map(([k, t, d], i) => <div key={t} className={"rounded-[2rem] p-6 border " + (i === 0 ? "bg-[var(--green)] text-white border-[var(--green)]" : "bg-[var(--paper)] border-[var(--line)]")}>
          <Tag tone={i === 0 ? "gold" : "soft"}>{k}</Tag>
          <h3 className="font-display text-2xl font-black mt-4 leading-tight">{t}</h3>
          <p className={"mt-2 leading-relaxed text-[15px] " + (i === 0 ? "text-white/85" : "text-[var(--muted)]")}>{d}</p></div>)}
      </div>
    </section>

    {/* PROGRAMS */}
    <section id="programs" className="max-w-6xl mx-auto px-4 pb-14 sm:pb-20">
      <SectionTitle sub="Two first pilot crops. Joining is free for both.">Programs</SectionTitle>
      <div className="grid md:grid-cols-2 gap-5">
        {[
          { img: riceUrl.src, alt: "Rice farm in Ikwuano", name: "Ikwuano Rice", who: "Rice farmers in Oboro, Ibere, Ariam/Usaka, and Oloko with farm land ready this season.", agent: "Walks your rice farm every week, checks water level in crop, sends photo proof to main office.", get: "Help from planting to sale, Farm Record Card, and buyer who buys in bulk when harvest is ready. You keep 95%." },
          { img: cassavaUrl.src, alt: "Cassava farm in Ikwuano", name: "Ikwuano Roots — Cassava", who: "Cassava farmers in the four clans who want steady help and a ready buyer at harvest.", agent: "Checks your cassava growth, helps with weeding time, and records every visit with photo proof.", get: "Help from planting to sale, Farm Record Card, and harvest batch booking. You keep 95% when crop sells." },
        ].map(p => <article key={p.name} className="bg-[var(--paper)] border border-[var(--line)] rounded-[2rem] overflow-hidden shadow-sm flex flex-col">
          <div className="aspect-[4/3] overflow-hidden"><img src={p.img} alt={p.alt} className="w-full h-full object-cover hover:scale-105 transition duration-500" /></div>
          <div className="p-6 flex flex-col grow">
            <h3 className="font-display text-3xl font-black">{p.name}</h3>
            <div className="mt-4 space-y-3 text-[15px] leading-relaxed">
              <p><strong>Who it is for:</strong> <span className="text-[var(--muted)]">{p.who}</span></p>
              <p><strong>What agent does:</strong> <span className="text-[var(--muted)]">{p.agent}</span></p>
              <p><strong>What farmer gets:</strong> <span className="text-[var(--muted)]">{p.get}</span></p>
            </div>
            <div className="mt-6 pt-2 mt-auto"><Btn full kind="gold" onClick={() => ctx.go("joinFarmer")}>Join as Farmer</Btn></div>
          </div>
        </article>)}
      </div>
    </section>

    {/* GOVERNMENT EVIDENCE */}
    <section className="bg-[var(--deep)] text-white">
      <div className="max-w-6xl mx-auto px-4 py-14 sm:py-20">
        <h2 className="font-display text-[clamp(1.8rem,6vw,3rem)] font-black leading-tight max-w-3xl">Evidence government can follow, from ward to federal</h2>
        <p className="mt-4 text-white/85 text-lg leading-relaxed max-w-3xl">FAaaS links farmer, plot, agent visits, harvest batch, buyer, and payment into one record for ward, LGA, state, and federal review.</p>
        <div className="flex flex-wrap items-center gap-2 mt-8">
          {["Farmer", "Plot", "Agent visits", "Harvest batch", "Buyer", "Payment"].map((s, i, a) =>
            <span key={s} className="flex items-center gap-2">
              <span className="bg-white/10 border border-white/20 rounded-full px-4 py-2.5 font-bold text-sm">{s}</span>
              {i < a.length - 1 && <ChevronRight size={16} className="text-[var(--gold2)]" />}
            </span>)}
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          {[["Ward and LGA", "See which farmers joined, which agent visits them, and what proof was checked."],
            ["State", "See pilot hectares, crops, harvest batches, and sales across Abia LGAs."],
            ["Federal", "Follow the same record up. No separate story for each level."]].map(([t, d]) =>
            <div key={t} className="bg-white/10 border border-white/15 rounded-3xl p-5">
              <h3 className="font-display text-xl font-bold">{t}</h3><p className="text-white/80 mt-2 text-[15px] leading-relaxed">{d}</p></div>)}
        </div>
        <p className="mt-6 text-sm text-white/60">Demo note: records on this page are simulated. FAaaS does not claim live government connection.</p>
      </div>
    </section>

    {/* FAQ */}
    <section id="faq" className="max-w-4xl mx-auto px-4 py-14 sm:py-20">
      <SectionTitle>Questions farmers ask</SectionTitle>
      <div className="space-y-3">
        {FAQS.map(([q, a]) => <Card key={q} className="!p-0 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 bg-[var(--soft)]/60 font-display text-lg sm:text-xl font-bold">{q}</div>
          <p className="px-5 sm:px-6 py-4 text-[var(--muted)] leading-relaxed">{a}</p></Card>)}
      </div>
      <div className="mt-10 bg-[var(--amber-bg)] border border-[#ecd9a0] rounded-[2rem] p-6 sm:p-8 text-center">
        <h3 className="font-display text-2xl sm:text-3xl font-black">Joining is free.</h3>
        <p className="mt-2 text-[#6b5200] font-medium">We will stay with you from planting to sale. When your crop sells, you keep 95%. FAaaS keeps 5%. If no sale, no fee.</p>
        <div className="mt-5 flex flex-col sm:flex-row justify-center gap-3">
          <Btn onClick={() => ctx.go("joinFarmer")}>Join as Farmer</Btn>
          <Btn kind="line" onClick={() => ctx.go("joinAgent")}>Join as Agent</Btn>
        </div>
      </div>
    </section>

    <footer className="bg-[var(--deep)] text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div><Logo light onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
            <p className="text-white/70 mt-3 max-w-sm text-[15px] leading-relaxed">Starting in Ikwuano, Abia State, with rice and cassava. Local agent knows farmer name, walks farm, stays from planting to sale.</p></div>
          <nav className="flex flex-wrap gap-2">
            {Object.keys(POLICIES).map(p => <button key={p} onClick={() => policy(p)} className="min-h-[48px] px-4 rounded-full border border-white/25 font-bold text-sm hover:bg-white/10">{p}</button>)}
          </nav>
        </div>
        <p className="text-white/50 text-sm mt-8">Demo page with simulated records. No live message, payment, farm picture, or government connection is claimed.</p>
      </div>
    </footer>
  </div>;
}

/* ================= JOIN FORMS ================= */
function FormShell({ ctx, title, sub, children }: any) {
  return <div className="max-w-2xl mx-auto px-4 pb-16">
    <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-40 bg-[var(--cream)]/95 backdrop-blur py-2 flex items-center justify-between">
      <Logo onClick={() => ctx.go("landing")} />
      <button onClick={() => ctx.go("landing")} className="min-h-[48px] px-4 font-bold text-[var(--green)] flex items-center gap-1"><ArrowLeft size={18} /> Home</button>
    </header>
    <h1 className="font-display text-[clamp(2rem,7vw,3rem)] font-black leading-tight mt-4">{title}</h1>
    <p className="text-[var(--muted)] mt-2 leading-relaxed">{sub}</p>
    <div className="mt-6">{children}</div>
  </div>;
}
function JoinFarmer({ ctx }: any) {
  const [step, setStep] = useState(1);
  const [f, setF] = useState<any>({ name: "", phone: "", state: "Abia", lga: "", clan: "", ward: "", community: "", village: "", crop: "", hectares: "", landAccess: "", agentId: "", adds: "", lang: "Igbo", agreeHow: "Voice", agreed: false });
  const [err, setErr] = useState<any>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<any>(null);
  const set = (k: string, v: any) => { setF({ ...f, [k]: v }); setErr({ ...err, [k]: "" }); };
  const outside = f.lga && f.lga !== "Ikwuano";

  const checkStep1 = () => {
    const e: any = {};
    if (!f.name.trim()) e.name = "Write your full name.";
    if (!phoneOk(f.phone)) e.phone = "Write a correct phone number, like 0803 456 1234.";
    if (!f.lga) e.lga = "Choose your LGA.";
    if (!outside) { if (!f.clan) e.clan = "Choose your clan."; if (!f.ward.trim()) e.ward = "Write your ward."; if (!f.community.trim()) e.community = "Write your autonomous community."; if (!f.village.trim()) e.village = "Write your village or hamlet."; }
    setErr(e); return !Object.keys(e).length;
  };
  const checkStep2 = () => {
    const e: any = {};
    if (!f.crop) e.crop = "Choose rice, cassava, or both.";
    if (!Number(f.hectares) || Number(f.hectares) <= 0) e.hectares = "Write farm size bigger than zero.";
    if (!f.landAccess) e.landAccess = "Choose how you access the farm land.";
    setErr(e); return !Object.keys(e).length;
  };
  const send = async (waitlist: boolean) => {
    if (busy) return;
    if (!waitlist && !f.agreed) { setErr({ agreed: "Please agree first, by voice or signature choice above." }); return; }
    if (ctx.farmers.some((x: any) => x.phone.replace(/\s/g, "") === f.phone.replace(/\s/g, ""))) {
      ctx.toast("This phone number already joined. We did not add it twice."); return;
    }
    setBusy(true);
    try {
      if (waitlist) {
        await api("/v1/waitlist", { name: f.name.trim(), phone: f.phone.trim(), state: f.state, lga: f.lga, clan: f.clan, ward: f.ward, community: f.community, village: f.village });
        setDone({ waitlist: true });
      } else {
        const crop = f.crop === "Rice and Cassava" ? "Other" : f.crop;
        await api("/v1/farmer-applications", { agent_code: f.agentId.trim(), profile: { name: f.name.trim(), phone: f.phone.trim(), state: f.state, lga: f.lga, ward: f.ward, clan: f.clan, autonomousCommunity: f.community, village: f.village, crop, otherCrop: f.crop === "Rice and Cassava" ? f.crop : "", claimedAreaHa: Number(f.hectares), landAccess: f.landAccess, languages: [f.lang], consent: f.agreed } });
        setDone({ waitlist: false });
      }
    } catch (error) {
      ctx.toast(error instanceof Error ? error.message : "Application could not be submitted. Please try again.");
    } finally { setBusy(false); }
  };

  if (done) return <FormShell ctx={ctx} title={done.waitlist ? "You are on the waitlist" : "Application sent"} sub="">
    <Card className="text-center !p-8">
      <span className="mx-auto w-16 h-16 rounded-full bg-[var(--soft)] grid place-items-center text-[var(--green)]"><Check size={32} /></span>
      <p className="mt-5 leading-relaxed">{done.waitlist
        ? <>Thank you, <strong>{f.name}</strong>. This program is in Ikwuano only for now. We will tell you when FAaaS reaches {f.lga}.</>
        : <>Thank you, <strong>{f.name}</strong>. Your name is now <strong>waiting</strong> for main office check. {f.agentId ? <>Agent {f.agentId} will be told.</> : <>You have no agent yet — main office will find agent near {f.community}.</>}</>}</p>
      {!done.saved && <p className="text-sm text-[var(--muted)] mt-3">Demo note: record store could not be reached, so this demo keeps your record on this page.</p>}
      <div className="mt-6 flex flex-col gap-3">
        <Btn full onClick={() => ctx.go("office")}>See Main Office Demo</Btn>
        <Btn full kind="line" onClick={() => ctx.go("landing")}>Back to Home</Btn>
      </div>
    </Card>
  </FormShell>;

  return <FormShell ctx={ctx} title="Join as Farmer" sub="Joining is free. No NIN is required. Answer in simple steps — your agent can help you fill this form.">
    <div className="flex gap-2 mb-5">{["Your place", "Your crop", "Agreement"].map((s, i) =>
      <div key={s} className={"flex-1 rounded-full px-2 py-2.5 text-center text-xs sm:text-sm font-bold " + (step === i + 1 ? "bg-[var(--green)] text-white" : step > i + 1 ? "bg-[var(--soft)] text-[var(--green)]" : "bg-white border border-[var(--line)] text-[var(--muted)]")}>{i + 1}. {s}</div>)}
    </div>
    <Card>
      {step === 1 && <div className="space-y-4">
        <Field label="Your full name" error={err.name}><TextIn value={f.name} onChange={(e: any) => set("name", e.target.value)} placeholder="e.g. Adaeze Nwosu" /></Field>
        <Field label="Phone number" error={err.phone}><TextIn inputMode="tel" value={f.phone} onChange={(e: any) => set("phone", e.target.value)} placeholder="0803 456 1234" /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="State"><Sel value={f.state} onChange={(v: string) => set("state", v)} options={["Abia"]} /></Field>
          <Field label="LGA" error={err.lga}><Sel value={f.lga} onChange={(v: string) => set("lga", v)} placeholder="Choose LGA" options={["Ikwuano", "Umuahia North", "Umuahia South", "Bende", "Ohafia", "Isiala Ngwa North", "Other LGA"]} /></Field>
        </div>
        {outside && <div className="bg-[var(--amber-bg)] border border-[#ecd9a0] rounded-3xl p-5">
          <p className="font-bold">This program is in Ikwuano only for now.</p>
          <p className="text-sm text-[#6b5200] mt-1">Join the waitlist for {f.lga}. We will tell you when FAaaS reaches your LGA.</p>
          <div className="mt-4"><Btn full kind="gold" disabled={busy} onClick={() => { if (checkStep1()) send(true); }}>Join Waitlist for My LGA</Btn></div>
        </div>}
        {!outside && f.lga === "Ikwuano" && <>
          <Field label="Clan" error={err.clan}><Sel value={f.clan} onChange={(v: string) => set("clan", v)} placeholder="Choose clan" options={CLANS} /></Field>
          <Field label="Ward" error={err.ward}><TextIn value={f.ward} onChange={(e: any) => set("ward", e.target.value)} placeholder="e.g. Oboro Ward 2" /></Field>
          <Field label="Autonomous community" error={err.community}><TextIn value={f.community} onChange={(e: any) => set("community", e.target.value)} placeholder="e.g. Nnono Oboro" /></Field>
          <Field label="Village or hamlet" error={err.village}><TextIn value={f.village} onChange={(e: any) => set("village", e.target.value)} placeholder="e.g. Umuagu" /></Field>
        </>}
        {!outside && <Btn full disabled={f.lga !== "Ikwuano"} onClick={() => { if (checkStep1()) setStep(2); }}>Continue</Btn>}
      </div>}

      {step === 2 && <div className="space-y-4">
        <p className="text-sm text-[var(--muted)]">Rice and cassava questions only — these are the first pilot crops in Ikwuano.</p>
        <Field label="What will you plant?" error={err.crop}>
          <div className="grid grid-cols-3 gap-2">{["Rice", "Cassava", "Rice and Cassava"].map(c =>
            <button key={c} type="button" onClick={() => set("crop", c)} className={"min-h-[56px] rounded-2xl border-2 font-bold px-2 " + (f.crop === c ? "border-[var(--green)] bg-[var(--soft)] text-[var(--green)]" : "border-[var(--line)] bg-white")}>{c}</button>)}
          </div></Field>
        <Field label="Farm size (hectares)" error={err.hectares} hint="If you do not know exact size, write your best guess. Agent will walk the farm with you.">
          <TextIn inputMode="decimal" value={f.hectares} onChange={(e: any) => set("hectares", e.target.value)} placeholder="e.g. 1.2" /></Field>
        <Field label="How do you access this land?" error={err.landAccess}>
          <Sel value={f.landAccess} onChange={(v: string) => set("landAccess", v)} placeholder="Choose land access" options={["Family land", "Lease", "Community allocation", "Owned", "Other"]} />
        </Field>
        <Field label="Agent ID (if you have agent)" hint="Leave empty if you have no agent. Main office will find agent for you.">
          <TextIn value={f.agentId} onChange={(e: any) => set("agentId", e.target.value)} placeholder="e.g. AGT-101" /></Field>
        <Field label="ADDS or AFAN number (only if you have it)" hint="Optional. Joining does not need it.">
          <TextIn value={f.adds} onChange={(e: any) => set("adds", e.target.value)} placeholder="Optional" /></Field>
        <div className="flex flex-col sm:flex-row gap-3">
          <Btn kind="line" full onClick={() => setStep(1)}>Back</Btn>
          <Btn full onClick={() => { if (checkStep2()) setStep(3); }}>Continue</Btn>
        </div>
      </div>}

      {step === 3 && <div className="space-y-4">
        <div className="bg-[var(--soft)] rounded-3xl p-5 space-y-2 text-[15px] leading-relaxed">
          <h3 className="font-display text-xl font-bold">Farmer agreement, in plain words</h3>
          <p>Joining is free. We will stay with you from planting to sale. When your crop sells, you keep 95%. FAaaS keeps 5%. If no sale, no fee.</p>
          <p>Your agent can visit your farm, take farm photos, and send photo proof to main office.</p>
          <p>No NIN is required.</p>
        </div>
        <Field label="Agent can read agreement aloud in">
          <div className="grid grid-cols-3 gap-2">{["English", "Igbo", "Pidgin"].map(l =>
            <button key={l} type="button" onClick={() => set("lang", l)} className={"min-h-[52px] rounded-2xl border-2 font-bold " + (f.lang === l ? "border-[var(--green)] bg-[var(--soft)] text-[var(--green)]" : "border-[var(--line)] bg-white")}>{l}</button>)}
          </div></Field>
        <Btn kind="soft" full onClick={() => ctx.toast(`Demo: agent reads the agreement aloud in ${f.lang}. (simulated)`)}>
          <Volume2 size={19} /> Hear Agreement Read Aloud (Demo)</Btn>
        <Field label="How will you agree?">
          <div className="grid grid-cols-2 gap-2">{["Voice", "Signature"].map(l =>
            <button key={l} type="button" onClick={() => set("agreeHow", l)} className={"min-h-[52px] rounded-2xl border-2 font-bold " + (f.agreeHow === l ? "border-[var(--green)] bg-[var(--soft)] text-[var(--green)]" : "border-[var(--line)] bg-white")}>Agree by {l}</button>)}
          </div></Field>
        <label className="flex gap-3 items-start bg-white border-2 border-[var(--line)] rounded-2xl p-4 cursor-pointer">
          <input type="checkbox" checked={f.agreed} onChange={e => set("agreed", e.target.checked)} className="w-6 h-6 mt-0.5 accent-[#14532d]" />
          <span className="font-semibold">I understand and I agree. {f.agreeHow === "Voice" ? "I agree by voice." : "I will sign with my agent."}</span>
        </label>
        {err.agreed && <p className="flex gap-1 items-center text-[var(--red)] font-semibold text-sm"><AlertTriangle size={15} />{err.agreed}</p>}
        <div className="flex flex-col sm:flex-row gap-3">
          <Btn kind="line" full onClick={() => setStep(2)}>Back</Btn>
          <Btn kind="gold" full disabled={busy} onClick={() => send(false)}>{busy ? "Sending…" : "Send Application"}</Btn>
        </div>
      </div>}
    </Card>
  </FormShell>;
}
function JoinAgent({ ctx }: any) {
  return <FormShell ctx={ctx} title="Join as an agent" sub="The secure application collects the information Main Office needs to review your coverage, agreement, and references.">
    <Card className="space-y-4">
      <p className="leading-relaxed">The short demo form in the supplied prototype does not collect all required agent application details. Use the complete secure application to submit a reviewable request.</p>
      <a href="/apply/agent" className="min-h-[52px] grid place-items-center rounded-full bg-[var(--green)] px-6 text-base font-bold text-white">Open complete agent application</a>
    </Card>
  </FormShell>;
}

/* ================= DEMO PAGES ================= */
const ROLE_META: any = {
  office: { title: "Main Office", tabs: ["Home", "Urgent Work", "Farmers", "Agents", "Work Proof", "Farm Picture Check", "Farm Records", "Harvest Batches", "Sale and Payment", "Summary Numbers", "Profile"] },
  agent: { title: "Agent — Your Page", tabs: ["Today Work", "My Farmers", "Send Photo or Report", "Messages Sent", "Profile"] },
  farmer: { title: "Farmer — Your Page", tabs: ["Home", "My Agent", "Farm Record Card", "Harvest and Sale", "Profile"] },
  buyer: { title: "Bulk Buyer", tabs: ["Home", "Buyer Need", "Harvest Batches", "Booked Harvest", "Payment", "Profile"] },
};
function DemoPage({ ctx, role }: any) {
  const meta = ROLE_META[role];
  const [tab, setTab] = useState(meta.tabs[0]);
  const [avatarMenu, setAvatarMenu] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [warnTab, setWarnTab] = useState<string | null>(null);
  const profile = ctx.profiles[role];
  const switchTab = (t: string) => {
    if (dirty && tab === "Profile" && t !== "Profile") { setWarnTab(t); return; }
    setTab(t); setAvatarMenu(false);
  };
  const openMessages = () => {
    setAvatarMenu(false);
    ctx.setSheet({
      title: "Messages",
      body: ctx.messages.length ? <div className="space-y-3">{ctx.messages.map((m: any) =>
        <div key={m.id} className="bg-[var(--soft)] rounded-2xl p-4">
          <div className="flex justify-between gap-3"><strong className="[overflow-wrap:anywhere]">To: {m.to}</strong><span className="text-xs text-[var(--muted)] shrink-0">{m.when}</span></div>
          <p className="text-sm mt-1 leading-relaxed [overflow-wrap:anywhere]">{m.text}</p></div>)}</div>
        : <p className="text-[var(--muted)]">No messages yet.</p>,
      footer: <Btn full onClick={() => ctx.setSheet(null)}>Close</Btn>,
    });
  };
  return <div className="max-w-6xl mx-auto px-4 pb-20">
    <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-40 bg-[var(--cream)]/95 backdrop-blur">
      <div className="h-[64px] flex items-center gap-3">
        <button onClick={() => ctx.go("landing")} aria-label="FAaaS home" className="flex items-center gap-2 min-h-[48px]">
          <span className="w-9 h-9 rounded-xl bg-[var(--green)] grid place-items-center text-[var(--gold2)]"><Sprout size={19} /></span>
          <span className="font-display text-xl font-black hidden sm:inline">FAaaS</span>
        </button>
        <h1 className="font-display text-lg sm:text-2xl font-black truncate">{meta.title}</h1>
        <Tag tone="gold">Demo</Tag>
        <div className="ml-auto flex items-center gap-1.5">
          <button aria-label="Messages" onClick={openMessages} className="relative w-12 h-12 grid place-items-center rounded-full hover:bg-[var(--soft)]">
            <Bell size={22} />{ctx.messages.length > 0 && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[var(--gold)] text-[11px] font-black grid place-items-center">{Math.min(ctx.messages.length, 9)}</span>}
          </button>
          <div className="relative">
            <button aria-label="Your menu" onClick={() => setAvatarMenu(!avatarMenu)} className="w-12 h-12 rounded-full bg-[var(--green)] text-white font-black grid place-items-center">
              {profile.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}
            </button>
            {avatarMenu && <div className="absolute right-0 top-[56px] w-72 bg-white border border-[var(--line)] rounded-3xl shadow-2xl p-2 z-50 rise">
              <div className="px-4 py-3 border-b border-[var(--line)]">
                <div className="font-bold [overflow-wrap:anywhere]">{profile.name}</div>
                <div className="text-sm text-[var(--muted)]">{meta.title}</div>
              </div>
              <div className="px-4 pt-3 pb-1 text-xs font-black text-[var(--muted)]">SWITCH DEMO PAGE</div>
              {[["Main Office", "office"], ["Agent", "agent"], ["Farmer", "farmer"], ["Bulk Buyer", "buyer"]].map(([l, v]) =>
                <button key={v} onClick={() => { setAvatarMenu(false); ctx.go(v); }} className={"w-full text-left min-h-[48px] px-4 rounded-2xl font-semibold hover:bg-[var(--soft)] " + (v === role ? "text-[var(--green)]" : "")}>{l}{v === role ? " · you are here" : ""}</button>)}
              <div className="border-t border-[var(--line)] mt-1 pt-1">
                <button onClick={() => switchTab("Profile")} className="w-full text-left min-h-[48px] px-4 rounded-2xl font-semibold hover:bg-[var(--soft)] flex items-center gap-2"><User size={17} /> Profile</button>
                <button onClick={openMessages} className="w-full text-left min-h-[48px] px-4 rounded-2xl font-semibold hover:bg-[var(--soft)] flex items-center gap-2"><MessageCircle size={17} /> Messages</button>
                <button onClick={() => ctx.go("landing")} className="w-full text-left min-h-[48px] px-4 rounded-2xl font-semibold hover:bg-[var(--soft)] flex items-center gap-2"><Home size={17} /> Back to Landing Page</button>
              </div>
            </div>}
          </div>
        </div>
      </div>
      <nav aria-label="Page sections" className="flex gap-2 overflow-x-auto no-scrollbar pb-3 -mx-4 px-4">
        {meta.tabs.map((t: string) => <button key={t} onClick={() => switchTab(t)}
          className={"shrink-0 min-h-[48px] px-4 rounded-full font-bold text-sm whitespace-nowrap " + (tab === t ? "bg-[var(--green)] text-white shadow" : "bg-white border border-[var(--line)] text-[var(--muted)]")}>{t}</button>)}
      </nav>
    </header>

    {(role === "office" || role === "agent") && <div className="mb-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm">
      <span className="font-semibold">This is a simulated demo.</span>{" "}
      <a className="font-bold text-[var(--green)] underline underline-offset-2" href={role === "office" ? "/hq" : "/agent"}>
        {role === "office" ? "Open secure Main Office reviews" : "Open your secure agent workspace"}
      </a>
    </div>}

    <main className="pt-4">
      {role === "office" && <Office ctx={ctx} tab={tab} setTab={switchTab} />}
      {role === "agent" && <AgentPage ctx={ctx} tab={tab} setTab={switchTab} />}
      {role === "farmer" && <FarmerPage ctx={ctx} tab={tab} setTab={switchTab} />}
      {role === "buyer" && <BuyerPage ctx={ctx} tab={tab} setTab={switchTab} />}
      {tab === "Profile" && <Profile ctx={ctx} role={role} setDirty={setDirty} />}
    </main>

    {warnTab && <Sheet title="Changes not saved" onClose={() => setWarnTab(null)} footer={<>
      <Btn kind="line" full onClick={() => setWarnTab(null)}>Keep Editing</Btn>
      <Btn kind="danger" full onClick={() => { setDirty(false); setTab(warnTab); setWarnTab(null); }}>Leave Without Saving</Btn></>}>
      <p>You changed your profile but you have not saved. If you leave now, those changes will be lost.</p>
    </Sheet>}
  </div>;
}

/* shared bits */
function FarmerCard({ ctx, f, actions }: any) {
  const agent = ctx.agents.find((a: any) => a.agentId === f.agentId);
  return <Card>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><h3 className="font-display text-xl font-bold [overflow-wrap:anywhere]">{f.name}</h3>
        <p className="text-sm text-[var(--muted)] flex items-center gap-1 mt-0.5"><MapPin size={14} /> {f.village}, {f.community} · {f.clan}</p></div>
      <Tag tone={statusTone(f.status)}>{f.status}</Tag>
    </div>
    <div className="mt-3">
      <Row label="Crop" value={`${f.crop} · ${f.hectares} hectares`} />
      <Row label="Phone" value={f.phone} />
      <Row label="Ward" value={f.ward} />
      <Row label="Agent" value={agent ? `${agent.name} (${agent.agentId})` : "Waiting for agent"} />
      <Row label="Agreement" value={f.agreement} />
    </div>
    {actions}
  </Card>;
}
function HarvestCard({ h, actions }: any) {
  const total = h.kg * h.price;
  return <Card>
    <div className="flex items-start justify-between gap-3">
      <div><h3 className="font-display text-xl font-bold">{h.crop} — {h.kg.toLocaleString()} kg</h3>
        <p className="text-sm text-[var(--muted)] mt-0.5 [overflow-wrap:anywhere]">{h.farmer} · {h.clan}</p></div>
      <Tag tone={statusTone(h.status)}>{h.status === "Booked" ? "Buyer has booked it" : h.status}</Tag>
    </div>
    <div className="mt-3">
      <Row label="Price" value={`${naira(h.price)} per kg`} />
      <Row label="Full amount" value={naira(total)} />
      <Row label="Farmer keeps 95%" value={naira(total * 0.95)} />
      <Row label="FAaaS keeps 5%" value={naira(total * 0.05)} />
      {h.buyer && <Row label="Buyer" value={h.buyer} />}
    </div>
    {actions}
  </Card>;
}
function ChangesList({ ctx }: any) {
  return <Card><h3 className="font-display text-xl font-bold mb-2">Record of changes</h3>
    {ctx.changes.slice(0, 6).map((c: any) => <div key={c.id} className="py-2 border-b border-dashed border-[var(--line)] last:border-0 flex justify-between gap-3">
      <span className="text-sm [overflow-wrap:anywhere]">{c.text}</span><span className="text-xs text-[var(--muted)] shrink-0">{c.when}</span></div>)}
  </Card>;
}
function FilterBar({ children }: any) {
  const [open, setOpen] = useState(false);
  return <div className="mb-4">
    <Btn kind="soft" small onClick={() => setOpen(!open)}><Filter size={16} /> Filter</Btn>
    {open && <div className="mt-3 bg-[var(--paper)] border border-[var(--line)] rounded-3xl p-4 grid sm:grid-cols-3 gap-3 rise">{children}</div>}
  </div>;
}

/* ================= FARM PICTURE CHECK MAP (Main Office only) ================= */
const ACCEPT_REASONS = ["Agent proof matches picture", "Crop area is clear", "Farm edge confirmed", "Correction pins resolved"];
const SENDBACK_REASONS = ["Farm edge not clear", "Grass and crop mixed", "Photo proof weak", "Pin needs ground check", "Farmer edge disagreement", "Need new farm photo"];
const PIN_SPOTS = [
  { label: "Top left", x: 22, y: 24 }, { label: "Top right", x: 78, y: 24 },
  { label: "Middle", x: 50, y: 50 }, { label: "Bottom left", x: 24, y: 76 }, { label: "Bottom right", x: 76, y: 76 },
];
const pinColor = (s: string) => s === "Accepted" ? "#14532d" : s === "Sent back" ? "#b3402e" : s === "Resolved" ? "#5c6b5e" : "#e8a91c";
const confLabel = (n: number) => n >= 75 ? "Strong" : n >= 55 ? "Medium" : "Weak";

function AddPinForm({ farmers, onSave, onCancel }: any) {
  const [farmer, setFarmer] = useState(farmers[0] || "");
  const [spot, setSpot] = useState(PIN_SPOTS[2]);
  const [type, setType] = useState(PIN_TYPES[0]);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  return <div className="space-y-4">
    <Field label="Farmer"><Sel value={farmer} onChange={setFarmer} options={farmers} /></Field>
    <Field label="Map spot">
      <div className="flex flex-wrap gap-2">{PIN_SPOTS.map(s =>
        <button key={s.label} type="button" onClick={() => setSpot(s)}
          className={"min-h-[48px] px-4 rounded-full border-2 font-bold text-sm " + (spot.label === s.label ? "border-[var(--green)] bg-[var(--soft)] text-[var(--green)]" : "border-[var(--line)] bg-white")}>{s.label}</button>)}
      </div></Field>
    <Field label="Pin type">
      <div className="flex flex-wrap gap-2">{PIN_TYPES.map(t =>
        <button key={t} type="button" onClick={() => setType(t)}
          className={"min-h-[48px] px-4 rounded-full border-2 font-bold text-sm text-left " + (type === t ? "border-[var(--green)] bg-[var(--soft)] text-[var(--green)]" : "border-[var(--line)] bg-white")}>{t}</button>)}
      </div></Field>
    <Field label="Note" error={err}>
      <textarea rows={3} value={note} onChange={e => { setNote(e.target.value); setErr(""); }} className={inputCls} placeholder="Write what to check on the farm" /></Field>
    <div className="flex flex-col sm:flex-row gap-3">
      <Btn kind="line" full onClick={onCancel}>Cancel</Btn>
      <Btn full onClick={() => {
        if (!note.trim()) { setErr("Write a note for this pin."); return; }
        onSave({ farmer, type, note: note.trim(), x: spot.x, y: spot.y, place: spot.label + " of farm" });
      }}><Flag size={18} /> Save Correction Pin</Btn>
    </div>
  </div>;
}

function FarmPictureCheck({ ctx }: any) {
  const [selId, setSelId] = useState("PC1");
  const [layers, setLayers] = useState<any>({ edge: true, classes: true, pins: true, labels: true });
  const [overlay, setOverlay] = useState(65);
  const [zoom, setZoom] = useState(1);
  const [legendOpen, setLegendOpen] = useState(true);
  const [pinId, setPinId] = useState<string | null>(null);
  const [pinReason, setPinReason] = useState("");
  const [adding, setAdding] = useState(false);
  const [newPos, setNewPos] = useState<any>({ x: 50, y: 50, place: "Middle of farm" });
  const [newType, setNewType] = useState(PIN_TYPES[0]);
  const [newNote, setNewNote] = useState("");
  const [addErr, setAddErr] = useState("");
  const [mode, setMode] = useState<"accept" | "sendback">("accept");
  const [reason, setReason] = useState("");
  const [customNote, setCustomNote] = useState("");
  const [decisionErr, setDecisionErr] = useState("");
  const mapRef = useRef<any>(null);

  const check = ctx.checks.find((c: any) => c.id === selId) || ctx.checks[0];
  const farmerRec = ctx.farmers.find((f: any) => f.id === check.farmerId);
  const agent = ctx.agents.find((a: any) => a.agentId === farmerRec?.agentId);
  const agentName = agent?.name || ctx.pins.find((p: any) => p.checkId === check.id)?.agent || "Main office";
  const myPins = ctx.pins.filter((p: any) => p.checkId === check.id);
  const openPin = ctx.pins.find((p: any) => p.id === pinId);
  const totalPct = CLASS_INFO.reduce((s, c) => s + (check.classes[c.key] || 0), 0);
  const grassWeak = check.perClass.grassland < 60;

  const pick = (id: string) => { setSelId(id); setReason(""); setCustomNote(""); setDecisionErr(""); setAdding(false); setZoom(1); };
  const toggleLayer = (k: string) => setLayers({ ...layers, [k]: !layers[k] });

  const patchSeq = ["cropland", "grassland", "cropland", "tall", "cropland", "bare", "grassland", "cropland", "tall", "cropland", "built", "cropland", "grassland", "water", "cropland", "tall", "bare", "cropland", "other", "grassland"];
  const colorOf = (k: string) => CLASS_INFO.find(c => c.key === k)?.color || "#b8b8a8";
  const corners = check.polygon.split(" ").map((p: string) => p.split(",").map(Number));

  const onMapTap = (e: any) => {
    if (!adding || !mapRef.current) return;
    const r = mapRef.current.getBoundingClientRect();
    let x = ((e.clientX - r.left) / r.width) * 100;
    let y = ((e.clientY - r.top) / r.height) * 100;
    x = 50 + (x - 50) / zoom; y = 50 + (y - 50) / zoom;
    setNewPos({ x: Math.max(4, Math.min(96, Math.round(x))), y: Math.max(4, Math.min(96, Math.round(y))), place: "Spot tapped on simulated map" });
  };
  const saveNewPin = () => {
    if (!newNote.trim()) { setAddErr("Write a note for this pin."); return; }
    const pin = { id: nid("PIN"), checkId: check.id, farmer: check.farmer, agent: agentName, x: newPos.x, y: newPos.y, type: newType, note: newNote.trim(), photo: "No photo yet", place: newPos.place, status: "Waiting", reason: "" };
    ctx.setPins((p: any[]) => [...p, pin]);
    if (check.status === "Waiting for main office")
      ctx.setChecks((c: any[]) => c.map(y => y.id === check.id ? { ...y, status: "Agent marked spots to check" } : y));
    ctx.act(`Correction pin added for ${check.farmer}: ${newType}.`, agentName, `Main office marked a spot to check on ${check.farmer} farm: ${newType}.`);
    setAdding(false); setNewNote(""); setAddErr(""); setLayers({ ...layers, pins: true });
  };

  const pinAction = (pin: any, status: string) => {
    if (pin.status === status) { ctx.toast(`Pin is already ${status.toLowerCase()}. Nothing changed twice.`); return; }
    ctx.setPins((p: any[]) => p.map(y => y.id === pin.id ? { ...y, status, reason: pinReason.trim() || y.reason } : y));
    if (status === "Sent back") {
      const title = `Check pin on ${pin.farmer} farm: ${pin.type}`;
      if (!ctx.work.some((w: any) => w.pinId === pin.id && w.status === "Waiting"))
        ctx.setWork((w: any[]) => [{ id: nid("W"), pinId: pin.id, checkId: pin.checkId, title, who: pin.agent, urgency: "Urgent", status: "Waiting", detail: pin.note }, ...w]);
    } else {
      ctx.setWork((w: any[]) => w.map(y => y.pinId === pin.id && y.status === "Waiting" ? { ...y, status: "Done" } : y));
    }
    const verb = status === "Accepted" ? "accepted" : status === "Sent back" ? "sent back to agent" : "marked resolved";
    ctx.act(`Pin ${verb} for ${pin.farmer}: ${pin.type}${pinReason.trim() ? " — " + pinReason.trim() : ""}.`,
      pin.agent, `Main office ${verb} the pin on ${pin.farmer} farm: ${pin.type}.`);
    setPinReason("");
  };

  const decide = () => {
    if (!reason) { setDecisionErr(mode === "accept" ? "Choose a reason before you accept." : "Choose a reason before you send back."); return; }
    if (mode === "accept" && check.status === "Accepted") { setDecisionErr("This farm picture check is already accepted. It cannot be accepted again."); return; }
    if (mode === "accept" && check.status === "Sent back to agent") { setDecisionErr("Agent must check this farm again first. Wait for agent work or pin check."); return; }
    if (mode === "sendback" && check.status === "Sent back to agent") { setDecisionErr("Already sent back to agent. We did not create the work twice."); return; }
    setDecisionErr("");
    const fullReason = customNote.trim() ? `${reason} — ${customNote.trim()}` : reason;
    if (mode === "accept") {
      ctx.setChecks((c: any[]) => c.map(y => y.id === check.id ? { ...y, status: "Accepted", date: "Today", reason: fullReason } : y));
      ctx.setRecords({ ...ctx.records, [check.farmerId]: { ...(ctx.records[check.farmerId] || {}), pictureStatus: "Farm picture check accepted", pictureDate: "Today", pictureEstimate: check.estimate + " hectares", pictureReason: reason } });
      ctx.act(`Farm picture check accepted for ${check.farmer}. Reason: ${fullReason}.`, [agentName, check.farmer],
        `Farm picture check accepted for ${check.farmer}. Crop area estimate ${check.estimate} hectares. Reason: ${reason}.`);
    } else {
      ctx.setChecks((c: any[]) => c.map(y => y.id === check.id ? { ...y, status: "Sent back to agent", date: "Today", reason: fullReason } : y));
      ctx.setRecords({ ...ctx.records, [check.farmerId]: { ...(ctx.records[check.farmerId] || {}), pictureStatus: "Agent will check farm again", pictureDate: "Today", pictureEstimate: "", pictureReason: reason } });
      const title = `Check ${check.farmer} farm again — farm picture check`;
      if (!ctx.work.some((w: any) => w.checkId === check.id && w.title === title && w.status === "Waiting"))
        ctx.setWork((w: any[]) => [{ id: nid("W"), checkId: check.id, title, who: agentName, urgency: "Urgent", status: "Waiting", detail: `Reason: ${fullReason}. Walk the farm and send photo proof.` }, ...w]);
      ctx.act(`Farm picture check sent back to agent for ${check.farmer}. Reason: ${fullReason}.`, [agentName, check.farmer],
        `Agent will check ${check.farmer} farm again. Reason: ${reason}.`);
    }
    setReason(""); setCustomNote("");
  };
  const goDecision = (m: "accept" | "sendback") => {
    setMode(m); setReason(""); setDecisionErr("");
    document.getElementById("picture-decision")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return <div className="space-y-5">
    <Card className="bg-[var(--amber-bg)] !border-[#ecd9a0]">
      <h2 className="font-display text-2xl font-black">Farm picture check (simulated)</h2>
      <p className="mt-2 leading-relaxed">Simulated map. No live satellite, drone, or model connection. Picture check points to possible crop area. Agent confirms on farm. Main office decides with proof. It does not decide land ownership, legal farm edge, farmer record, or exact harvest amount.</p>
    </Card>

    <div>
      <h3 className="font-display text-xl font-bold mb-3">Farm checks</h3>
      <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1 lg:grid lg:grid-cols-3 lg:mx-0 lg:px-0">
        {ctx.checks.map((c: any) => <button key={c.id} onClick={() => pick(c.id)}
          className={"shrink-0 w-[240px] lg:w-auto text-left rounded-3xl border-2 p-4 bg-[var(--paper)] " + (c.id === check.id ? "border-[var(--green)] shadow-md" : "border-[var(--line)]")}>
          <div className="flex items-start justify-between gap-2">
            <span className="font-display text-lg font-bold leading-tight [overflow-wrap:anywhere]">{c.farmer}</span>
            <Tag tone={statusTone(c.status)}>{c.status}</Tag>
          </div>
          <div className="text-sm text-[var(--muted)] mt-1.5">{c.crop} · {c.community}, {c.clan}</div>
          <div className="text-sm font-bold mt-1">Confidence {c.confidence}% · {confLabel(c.confidence)}</div>
        </button>)}
      </div>
    </div>

    <div className="grid lg:grid-cols-5 gap-5 items-start">
      <div className="lg:col-span-3 space-y-4 min-w-0">
        <Card className="!p-4 sm:!p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-xl font-black [overflow-wrap:anywhere]">{check.farmer} — {check.crop} farm</h3>
            <Tag tone="gold">Simulated map</Tag>
            <Tag tone={statusTone(check.status)}>{check.status}</Tag>
            <div className="ml-auto flex items-center gap-2">
              <button aria-label="Zoom out" onClick={() => setZoom(z => Math.max(1, +(z - 0.25).toFixed(2)))} className="w-12 h-12 grid place-items-center rounded-full bg-[var(--soft)] font-bold"><Minus size={20} /></button>
              <span className="text-sm font-bold w-12 text-center">{Math.round(zoom * 100)}%</span>
              <button aria-label="Zoom in" onClick={() => setZoom(z => Math.min(2, +(z + 0.25).toFixed(2)))} className="w-12 h-12 grid place-items-center rounded-full bg-[var(--soft)] font-bold"><Plus size={20} /></button>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 mt-4 pb-1" aria-label="Map layers">
            {[["edge", "Farm edge"], ["classes", "Class colors"], ["pins", "Agent pins"], ["labels", "Labels"]].map(([k, label]) =>
              <button key={k} onClick={() => toggleLayer(k)} aria-pressed={layers[k]}
                className={"shrink-0 min-h-[48px] px-4 rounded-full font-bold text-sm flex items-center gap-1.5 " + (layers[k] ? "bg-[var(--green)] text-white" : "bg-white border-2 border-[var(--line)] text-[var(--muted)]")}>
                <Layers size={15} />{label}</button>)}
          </div>
          <label className="flex items-center gap-3 mt-2 min-h-[48px]">
            <span className="text-sm font-bold shrink-0">Class color strength</span>
            <input type="range" min={10} max={100} value={overlay} onChange={e => setOverlay(Number(e.target.value))} className="grow accent-[#14532d] h-12" aria-label="Overlay strength for class colors" />
            <span className="text-sm font-bold w-10 text-right">{overlay}%</span>
          </label>

          <div ref={mapRef} onClick={onMapTap}
            className={"relative w-full aspect-[4/3] rounded-3xl overflow-hidden border-2 border-[var(--line)] bg-[#9dbb7a] " + (adding ? "cursor-crosshair ring-4 ring-[var(--gold)]" : "")}>
            <div className="absolute inset-0 transition-transform duration-300" style={{ transform: `scale(${zoom})` }}>
              <svg viewBox="0 0 400 300" className="absolute inset-0 w-full h-full" role="img" aria-label={`Simulated map of ${check.farmer} farm with farm edge outline`}>
                <rect x="0" y="0" width="400" height="300" fill="#a8c686" />
                {layers.classes && patchSeq.map((k, i) => {
                  const cls = patchSeq[(i + check.seed) % patchSeq.length];
                  return <rect key={i} x={(i % 5) * 80} y={Math.floor(i / 5) * 75} width="80" height="75" fill={colorOf(cls)} opacity={overlay / 100} />;
                })}
                {[80, 160, 240, 320].map(x => <line key={"v" + x} x1={x} y1="0" x2={x} y2="300" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />)}
                {[75, 150, 225].map(y => <line key={"h" + y} x1="0" y1={y} x2="400" y2={y} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />)}
                <path d="M 352,-10 C 330,70 372,140 345,210 C 330,250 348,285 340,310" fill="none" stroke="#4a90d9" strokeWidth="13" strokeLinecap="round" opacity="0.85" />
                <path d="M -10,262 C 90,238 190,252 285,215 C 340,195 380,198 410,185" fill="none" stroke="#d9c49a" strokeWidth="15" strokeLinecap="round" />
                <path d="M -10,262 C 90,238 190,252 285,215 C 340,195 380,198 410,185" fill="none" stroke="#fffdf7" strokeWidth="2.5" strokeDasharray="12 10" />
                {[[38, 42], [58, 30], [30, 62], [368, 52], [345, 70], [120, 282], [145, 268]].map(([cx, cy], i) =>
                  <g key={i}><circle cx={cx} cy={cy} r="17" fill="#2d6a4f" opacity="0.9" /><circle cx={cx - 9} cy={cy + 7} r="11" fill="#40916c" /><circle cx={cx + 10} cy={cy + 6} r="10" fill="#1b4332" /></g>)}
                {[[18, 205], [48, 218], [22, 232], [56, 196]].map(([x, y], i) =>
                  <g key={"house" + i}><rect x={x} y={y} width="24" height="17" fill="#e8dcc3" stroke="#a08b7d" /><polygon points={`${x - 2},${y} ${x + 12},${y - 10} ${x + 26},${y}`} fill="#9c6644" /></g>)}
                {layers.edge && <>
                  <polygon points={check.polygon} fill="#ffffff" fillOpacity="0.10" stroke="#f6c453" strokeWidth="11" strokeLinejoin="round" opacity="0.55" />
                  <polygon points={check.polygon} fill="#ffffff" fillOpacity="0.08" stroke="#e8a91c" strokeWidth="4.5" strokeLinejoin="round" />
                  <polygon points={check.polygon} fill="none" stroke="#fffdf7" strokeWidth="1.6" strokeDasharray="7 6" strokeLinejoin="round" />
                  {corners.map(([cx, cy]: any, i: number) => <g key={i}><circle cx={cx} cy={cy} r="8" fill="#e8a91c" stroke="#fffdf7" strokeWidth="3" /></g>)}
                </>}
                {layers.labels && <g fontSize="13" fontWeight="700" fill="#0c3520">
                  <text x="14" y="192" fill="#fffdf7" stroke="#0c3520" strokeWidth="3" paintOrder="stroke">Village edge</text>
                  <text x="168" y="242" fill="#fffdf7" stroke="#0c3520" strokeWidth="3" paintOrder="stroke">Road</text>
                  <text x="318" y="128" fill="#fffdf7" stroke="#14532d" strokeWidth="3" paintOrder="stroke">Stream</text>
                  <text x="14" y="22" fill="#fffdf7" stroke="#0c3520" strokeWidth="3" paintOrder="stroke">Trees</text>
                  <text x="150" y="150" textAnchor="middle" fill="#fffdf7" stroke="#0c3520" strokeWidth="3.5" paintOrder="stroke">{check.crop} farm</text>
                </g>}
              </svg>
              {layers.pins && myPins.map((p: any, i: number) =>
                <button key={p.id} aria-label={`Pin ${i + 1}: ${p.type}, ${p.status}`}
                  onClick={e => { e.stopPropagation(); setPinId(p.id); setPinReason(""); }}
                  className="absolute w-11 h-11 -translate-x-1/2 -translate-y-1/2 grid place-items-center z-10"
                  style={{ left: p.x + "%", top: p.y + "%" }}>
                  <span className="w-8 h-8 rounded-full border-[3px] border-white shadow-lg grid place-items-center text-white text-sm font-black" style={{ background: pinColor(p.status) }}>{i + 1}</span>
                </button>)}
              {adding && <span className="absolute w-11 h-11 -translate-x-1/2 -translate-y-1/2 grid place-items-center z-10 pointer-events-none" style={{ left: newPos.x + "%", top: newPos.y + "%" }}>
                <span className="w-9 h-9 rounded-full bg-[var(--deep)] border-[3px] border-[var(--gold2)] grid place-items-center text-[var(--gold2)]"><Flag size={16} /></span>
              </span>}
            </div>
          </div>
          {adding && <p className="mt-3 font-bold text-[var(--green)]">Tap the map to place the pin, or choose a spot below.</p>}

          <button onClick={() => setLegendOpen(!legendOpen)} aria-expanded={legendOpen}
            className="mt-3 w-full min-h-[48px] flex items-center justify-between font-bold text-[var(--green)]">
            <span>Class legend</span><ChevronDown size={20} className={legendOpen ? "rotate-180 transition" : "transition"} />
          </button>
          {legendOpen && <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-1">
            {CLASS_INFO.map(c => <div key={c.key} className="flex items-center gap-2 bg-[var(--soft)]/70 rounded-2xl px-3 py-2.5 min-h-[48px]">
              <span className="w-4 h-4 rounded-full shrink-0 border border-black/10" style={{ background: c.color }} />
              <span className="text-sm leading-tight"><strong>{c.name}</strong><span className="block text-xs text-[var(--muted)]">{c.plain}</span></span>
            </div>)}
            <div className="flex items-center gap-2 bg-[var(--soft)]/70 rounded-2xl px-3 py-2.5 min-h-[48px]">
              <span className="w-6 shrink-0 border-t-4 border-[var(--gold)] rounded" />
              <span className="text-sm leading-tight"><strong>Farm edge</strong><span className="block text-xs text-[var(--muted)]">glowing outline</span></span>
            </div>
          </div>}
        </Card>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold">Agent correction pins</h3>
            <Btn small kind={adding ? "line" : "gold"} onClick={() => { setAdding(!adding); setAddErr(""); }}>
              <Flag size={16} /> {adding ? "Cancel Pin" : "Add Correction Pin"}</Btn>
          </div>
          {adding && <div className="mt-4 space-y-4 bg-[var(--soft)]/60 rounded-3xl p-4">
            <Field label="Map spot">
              <div className="flex flex-wrap gap-2">{PIN_SPOTS.map(s =>
                <button key={s.label} type="button" onClick={() => setNewPos({ x: s.x, y: s.y, place: s.label + " of farm" })}
                  className={"min-h-[48px] px-4 rounded-full border-2 font-bold text-sm " + (newPos.place.startsWith(s.label) ? "border-[var(--green)] bg-white text-[var(--green)]" : "border-[var(--line)] bg-white")}>{s.label}</button>)}
              </div></Field>
            <Field label="Pin type">
              <div className="flex flex-wrap gap-2">{PIN_TYPES.map(t =>
                <button key={t} type="button" onClick={() => setNewType(t)}
                  className={"min-h-[48px] px-4 rounded-full border-2 font-bold text-sm text-left " + (newType === t ? "border-[var(--green)] bg-white text-[var(--green)]" : "border-[var(--line)] bg-white")}>{t}</button>)}
              </div></Field>
            <Field label="Note" error={addErr}>
              <textarea rows={3} value={newNote} onChange={e => { setNewNote(e.target.value); setAddErr(""); }} className={inputCls} placeholder="Write what agent should check here" /></Field>
            <Btn full onClick={saveNewPin}><Flag size={18} /> Save Correction Pin</Btn>
          </div>}
          <div className="mt-3 space-y-2">
            {myPins.map((p: any, i: number) =>
              <button key={p.id} onClick={() => { setPinId(p.id); setPinReason(""); }}
                className="w-full text-left min-h-[56px] bg-[var(--soft)]/60 hover:bg-[var(--soft)] rounded-2xl px-4 py-3 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full shrink-0 grid place-items-center text-white text-sm font-black border-2 border-white shadow" style={{ background: pinColor(p.status) }}>{i + 1}</span>
                <span className="grow min-w-0"><strong className="block [overflow-wrap:anywhere]">{p.type}</strong>
                  <span className="text-sm text-[var(--muted)] [overflow-wrap:anywhere]">{p.place} · {p.agent}</span></span>
                <Tag tone={statusTone(p.status)}>{p.status}</Tag>
              </button>)}
            {!myPins.length && <p className="text-[var(--muted)]">No correction pins on this farm yet.</p>}
          </div>
        </Card>
      </div>

      <div className="lg:col-span-2 space-y-4 min-w-0">
        <Card>
          <h3 className="font-display text-xl font-bold">Class percentages</h3>
          <p className="text-sm text-[var(--muted)] mt-1">Share of the simulated map picture inside the farm edge. Total {totalPct}%.</p>
          <div className="mt-4 space-y-3">
            {CLASS_INFO.map(c => <div key={c.key}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 min-w-0"><span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ background: c.color }} />
                  <strong className="[overflow-wrap:anywhere]">{c.name}</strong><span className="text-[var(--muted)] hidden sm:inline">({c.plain})</span></span>
                <strong>{check.classes[c.key]}%</strong>
              </div>
              <div className="h-3 bg-[var(--soft)] rounded-full mt-1 overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: check.classes[c.key] + "%", background: c.color }} /></div>
            </div>)}
          </div>
          <div className="mt-4">
            <Row label="Crop area estimate" value={check.estimate + " hectares"} />
            <Row label="Farm size from record" value={check.hectares + " hectares"} />
            <Row label="Crop" value={`${check.crop} · ${check.community}, ${check.clan}`} />
          </div>
          <p className="text-sm bg-[var(--soft)] rounded-2xl p-3.5 mt-3 leading-relaxed">Picture check points to possible crop area. Agent confirms on farm. Main office decides with proof.</p>
        </Card>

        <Card>
          <h3 className="font-display text-xl font-bold">Confidence</h3>
          <div className="flex items-end gap-3 mt-3">
            <span className="font-display text-5xl font-black leading-none text-[var(--green)]">{check.confidence}%</span>
            <span className="pb-1"><Tag tone={check.confidence >= 75 ? "dark" : check.confidence >= 55 ? "gold" : "red"}>{confLabel(check.confidence)}</Tag>
              <span className="block text-sm text-[var(--muted)] mt-1">overall confidence</span></span>
          </div>
          <div className="mt-4 space-y-3">
            {[["Cropland confidence", check.perClass.cropland], ["Grassland confidence", check.perClass.grassland], ["Tall vegetation confidence", check.perClass.tall]].map(([label, v]: any) =>
              <div key={label}>
                <div className="flex justify-between gap-3 text-sm"><span className="font-semibold [overflow-wrap:anywhere]">{label}</span>
                  <strong>{v}% · {confLabel(v)}</strong></div>
                <div className="h-2.5 bg-[var(--soft)] rounded-full mt-1 overflow-hidden">
                  <div className={"h-full rounded-full " + (v >= 75 ? "bg-[var(--green)]" : v >= 55 ? "bg-[var(--gold)]" : "bg-[var(--red)]")} style={{ width: v + "%" }} /></div>
              </div>)}
          </div>
          {grassWeak && <div className="mt-4 bg-[#fdf0ec] border border-[#e5b8ae] rounded-2xl p-4 flex gap-2.5">
            <AlertTriangle size={20} className="text-[var(--red)] shrink-0 mt-0.5" />
            <p className="text-sm leading-relaxed"><strong>Grassland confidence is weak.</strong> Grass and crop may be mixed here. Agent should check on the farm before main office accepts.</p>
          </div>}
          <details className="mt-4 text-sm">
            <summary className="font-bold text-[var(--green)] cursor-pointer min-h-[48px] flex items-center">Technical detail (Main Office only)</summary>
            <div className="bg-[#eef0ea] rounded-2xl p-4 space-y-1.5 leading-relaxed [overflow-wrap:anywhere]">
              <p>GreenScape model: greenscape-champion-epoch6-tta-bias-v1</p>
              <p>FLAIR mIoU excluding other: 0.7162</p>
              <p>Grassland IoU: 0.5036</p>
              <p className="text-[var(--muted)]">Simulated demo values. No live model is connected.</p>
            </div>
          </details>
        </Card>

        <Card>
          <div id="picture-decision">
            <h3 className="font-display text-xl font-bold">Main office decision</h3>
            <p className="text-sm text-[var(--muted)] mt-1">Status now: <strong>{check.status}</strong>{check.reason ? <> · Last reason: {check.reason}</> : null}</p>
            {check.status === "Accepted" && <p className="mt-3 bg-[var(--soft)] rounded-2xl p-3.5 text-sm font-semibold">Accepted already. This farm cannot be accepted again.</p>}
            {check.status === "Sent back to agent" && <p className="mt-3 bg-[var(--amber-bg)] rounded-2xl p-3.5 text-sm font-semibold">Sent back already. Agent must check the farm again before a new decision.</p>}
            <div className="grid grid-cols-2 gap-2 mt-4">
              <button onClick={() => { setMode("accept"); setReason(""); setDecisionErr(""); }}
                className={"min-h-[56px] rounded-2xl border-2 font-bold px-2 " + (mode === "accept" ? "border-[var(--green)] bg-[var(--green)] text-white" : "border-[var(--line)] bg-white text-[var(--green)]")}>Accept Farm Picture Check</button>
              <button onClick={() => { setMode("sendback"); setReason(""); setDecisionErr(""); }}
                className={"min-h-[56px] rounded-2xl border-2 font-bold px-2 " + (mode === "sendback" ? "border-[var(--red)] bg-[var(--red)] text-white" : "border-[var(--line)] bg-white text-[var(--red)]")}>Send Back to Agent</button>
            </div>
            <div className="mt-4 space-y-2" role="radiogroup" aria-label="Decision reason">
              {(mode === "accept" ? ACCEPT_REASONS : SENDBACK_REASONS).map(r =>
                <button key={r} role="radio" aria-checked={reason === r} onClick={() => { setReason(r); setDecisionErr(""); }}
                  className={"w-full text-left min-h-[56px] rounded-2xl border-2 px-4 py-3 font-bold flex items-center gap-3 " + (reason === r ? "border-[var(--green)] bg-[var(--soft)]" : "border-[var(--line)] bg-white")}>
                  <span className={"w-6 h-6 rounded-full border-2 shrink-0 grid place-items-center " + (reason === r ? "border-[var(--green)] bg-[var(--green)] text-white" : "border-[var(--line)] text-transparent")}><Check size={14} /></span>
                  <span className="[overflow-wrap:anywhere]">{r}</span>
                </button>)}
            </div>
            <div className="mt-4">
              <Field label="Custom note (if you want)">
                <textarea rows={2} value={customNote} onChange={e => setCustomNote(e.target.value)} className={inputCls} placeholder="Add small note" /></Field>
            </div>
            {decisionErr && <p className="text-[var(--red)] font-semibold text-sm mt-3 flex gap-1.5 items-start"><AlertTriangle size={16} className="shrink-0 mt-0.5" />{decisionErr}</p>}
            <div className="mt-4">
              <Btn full kind={mode === "accept" ? "green" : "danger"} onClick={decide}>
                {mode === "accept" ? "Save Accept Decision" : "Save Send-Back Decision"}</Btn>
            </div>
          </div>
        </Card>
      </div>
    </div>

    <div className="sticky bottom-3 z-30 lg:hidden bg-[var(--paper)]/95 backdrop-blur border border-[var(--line)] rounded-full shadow-xl p-2 grid grid-cols-2 gap-2">
      <button onClick={() => goDecision("accept")} className="min-h-[52px] rounded-full bg-[var(--green)] text-white font-bold">Accept</button>
      <button onClick={() => goDecision("sendback")} className="min-h-[52px] rounded-full bg-white border-2 border-[var(--red)] text-[var(--red)] font-bold">Send Back</button>
    </div>

    {openPin && <Sheet title={`Pin ${myPins.findIndex((p: any) => p.id === openPin.id) + 1}: ${openPin.type}`} onClose={() => setPinId(null)}
      footer={<>
        <Btn kind="line" full onClick={() => pinAction(openPin, "Sent back")}>Send Pin Back</Btn>
        <Btn kind="soft" full onClick={() => pinAction(openPin, "Resolved")}>Mark Resolved</Btn>
        <Btn full onClick={() => pinAction(openPin, "Accepted")}>Accept Pin</Btn>
      </>}>
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-full shrink-0 grid place-items-center text-white font-black border-2 border-white shadow" style={{ background: pinColor(openPin.status) }}>
          {myPins.findIndex((p: any) => p.id === openPin.id) + 1}</span>
        <Tag tone={statusTone(openPin.status)}>{openPin.status}</Tag>
      </div>
      <div>
        <Row label="Pin type" value={openPin.type} />
        <Row label="Farmer" value={openPin.farmer} />
        <Row label="Agent" value={openPin.agent} />
        <Row label="Location" value={openPin.place} />
        <Row label="Photo proof" value={openPin.photo} />
        {openPin.reason && <Row label="Main office reason" value={openPin.reason} />}
      </div>
      <p className="bg-[var(--soft)] rounded-2xl p-4 leading-relaxed [overflow-wrap:anywhere]">Agent note: “{openPin.note}”</p>
      <Field label="Reason note for pin decision">
        <textarea rows={2} value={pinReason} onChange={e => setPinReason(e.target.value)} className={inputCls} placeholder="e.g. Pin needs ground check" /></Field>
    </Sheet>}
  </div>;
}

/* ================= MAIN OFFICE ================= */
function Office({ ctx, tab, setTab }: any) {
  const [fStatus, setFStatus] = useState("All"); const [fClan, setFClan] = useState("All"); const [q, setQ] = useState("");
  const [assignFor, setAssignFor] = useState<any>(null);
  const [newWork, setNewWork] = useState({ title: "", who: "Main office" });
  const [newBatch, setNewBatch] = useState<any>({ farmer: "", crop: "Rice", kg: "", price: "" });
  const [batchErr, setBatchErr] = useState("");
  const [recEdit, setRecEdit] = useState<any>({});
  const waitingFarmers = ctx.farmers.filter((f: any) => f.status === "Waiting");
  const waitingAgents = ctx.agents.filter((a: any) => a.status === "Waiting");
  const waitingProof = ctx.proof.filter((p: any) => p.status === "Waiting");
  const urgent = ctx.work.filter((w: any) => w.status === "Waiting");
  const soldTotal = ctx.sales.reduce((s: number, x: any) => s + x.total, 0);

  const setFarmer = (id: string, patch: any, msg: string, to?: string) => {
    ctx.setFarmers((fs: any[]) => fs.map(f => f.id === id ? { ...f, ...patch } : f));
    const f = ctx.farmers.find((x: any) => x.id === id);
    ctx.act(msg, to || f?.name, msg);
  };
  const confirmSale = (h: any) => {
    if (h.status === "Sold") { ctx.toast("This harvest batch is already sold. It cannot be sold again."); return; }
    if (ctx.sales.some((s: any) => s.harvestId === h.id)) { ctx.toast("Sale already made for this harvest batch. We did not add it twice."); return; }
    const total = h.kg * h.price;
    ctx.setHarvest((x: any[]) => x.map(y => y.id === h.id ? { ...y, status: "Sold" } : y));
    ctx.setSales((x: any[]) => [{ id: nid("S"), harvestId: h.id, farmer: h.farmer, crop: h.crop, total, status: "Waiting payment", buyer: h.buyer || ctx.profiles.buyer.name }, ...x]);
    ctx.act(`Sale confirmed: ${h.farmer} ${h.crop}, ${naira(total)}. Farmer keeps 95% (${naira(total * .95)}), FAaaS keeps 5% (${naira(total * .05)}).`,
      h.farmer, `Your ${h.crop} harvest batch sold for ${naira(total)}. You keep 95%: ${naira(total * .95)}. Waiting payment.`);
  };

  if (tab === "Profile") return null;
  return <div className="space-y-5">
    {tab === "Home" && <>
      <div className="bg-[var(--green)] text-white rounded-[2rem] p-6">
        <div className="text-sm font-bold text-[var(--gold2)]">NEXT ACTION</div>
        <h2 className="font-display text-2xl sm:text-3xl font-black mt-1 leading-tight">
          {waitingFarmers.length ? `Check ${waitingFarmers[0].name} joining form` : waitingProof.length ? "Check waiting photo proof" : "All caught up for now"}</h2>
        <p className="text-white/85 mt-2">{urgent.length} work waiting · {waitingFarmers.length} farmers waiting · {waitingProof.length} photo proof waiting</p>
        <div className="mt-4"><Btn kind="gold" onClick={() => setTab(waitingFarmers.length ? "Farmers" : "Urgent Work")}>Start Work</Btn></div>
      </div>
      <Nums items={[
        { value: ctx.farmers.length, label: "Farmers joined (demo)" },
        { value: ctx.agents.filter((a: any) => a.status === "Accepted").length, label: "Agents working" },
        { value: ctx.harvest.filter((h: any) => h.status === "Ready to book").length, label: "Harvest batches ready to book" },
        { value: naira(soldTotal), label: "Sales made (demo)" },
      ]} />
      <div><h2 className="font-display text-2xl font-black mb-3">Urgent work list</h2>
        <div className="grid md:grid-cols-2 gap-4">{urgent.slice(0, 4).map((w: any) => <WorkCard key={w.id} ctx={ctx} w={w} />)}
          {!urgent.length && <Card>No urgent work waiting.</Card>}</div></div>
      <ChangesList ctx={ctx} />
    </>}

    {tab === "Urgent Work" && <>
      <Card><h2 className="font-display text-2xl font-black">Create work</h2>
        <div className="grid sm:grid-cols-3 gap-3 mt-4">
          <TextIn value={newWork.title} onChange={(e: any) => setNewWork({ ...newWork, title: e.target.value })} placeholder="Work to do, e.g. Visit Ngozi Eze farm" />
          <Sel value={newWork.who} onChange={(v: string) => setNewWork({ ...newWork, who: v })} options={["Main office", ...ctx.agents.filter((a: any) => a.status === "Accepted").map((a: any) => a.name)]} />
          <Btn onClick={() => {
            if (!newWork.title.trim()) { ctx.toast("Write the work to do first."); return; }
            if (ctx.work.some((w: any) => w.title.toLowerCase() === newWork.title.trim().toLowerCase() && w.status === "Waiting")) { ctx.toast("This work is already on the list."); return; }
            ctx.setWork((w: any[]) => [{ id: nid("W"), title: newWork.title.trim(), who: newWork.who, urgency: "Urgent", status: "Waiting", detail: "Created by main office (demo)." }, ...w]);
            ctx.act(`Work created: ${newWork.title.trim()}`, newWork.who, `New work for you: ${newWork.title.trim()}`);
            setNewWork({ title: "", who: "Main office" });
          }}><Plus size={18} /> Create Work</Btn>
        </div></Card>
      <div className="grid md:grid-cols-2 gap-4">{ctx.work.map((w: any) => <WorkCard key={w.id} ctx={ctx} w={w} />)}</div>
    </>}

    {tab === "Farmers" && <>
      <FilterBar>
        <Field label="Search name"><TextIn value={q} onChange={(e: any) => setQ(e.target.value)} placeholder="Search" /></Field>
        <Field label="Status"><Sel value={fStatus} onChange={setFStatus} options={["All", "Waiting", "Accepted", "Not accepted", "More details asked"]} /></Field>
        <Field label="Clan"><Sel value={fClan} onChange={setFClan} options={["All", ...CLANS]} /></Field>
      </FilterBar>
      <div className="grid md:grid-cols-2 gap-4">
        {ctx.farmers.filter((f: any) => (fStatus === "All" || f.status === fStatus) && (fClan === "All" || f.clan === fClan) && f.name.toLowerCase().includes(q.toLowerCase()))
          .map((f: any) => <FarmerCard key={f.id} ctx={ctx} f={f} actions={
            <div className="flex flex-wrap gap-2 mt-4">
              {f.status !== "Accepted" && <Btn small onClick={() => setFarmer(f.id, { status: "Accepted" }, `${f.name} accepted by main office.`)}><Check size={16} /> Accept</Btn>}
              {f.status === "Waiting" && <Btn small kind="danger" onClick={() => setFarmer(f.id, { status: "Not accepted" }, `${f.name} not accepted. Main office will tell farmer why.`)}>Not Accept</Btn>}
              <Btn small kind="soft" onClick={() => setFarmer(f.id, { status: "More details asked" }, `Main office asked ${f.name} for more details.`)}>Ask for More Details</Btn>
              <Btn small kind="line" onClick={() => setAssignFor(f)}>Assign Agent</Btn>
            </div>} />)}
      </div>
      {!ctx.farmers.length && <Card>No farmers yet.</Card>}
      {assignFor && <Sheet title={`Assign agent to ${assignFor.name}`} onClose={() => setAssignFor(null)}
        footer={<Btn kind="line" full onClick={() => setAssignFor(null)}>Cancel</Btn>}>
        <p className="text-[var(--muted)]">Choose agent near {assignFor.community}, {assignFor.clan}.</p>
        <div className="space-y-2">{ctx.agents.filter((a: any) => a.status === "Accepted").map((a: any) =>
          <button key={a.id} onClick={() => { setFarmer(assignFor.id, { agentId: a.agentId }, `${a.name} (${a.agentId}) is now agent for ${assignFor.name}.`, assignFor.name); setAssignFor(null); }}
            className="w-full text-left min-h-[60px] bg-[var(--soft)] rounded-2xl px-4 py-3 font-bold flex justify-between gap-3">
            <span className="[overflow-wrap:anywhere]">{a.name} · {a.community}</span><span className="text-[var(--green)] shrink-0">{a.agentId}</span></button>)}
        </div>
      </Sheet>}
    </>}

    {tab === "Agents" && <div className="grid md:grid-cols-2 gap-4">
      {ctx.agents.map((a: any) => <Card key={a.id}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><h3 className="font-display text-xl font-bold [overflow-wrap:anywhere]">{a.name}</h3>
            <p className="text-sm text-[var(--muted)]">{a.community} · {a.clan}</p></div>
          <Tag tone={statusTone(a.status)}>{a.status}</Tag>
        </div>
        <div className="mt-3">
          <Row label="Agent ID" value={a.status === "Accepted" ? a.agentId + " (working)" : a.agentId + " (kept, not working yet)"} />
          <Row label="Phone" value={a.phone} /><Row label="Language" value={a.language} />
          <Row label="Experience" value={a.experience} /><Row label="Why join" value={a.why} />
          <Row label="Farmers" value={ctx.farmers.filter((f: any) => f.agentId === a.agentId).length} />
        </div>
        {a.status === "Waiting" && <div className="flex flex-wrap gap-2 mt-4">
          <Btn small onClick={() => { ctx.setAgents((x: any[]) => x.map(y => y.id === a.id ? { ...y, status: "Accepted" } : y)); ctx.act(`${a.name} accepted. Agent ID ${a.agentId} is now working.`, a.name, `Main office accepted you. Your Agent ID ${a.agentId} is now working.`); }}><Check size={16} /> Accept Agent</Btn>
          <Btn small kind="danger" onClick={() => { ctx.setAgents((x: any[]) => x.map(y => y.id === a.id ? { ...y, status: "Not accepted" } : y)); ctx.act(`${a.name} not accepted as agent.`, a.name, "Main office did not accept your agent form."); }}>Not Accept</Btn>
        </div>}
      </Card>)}
    </div>}

    {tab === "Work Proof" && <div className="grid md:grid-cols-2 gap-4">
      {ctx.proof.map((p: any) => <Card key={p.id}>
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="font-display text-xl font-bold [overflow-wrap:anywhere]">{p.farmer}</h3>
            <p className="text-sm text-[var(--muted)]">Agent: {p.agent} · {p.when}</p></div>
          <Tag tone={statusTone(p.status)}>{p.status}</Tag>
        </div>
        <div className="mt-4 h-36 rounded-3xl bg-gradient-to-br from-[#dcebc9] to-[#b7d69a] grid place-items-center text-[var(--green)]">
          <div className="text-center"><Camera size={34} className="mx-auto" /><div className="text-xs font-bold mt-1">Farm photo (simulated)</div></div>
        </div>
        <p className="mt-3 leading-relaxed text-[15px] [overflow-wrap:anywhere]">“{p.note}”</p>
        <p className="text-sm text-[var(--muted)] mt-1">{p.place}</p>
        {p.status === "Waiting" && <div className="flex flex-wrap gap-2 mt-4">
          <Btn small onClick={() => { ctx.setProof((x: any[]) => x.map(y => y.id === p.id ? { ...y, status: "Accepted" } : y)); ctx.act(`Photo proof accepted for ${p.farmer}.`, p.agent, `Main office accepted your photo proof for ${p.farmer}.`); }}><Check size={16} /> Accept Proof</Btn>
          <Btn small kind="danger" onClick={() => { ctx.setProof((x: any[]) => x.map(y => y.id === p.id ? { ...y, status: "Not accepted" } : y)); ctx.act(`Photo proof not accepted for ${p.farmer}. Agent will send again.`, p.agent, `Photo proof for ${p.farmer} was not accepted. Please visit and send again.`); }}>Not Accept</Btn>
        </div>}
      </Card>)}
      {!ctx.proof.length && <Card>No photo proof yet.</Card>}
    </div>}

    {tab === "Farm Picture Check" && <FarmPictureCheck ctx={ctx} />}

    {tab === "Farm Records" && <div className="grid md:grid-cols-2 gap-4">
      {ctx.farmers.filter((f: any) => f.status === "Accepted").map((f: any) => {
        const r = ctx.records[f.id] || { area: f.hectares + " hectares", water: "Good", edge: "Farm edge check waiting", lastVisit: "Not yet", note: "" };
        const e = recEdit[f.id] || r;
        const pc = ctx.checks.find((c: any) => c.farmerId === f.id);
        return <Card key={f.id}>
          <h3 className="font-display text-xl font-bold [overflow-wrap:anywhere]">Farm Record Card — {f.name}</h3>
          <p className="text-sm text-[var(--muted)]">{f.crop} · {f.community}, {f.clan} · Follow the farm record to know where crop came from.</p>
          <div className="mt-3"><Row label="Crop area" value={r.area} /><Row label="Last agent visit" value={r.lastVisit} />
            <Row label="Farm picture check" value={r.pictureStatus || plainPictureStatus(pc)} />
            {(r.pictureDate || pc?.date) && <Row label="Picture check date" value={r.pictureDate || pc.date} />}
            {pc?.status === "Accepted" && <Row label="Crop area estimate" value={(r.pictureEstimate || pc.estimate + " hectares")} />}
            {(r.pictureReason || pc?.reason) && <Row label="Main office decision reason" value={r.pictureReason || pc.reason} />}
          </div>
          <div className="space-y-3 mt-3">
            <Field label="Water level in crop"><Sel value={e.water} onChange={(v: string) => setRecEdit({ ...recEdit, [f.id]: { ...e, water: v } })} options={["Good", "A little low", "Too much water", "Dry"]} /></Field>
            <Field label="Farm edge check"><Sel value={e.edge} onChange={(v: string) => setRecEdit({ ...recEdit, [f.id]: { ...e, edge: v } })} options={["Agent walked the farm edge", "Farm edge check waiting", "Agent to walk again"]} /></Field>
            <Field label="Note"><TextIn value={e.note} onChange={(ev: any) => setRecEdit({ ...recEdit, [f.id]: { ...e, note: ev.target.value } })} placeholder="Short note" /></Field>
            <Btn small full onClick={() => { ctx.setRecords({ ...ctx.records, [f.id]: { ...r, ...e } }); ctx.act(`Farm Record Card updated for ${f.name}.`, f.name, "Your Farm Record Card was updated by main office."); }}>Save Changes</Btn>
          </div>
        </Card>;
      })}
    </div>}

    {tab === "Harvest Batches" && <>
      <Card><h2 className="font-display text-2xl font-black">Create harvest batch</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
          <Sel value={newBatch.farmer} onChange={(v: string) => setNewBatch({ ...newBatch, farmer: v })} placeholder="Choose farmer"
            options={ctx.farmers.filter((f: any) => f.status === "Accepted").map((f: any) => f.name)} />
          <Sel value={newBatch.crop} onChange={(v: string) => setNewBatch({ ...newBatch, crop: v })} options={["Rice", "Cassava"]} />
          <TextIn inputMode="numeric" value={newBatch.kg} onChange={(e: any) => setNewBatch({ ...newBatch, kg: e.target.value })} placeholder="Kg, e.g. 800" />
          <TextIn inputMode="numeric" value={newBatch.price} onChange={(e: any) => setNewBatch({ ...newBatch, price: e.target.value })} placeholder="Price per kg ₦" />
          <Btn onClick={() => {
            if (!newBatch.farmer || !(Number(newBatch.kg) > 0) || !(Number(newBatch.price) > 0)) { setBatchErr("Choose farmer and write kg and price bigger than zero."); return; }
            if (ctx.harvest.some((h: any) => h.farmer === newBatch.farmer && h.crop === newBatch.crop && h.kg === Number(newBatch.kg) && h.status !== "Sold")) { setBatchErr("This harvest batch already exists. We did not add it twice."); return; }
            setBatchErr("");
            const farmer = ctx.farmers.find((f: any) => f.name === newBatch.farmer);
            ctx.setHarvest((x: any[]) => [{ id: nid("H"), farmer: newBatch.farmer, crop: newBatch.crop, kg: Number(newBatch.kg), price: Number(newBatch.price), status: "Ready to book", buyer: "", clan: farmer?.clan || "" }, ...x]);
            ctx.act(`Harvest batch created: ${newBatch.farmer}, ${newBatch.crop}, ${newBatch.kg} kg.`, newBatch.farmer, `Your ${newBatch.crop} harvest batch is ready for buyer to book.`);
            setNewBatch({ farmer: "", crop: "Rice", kg: "", price: "" });
          }}><Plus size={18} /> Create Harvest Batch</Btn>
        </div>
        {batchErr && <p className="text-[var(--red)] font-semibold text-sm mt-3 flex gap-1 items-center"><AlertTriangle size={15} />{batchErr}</p>}
      </Card>
      <div className="grid md:grid-cols-2 gap-4">{ctx.harvest.map((h: any) =>
        <HarvestCard key={h.id} h={h} actions={h.status === "Booked"
          ? <div className="mt-4"><Btn full kind="gold" onClick={() => confirmSale(h)}>Confirm Sale</Btn></div>
          : h.status === "Sold" ? <p className="mt-4 text-sm font-bold text-[var(--muted)]">Sold. This harvest batch cannot be sold again.</p> : null} />)}
      </div>
    </>}

    {tab === "Sale and Payment" && <div className="grid md:grid-cols-2 gap-4">
      {ctx.sales.map((s: any) => <Card key={s.id}>
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="font-display text-xl font-bold [overflow-wrap:anywhere]">{s.farmer} — {s.crop}</h3>
            <p className="text-sm text-[var(--muted)]">Buyer: {s.buyer}</p></div>
          <Tag tone={statusTone(s.status)}>{s.status}</Tag>
        </div>
        <div className="mt-3">
          <Row label="Full amount" value={naira(s.total)} />
          <Row label="Farmer keeps 95%" value={naira(s.total * .95)} />
          <Row label="FAaaS keeps 5%" value={naira(s.total * .05)} />
        </div>
        {s.status !== "Paid" && <div className="flex flex-wrap gap-2 mt-4">
          <Btn small onClick={() => { ctx.setSales((x: any[]) => x.map(y => y.id === s.id ? { ...y, status: "Paid" } : y)); ctx.act(`Payment paid for ${s.farmer}. Farmer gets ${naira(s.total * .95)} (95%).`, s.farmer, `Payment done. You get ${naira(s.total * .95)} — your 95%.`); }}>Mark Payment Paid</Btn>
          <Btn small kind="danger" onClick={() => { ctx.setSales((x: any[]) => x.map(y => y.id === s.id ? { ...y, status: "Payment failed" } : y)); ctx.act(`Payment failed for ${s.farmer}. Main office will follow buyer.`, s.buyer, `Payment for ${s.farmer} ${s.crop} failed. Please pay again.`); }}>Mark Payment Failed</Btn>
        </div>}
      </Card>)}
      {!ctx.sales.length && <Card>No sale yet.</Card>}
    </div>}

    {tab === "Summary Numbers" && <>
      <Nums items={[
        { value: ctx.farmers.filter((f: any) => f.status === "Accepted").length, label: "Farmers accepted" },
        { value: waitingFarmers.length, label: "Farmers waiting" },
        { value: ctx.agents.filter((a: any) => a.status === "Accepted").length, label: "Agents working" },
        { value: waitingAgents.length, label: "Agents waiting" },
        { value: ctx.farmers.reduce((s: number, f: any) => s + (Number(f.hectares) || 0), 0).toFixed(1) + " ha", label: "Farm land joined (demo)" },
        { value: ctx.harvest.filter((h: any) => h.status === "Sold").length, label: "Harvest batches sold" },
        { value: naira(soldTotal * .95), label: "Farmer share 95% (demo)" },
        { value: naira(soldTotal * .05), label: "FAaaS share 5% (demo)" },
        { value: ctx.checks.filter((c: any) => c.status === "Accepted").length, label: "Farm picture checks accepted" },
        { value: ctx.checks.filter((c: any) => c.status === "Waiting for main office" || c.status === "Agent marked spots to check").length, label: "Farm picture checks waiting" },
        { value: ctx.checks.filter((c: any) => c.status === "Sent back to agent").length, label: "Farm picture checks sent back" },
        { value: ctx.pins.filter((p: any) => p.status === "Waiting" || p.status === "Sent back").length, label: "Correction pins to check" },
      ]} />
      <div className="grid md:grid-cols-2 gap-4">
        <Card><h3 className="font-display text-xl font-bold mb-2">Farmers by clan</h3>
          {CLANS.map(c => <Row key={c} label={c} value={ctx.farmers.filter((f: any) => f.clan === c).length + " farmers"} />)}</Card>
        <Card><h3 className="font-display text-xl font-bold mb-2">Crops</h3>
          <Row label="Rice farmers" value={ctx.farmers.filter((f: any) => /rice/i.test(f.crop)).length} />
          <Row label="Cassava farmers" value={ctx.farmers.filter((f: any) => /cassava/i.test(f.crop)).length} />
          <Row label="Pilot first step" value="20 hectares in Ikwuano" />
          <Row label="Next step" value="Abia 17 LGAs" /></Card>
      </div>
      <ChangesList ctx={ctx} />
    </>}
  </div>;
}
function WorkCard({ ctx, w }: any) {
  return <Card>
    <div className="flex items-start justify-between gap-3">
      <h3 className="font-display text-lg font-bold leading-snug [overflow-wrap:anywhere]">{w.title}</h3>
      <Tag tone={w.urgency === "Urgent" && w.status === "Waiting" ? "gold" : statusTone(w.status)}>{w.status === "Waiting" ? w.urgency : w.status}</Tag>
    </div>
    <p className="text-sm text-[var(--muted)] mt-1.5 [overflow-wrap:anywhere]">{w.detail}</p>
    <div className="mt-2"><Row label="Who will do it" value={w.who} /></div>
    {w.status === "Waiting" && <div className="mt-3"><Btn small onClick={() => {
      ctx.setWork((x: any[]) => x.map(y => y.id === w.id ? { ...y, status: "Done" } : y));
      if (w.checkId) ctx.setChecks((c: any[]) => c.map(y => y.id === w.checkId && y.status === "Sent back to agent" ? { ...y, status: "Waiting for main office" } : y));
      if (w.pinId) ctx.setPins((p: any[]) => p.map(y => y.id === w.pinId && y.status === "Sent back" ? { ...y, status: "Waiting" } : y));
      ctx.act(`Work done: ${w.title}`, "Main office", `Work done: ${w.title}`);
    }}><Check size={16} /> Mark Work Done</Btn></div>}
  </Card>;
}

/* ================= AGENT ================= */
function AgentPage({ ctx, tab, setTab }: any) {
  const me = ctx.agents.find((a: any) => a.agentId === "AGT-101") || ctx.agents[0];
  const myFarmers = ctx.farmers.filter((f: any) => f.agentId === me.agentId);
  const myWork = ctx.work.filter((w: any) => w.who === me.name || /visit|check .* farm/i.test(w.title));
  const [started, setStarted] = useState<string[]>([]);
  const [proofForm, setProofForm] = useState<any>({ farmer: myFarmers[0]?.name || "", note: "", photo: "Photo taken (simulated)" });
  const [proofErr, setProofErr] = useState("");
  const [sent, setSent] = useState(false);
  const [openPinCheck, setOpenPinCheck] = useState<string | null>(null);
  const [pinNotes, setPinNotes] = useState<any>({});
  const [pinPhotos, setPinPhotos] = useState<any>({});
  const myPins = ctx.pins.filter((p: any) => p.agent === me.name && (p.status === "Waiting" || p.status === "Sent back"));
  const markPinChecked = (pin: any) => {
    const note = (pinNotes[pin.id] || "").trim();
    if (!note) { ctx.toast("Write what you saw at this spot first."); return; }
    ctx.setPins((p: any[]) => p.map(y => y.id === pin.id ? { ...y, status: "Resolved", note: y.note + " Agent checked: " + note, photo: pinPhotos[pin.id] ? "Photo proof sent (simulated)" : "No photo yet" } : y));
    ctx.setChecks((c: any[]) => c.map(y => y.id === pin.checkId && y.status === "Sent back to agent" ? { ...y, status: "Waiting for main office" } : y));
    ctx.setWork((w: any[]) => w.map(y => y.pinId === pin.id && y.status === "Waiting" ? { ...y, status: "Done" } : y));
    ctx.act(`Spot checked on ${pin.farmer} farm: ${pin.type}.`, "Main office", `${me.name} checked the spot on ${pin.farmer} farm: ${pin.type}. ${note}`);
    setOpenPinCheck(null);
  };
  const addPinSheet = () => ctx.setSheet({
    title: "Add Correction Pin",
    body: <AddPinForm farmers={myFarmers.map((f: any) => f.name)} onCancel={() => ctx.setSheet(null)}
      onSave={(v: any) => {
        const chk = ctx.checks.find((c: any) => c.farmer === v.farmer);
        ctx.setPins((p: any[]) => [...p, { id: nid("PIN"), checkId: chk?.id || "", farmer: v.farmer, agent: me.name, x: v.x, y: v.y, type: v.type, note: v.note, photo: "No photo yet", place: v.place, status: "Waiting", reason: "" }]);
        if (chk && chk.status === "Waiting for main office")
          ctx.setChecks((c: any[]) => c.map(y => y.id === chk.id ? { ...y, status: "Agent marked spots to check" } : y));
        ctx.act(`Correction pin added for ${v.farmer}: ${v.type}.`, "Main office", `${me.name} marked a spot to check on ${v.farmer} farm: ${v.type}.`);
        ctx.setSheet(null);
      }} />,
  });
  if (tab === "Profile") return null;
  return <div className="space-y-5">
    {tab === "Today Work" && <>
      <div className="bg-[var(--green)] text-white rounded-[2rem] p-6">
        <p className="font-bold text-[var(--gold2)]">Hello, {ctx.profiles.agent.name}</p>
        <h2 className="font-display text-2xl sm:text-3xl font-black mt-1">Your work today in {me.community}</h2>
        <p className="text-white/85 mt-2">You see only your community work and farmers given to you.</p>
      </div>
      <Nums items={[
        { value: myFarmers.length, label: "Farmers given to you" },
        { value: myWork.filter((w: any) => w.status === "Waiting").length, label: "Work waiting today" },
        { value: ctx.proof.filter((p: any) => p.agent === me.name && p.status === "Waiting").length, label: "Photo proof waiting check" },
        { value: ctx.proof.filter((p: any) => p.agent === me.name && p.status === "Accepted").length, label: "Photo proof accepted" },
      ]} />
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="font-display text-2xl font-black">Spots to check</h2>
          <Btn small kind="gold" onClick={addPinSheet}><Flag size={16} /> Add Correction Pin</Btn>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {myPins.map((pin: any) => {
            const chk = ctx.checks.find((c: any) => c.id === pin.checkId);
            return <Card key={pin.id}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold [overflow-wrap:anywhere]">{pin.farmer} farm</h3>
                <Tag tone={statusTone(pin.status)}>{pin.status === "Sent back" ? "Check again" : "Spot to check"}</Tag>
              </div>
              <p className="mt-2 font-semibold">Main office marked a spot to check.</p>
              <div className="mt-2">
                <Row label="Spot" value={pin.place} />
                <Row label="What to check" value={pin.type} />
              </div>
              <p className="text-[15px] mt-2 leading-relaxed [overflow-wrap:anywhere]">{pin.note}</p>
              {chk && chk.perClass.grassland < 60 && <p className="mt-2 text-sm font-bold text-[#7a5800] bg-[var(--amber-bg)] rounded-2xl px-3.5 py-2.5">Grass and crop may be mixed here.</p>}
              {openPinCheck === pin.id ? <div className="mt-4 space-y-3">
                <Field label="What did you see at this spot?">
                  <textarea rows={3} value={pinNotes[pin.id] || ""} onChange={e => setPinNotes({ ...pinNotes, [pin.id]: e.target.value })} className={inputCls} placeholder="Write what you saw on the farm" /></Field>
                <button onClick={() => setPinPhotos({ ...pinPhotos, [pin.id]: !pinPhotos[pin.id] })}
                  className="w-full min-h-[52px] rounded-2xl border-2 border-[var(--line)] bg-white font-bold flex items-center justify-center gap-2">
                  <Camera size={18} /> {pinPhotos[pin.id] ? "Photo taken (simulated)" : "Take photo (simulated)"}</button>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Btn kind="line" full onClick={() => setOpenPinCheck(null)}>Cancel</Btn>
                  <Btn full onClick={() => markPinChecked(pin)}><Check size={18} /> Save Checked</Btn>
                </div>
              </div> : <div className="flex flex-col sm:flex-row gap-2 mt-4">
                <Btn full onClick={() => setOpenPinCheck(pin.id)}><Check size={18} /> Mark Checked</Btn>
                <Btn full kind="soft" onClick={() => { setProofForm({ ...proofForm, farmer: pin.farmer }); setTab("Send Photo or Report"); }}>
                  <Camera size={18} /> Send Photo or Report</Btn>
              </div>}
            </Card>;
          })}
          {!myPins.length && <Card>No spot to check now.</Card>}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {myWork.map((w: any) => <Card key={w.id}>
          <div className="flex justify-between gap-3"><h3 className="font-display text-lg font-bold [overflow-wrap:anywhere]">{w.title}</h3>
            <Tag tone={statusTone(w.status)}>{started.includes(w.id) && w.status === "Waiting" ? "Started" : w.status}</Tag></div>
          <p className="text-sm text-[var(--muted)] mt-1.5">{w.detail}</p>
          {w.status === "Waiting" && <div className="flex flex-col sm:flex-row flex-wrap gap-2 mt-4">
            <Btn full onClick={() => { setStarted(s => [...s, w.id]); ctx.act(`Work started: ${w.title}`); }}>Start Work</Btn>
            <Btn full kind="gold" onClick={() => setTab("Send Photo or Report")}>Send Photo or Report</Btn>
            <Btn full kind="soft" onClick={() => {
              ctx.setWork((x: any[]) => x.map(y => y.id === w.id ? { ...y, status: "Done" } : y));
              if (w.checkId) ctx.setChecks((c: any[]) => c.map(y => y.id === w.checkId && y.status === "Sent back to agent" ? { ...y, status: "Waiting for main office" } : y));
              if (w.pinId) ctx.setPins((p: any[]) => p.map(y => y.id === w.pinId && y.status === "Sent back" ? { ...y, status: "Waiting" } : y));
              ctx.act(`Work done: ${w.title}`, "Main office", `${me.name} finished work: ${w.title}`);
            }}><Check size={18} /> Mark Work Done</Btn>
          </div>}
        </Card>)}
        {!myWork.length && <Card>No work waiting today.</Card>}
      </div>
    </>}
    {tab === "My Farmers" && <div className="grid md:grid-cols-2 gap-4">
      {myFarmers.map((f: any) => <FarmerCard key={f.id} ctx={ctx} f={f} actions={
        <div className="mt-4"><Btn full kind="soft" onClick={() => { setProofForm({ ...proofForm, farmer: f.name }); setTab("Send Photo or Report"); }}>
          <Camera size={18} /> Send Photo or Report for {f.name.split(" ")[0]}</Btn></div>} />)}
      {!myFarmers.length && <Card>No farmer given to you yet.</Card>}
    </div>}
    {tab === "Send Photo or Report" && <Card>
      <h2 className="font-display text-2xl font-black">Send photo or report</h2>
      <p className="text-[var(--muted)] mt-1">Main office will check your proof. Photo and farm place here are simulated for demo.</p>
      {sent ? <div className="text-center py-8">
        <span className="mx-auto w-16 h-16 rounded-full bg-[var(--soft)] grid place-items-center text-[var(--green)]"><Check size={32} /></span>
        <p className="font-bold mt-4">Photo proof sent. Waiting for main office check.</p>
        <div className="mt-5 flex flex-col sm:flex-row gap-3 justify-center">
          <Btn onClick={() => setSent(false)}>Send Another</Btn>
          <Btn kind="line" onClick={() => setTab("Messages Sent")}>See Messages Sent</Btn>
        </div></div>
      : <div className="space-y-4 mt-5">
        <Field label="Farmer you visited">
          <Sel value={proofForm.farmer} onChange={(v: string) => setProofForm({ ...proofForm, farmer: v })} placeholder="Choose farmer" options={myFarmers.map((f: any) => f.name)} /></Field>
        <Field label="What did you see on the farm?">
          <textarea rows={4} value={proofForm.note} onChange={e => setProofForm({ ...proofForm, note: e.target.value })} className={inputCls}
            placeholder="e.g. Rice is growing well. Water level in crop is good." /></Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-[var(--soft)] rounded-3xl p-4 flex gap-3"><Camera className="text-[var(--green)] shrink-0" />
            <div><div className="font-bold text-sm">Farm photo</div><div className="text-sm text-[var(--muted)]">{proofForm.photo}</div>
              <button onClick={() => { setProofForm({ ...proofForm, photo: proofForm.photo.includes("taken") ? "No photo yet (simulated)" : "Photo taken (simulated)" }); }}
                className="text-sm font-bold text-[var(--green)] underline min-h-[44px]">Change photo state (demo)</button></div></div>
          <div className="bg-[var(--soft)] rounded-3xl p-4 flex gap-3"><MapPin className="text-[var(--green)] shrink-0" />
            <div><div className="font-bold text-sm">Farm place</div><div className="text-sm text-[var(--muted)]">Demo farm place: {me.community} (simulated)</div></div></div>
        </div>
        {proofErr && <p className="text-[var(--red)] font-semibold text-sm flex gap-1 items-center"><AlertTriangle size={15} />{proofErr}</p>}
        <Btn full kind="gold" onClick={() => {
          if (!proofForm.farmer) { setProofErr("Choose the farmer you visited."); return; }
          if (!proofForm.note.trim()) { setProofErr("Write what you saw on the farm."); return; }
          if (!proofForm.photo.includes("taken")) { setProofErr("Take farm photo first (simulated)."); return; }
          setProofErr("");
          ctx.setProof((x: any[]) => [{ id: nid("P"), farmer: proofForm.farmer, agent: me.name, note: proofForm.note.trim(), when: "Just now", status: "Waiting", place: `Demo farm place: ${me.community} (simulated)` }, ...x]);
          ctx.act(`Photo proof sent for ${proofForm.farmer}. Waiting main office check.`, "Main office", `${me.name} sent photo proof for ${proofForm.farmer}.`);
          setProofForm({ ...proofForm, note: "" }); setSent(true);
        }}><Send size={18} /> Send Photo or Report</Btn>
      </div>}
    </Card>}
    {tab === "Messages Sent" && <div className="space-y-4">
      {ctx.messages.map((m: any) => <Card key={m.id}>
        <div className="flex justify-between gap-3"><strong className="[overflow-wrap:anywhere]">To: {m.to}</strong><span className="text-xs text-[var(--muted)] shrink-0">{m.when}</span></div>
        <p className="text-[15px] mt-1.5 leading-relaxed [overflow-wrap:anywhere]">{m.text}</p></Card>)}
      <ChangesList ctx={ctx} />
    </div>}
  </div>;
}

/* ================= FARMER ================= */
function FarmerPage({ ctx, tab, setTab }: any) {
  const me = ctx.farmers[0];
  const agent = ctx.agents.find((a: any) => a.agentId === me.agentId);
  const record = ctx.records[me.id] || {};
  const myCheck = ctx.checks.find((c: any) => c.farmerId === me.id);
  const pictureRows = <>
    <Row label="Farm picture check" value={record.pictureStatus || plainPictureStatus(myCheck)} />
    {(record.pictureDate || myCheck?.date) && <Row label="Date" value={record.pictureDate || myCheck.date} />}
    {myCheck?.status === "Accepted" && <Row label="Crop area estimate" value={record.pictureEstimate || myCheck.estimate + " hectares"} />}
    {(record.pictureReason || myCheck?.reason) && <Row label="Main office reason" value={record.pictureReason || myCheck.reason} />}
  </>;
  const myHarvest = ctx.harvest.filter((h: any) => h.farmer === me.name);
  const mySales = ctx.sales.filter((s: any) => s.farmer === me.name);
  if (tab === "Profile") return null;
  const nextStep = !agent ? "Main office will find agent for you. Wait for agent name."
    : mySales.some((s: any) => s.status === "Waiting payment") ? "Your crop sold. Waiting for buyer payment."
    : myHarvest.some((h: any) => h.status === "Ready to book") ? "Your harvest batch is ready. Buyer who buys in bulk can book it."
    : "Your agent will visit your farm this week. Be ready to walk farm together.";
  return <div className="space-y-5">
    {tab === "Home" && <>
      <div className="bg-[var(--green)] text-white rounded-[2rem] p-6">
        <p className="font-bold text-[var(--gold2)]">Hello, {ctx.profiles.farmer.name}</p>
        <div className="text-sm font-bold mt-4 text-white/70">YOUR NEXT STEP</div>
        <h2 className="font-display text-2xl sm:text-3xl font-black mt-1 leading-tight">{nextStep}</h2>
        <p className="text-white/85 mt-3">Joining is free. When your crop sells, you keep 95%. FAaaS keeps 5%. If no sale, no fee.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Card><h3 className="font-display text-xl font-bold">My agent</h3>
          {agent ? <><p className="mt-2 font-bold text-lg [overflow-wrap:anywhere]">{agent.name}</p>
            <Row label="Agent ID" value={agent.agentId} /><Row label="Phone" value={agent.phone} /><Row label="Community" value={agent.community} /></>
            : <p className="mt-2"><Tag tone="gold">Waiting for agent</Tag><span className="block mt-2 text-[var(--muted)]">Main office will find agent near you.</span></p>}
          <div className="mt-4"><Btn small kind="soft" onClick={() => setTab("My Agent")}>See My Agent</Btn></div></Card>
        <Card><h3 className="font-display text-xl font-bold">Agreement</h3>
          <div className="mt-2"><Row label="Status" value={me.agreement} /><Row label="Crop" value={`${me.crop} · ${me.hectares} hectares`} />
          <Row label="Farm place" value={`${me.village}, ${me.community}`} /></div></Card>
        <Card><h3 className="font-display text-xl font-bold">Farm Record Card</h3>
          <div className="mt-2"><Row label="Crop area" value={record.area || "—"} /><Row label="Water level in crop" value={record.water || "—"} />
          <Row label="Last agent visit" value={record.lastVisit || "—"} />{pictureRows}</div>
          <div className="mt-4"><Btn small kind="soft" onClick={() => setTab("Farm Record Card")}>See Farm Record Card</Btn></div></Card>
        <Card><h3 className="font-display text-xl font-bold">Harvest and sale</h3>
          {myHarvest.length ? myHarvest.map((h: any) => <Row key={h.id} label={`${h.crop} ${h.kg} kg`} value={h.status === "Booked" ? "Buyer has booked it" : h.status} />)
            : <p className="text-[var(--muted)] mt-2">No harvest batch yet. It will show here when crop is ready.</p>}
          {mySales.map((s: any) => <Row key={s.id} label="Payment" value={`${s.status} · you keep ${naira(s.total * .95)}`} />)}
          <div className="mt-4"><Btn small kind="soft" onClick={() => setTab("Harvest and Sale")}>See Harvest and Sale</Btn></div></Card>
      </div>
    </>}
    {tab === "My Agent" && (agent ? <Card className="max-w-xl">
      <div className="flex items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-[var(--green)] text-white font-black text-xl grid place-items-center shrink-0">{agent.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}</span>
        <div className="min-w-0"><h2 className="font-display text-2xl font-black [overflow-wrap:anywhere]">{agent.name}</h2>
          <p className="text-[var(--muted)]">Your agent · {agent.agentId}</p></div>
      </div>
      <div className="mt-4">
        <Row label="Phone" value={agent.phone} /><Row label="Community" value={agent.community} />
        <Row label="Language" value={agent.language} /><Row label="Last visit" value={record.lastVisit || "This week"} />
      </div>
      <p className="mt-4 leading-relaxed text-[var(--muted)]">Your agent knows your name, walks your farm with you, and stays from planting to sale.</p>
      <div className="mt-5 flex flex-col sm:flex-row gap-3">
        <a href={`tel:${agent.phone}`} className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-full bg-[var(--green)] text-white font-bold w-full sm:w-auto"><Phone size={18} /> Call Agent</a>
        <Btn kind="line" full onClick={() => ctx.act(`Message sent to ${agent.name} (simulated).`, agent.name, `${me.name} wants to speak with you.`)}>Send Message (Demo)</Btn>
      </div>
    </Card> : <Card><Tag tone="gold">Waiting for agent</Tag>
      <p className="mt-3 leading-relaxed">You have no agent yet. Main office will find agent near {me.community} and tell you the agent name.</p></Card>)}
    {tab === "Farm Record Card" && <Card className="max-w-xl">
      <h2 className="font-display text-2xl font-black">Farm Record Card</h2>
      <p className="text-[var(--muted)] mt-1">Follow the farm record to know where crop came from.</p>
      <div className="mt-4">
        <Row label="Farmer" value={me.name} /><Row label="Crop" value={me.crop} />
        <Row label="Crop area" value={record.area || "—"} /><Row label="Water level in crop" value={record.water || "—"} />
        <Row label="Farm edge check" value={record.edge || "—"} /><Row label="Last agent visit" value={record.lastVisit || "—"} />
        <Row label="Note" value={record.note || "—"} />
        {pictureRows}
      </div>
      <div className="bg-[var(--soft)] rounded-3xl p-4 mt-5 text-[15px] leading-relaxed">
        Farm picture check can point to possible crop area. Agent confirms on the farm. Main office decides with proof. It does not decide land ownership, legal farm edge, farmer record, or exact harvest amount.
      </div>
    </Card>}
    {tab === "Harvest and Sale" && <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">{myHarvest.map((h: any) => <HarvestCard key={h.id} h={h} />)}
        {!myHarvest.length && <Card>No harvest batch yet.</Card>}</div>
      {mySales.map((s: any) => <Card key={s.id}>
        <div className="flex justify-between gap-3"><h3 className="font-display text-xl font-bold">Sale — {s.crop}</h3><Tag tone={statusTone(s.status)}>{s.status}</Tag></div>
        <div className="mt-3"><Row label="Full amount" value={naira(s.total)} />
          <Row label="You keep 95%" value={naira(s.total * .95)} /><Row label="FAaaS keeps 5%" value={naira(s.total * .05)} />
          <Row label="Buyer" value={s.buyer} /></div></Card>)}
    </div>}
  </div>;
}

/* ================= BULK BUYER ================= */
function BuyerPage({ ctx, tab, setTab }: any) {
  const buyerName = ctx.profiles.buyer.name;
  const [need, setNeed] = useState<any>({ crop: "Rice", kg: "", whenPay: "Pay 3 days after crop reaches buyer store" });
  const [needErr, setNeedErr] = useState("");
  const booked = ctx.harvest.filter((h: any) => h.buyer === buyerName && h.status !== "Ready to book");
  const mySales = ctx.sales.filter((s: any) => s.buyer === buyerName);
  if (tab === "Profile") return null;
  const book = (h: any) => {
    if (h.status !== "Ready to book") { ctx.toast("This harvest batch is not ready to book."); return; }
    ctx.setHarvest((x: any[]) => x.map(y => y.id === h.id ? { ...y, status: "Booked", buyer: buyerName } : y));
    ctx.act(`Buyer has booked it: ${h.farmer} ${h.crop} ${h.kg} kg.`, h.farmer, `Buyer has booked your ${h.crop} harvest batch.`);
  };
  return <div className="space-y-5">
    {tab === "Home" && <>
      <div className="bg-[var(--green)] text-white rounded-[2rem] p-6">
        <p className="font-bold text-[var(--gold2)]">Hello, {buyerName}</p>
        <h2 className="font-display text-2xl sm:text-3xl font-black mt-1 leading-tight">Harvest batches ready for buyer who buys in bulk</h2>
        <p className="text-white/85 mt-2">Follow the farm record to know where crop came from before you book.</p>
        <div className="mt-4"><Btn kind="gold" onClick={() => setTab("Harvest Batches")}>See Harvest Batches</Btn></div>
      </div>
      <Nums items={[
        { value: ctx.harvest.filter((h: any) => h.status === "Ready to book").length, label: "Batches ready to book" },
        { value: booked.length, label: "Batches you booked" },
        { value: ctx.needs.length, label: "Buyer needs you added" },
        { value: mySales.filter((s: any) => s.status !== "Paid").length, label: "Payments waiting" },
      ]} />
      <div className="grid md:grid-cols-2 gap-4">
        {ctx.harvest.filter((h: any) => h.status === "Ready to book").slice(0, 2).map((h: any) =>
          <HarvestCard key={h.id} h={h} actions={<div className="mt-4"><Btn full kind="gold" onClick={() => book(h)}>Book This Harvest</Btn></div>} />)}
      </div>
    </>}
    {tab === "Buyer Need" && <>
      <Card><h2 className="font-display text-2xl font-black">Add buyer need</h2>
        <p className="text-[var(--muted)] mt-1">Tell main office what crop you need and when buyer will pay.</p>
        <div className="grid sm:grid-cols-3 gap-3 mt-4">
          <Field label="Crop"><Sel value={need.crop} onChange={(v: string) => setNeed({ ...need, crop: v })} options={["Rice", "Cassava"]} /></Field>
          <Field label="How much (kg)"><TextIn inputMode="numeric" value={need.kg} onChange={(e: any) => setNeed({ ...need, kg: e.target.value })} placeholder="e.g. 2000" /></Field>
          <Field label="When buyer will pay"><Sel value={need.whenPay} onChange={(v: string) => setNeed({ ...need, whenPay: v })}
            options={["Pay on the day crop is picked up", "Pay 3 days after crop reaches buyer store", "Pay 7 days after crop reaches buyer store"]} /></Field>
        </div>
        {needErr && <p className="text-[var(--red)] font-semibold text-sm mt-3 flex gap-1 items-center"><AlertTriangle size={15} />{needErr}</p>}
        <div className="mt-4"><Btn full onClick={() => {
          if (!(Number(need.kg) > 0)) { setNeedErr("Write how much bigger than zero."); return; }
          if (ctx.needs.some((n: any) => n.crop === need.crop && n.kg === Number(need.kg))) { setNeedErr("This buyer need is already added."); return; }
          setNeedErr("");
          ctx.setNeeds((x: any[]) => [{ id: nid("N"), crop: need.crop, kg: Number(need.kg), whenPay: need.whenPay }, ...x]);
          ctx.act(`Buyer need added: ${need.crop} ${need.kg} kg.`, "Main office", `${buyerName} needs ${need.kg} kg ${need.crop}.`);
          setNeed({ ...need, kg: "" });
        }}><Plus size={18} /> Add Buyer Need</Btn></div>
      </Card>
      <div className="grid md:grid-cols-2 gap-4">{ctx.needs.map((n: any) => {
        const fits = ctx.harvest.filter((h: any) => h.crop === n.crop && h.status === "Ready to book");
        return <Card key={n.id}>
          <div className="flex justify-between gap-3"><h3 className="font-display text-xl font-bold">{n.crop} — {n.kg.toLocaleString()} kg</h3>
            <Tag tone="soft">Buyer need</Tag></div>
          <div className="mt-3"><Row label="When buyer will pay" value={n.whenPay} />
            <Row label="Buyer that fits your crop" value={fits.length ? `${fits.length} harvest batch ready` : "No batch ready yet"} /></div>
          {fits.length > 0 && <div className="mt-4"><Btn small kind="soft" onClick={() => setTab("Harvest Batches")}>See Harvest Batches</Btn></div>}
        </Card>;
      })}</div>
    </>}
    {tab === "Harvest Batches" && <div className="grid md:grid-cols-2 gap-4">
      {ctx.harvest.map((h: any) => <HarvestCard key={h.id} h={h} actions={
        h.status === "Ready to book" ? <div className="mt-4"><Btn full kind="gold" onClick={() => book(h)}>Book This Harvest</Btn></div>
        : h.status === "Sold" ? <p className="mt-4 text-sm font-bold text-[var(--muted)]">Sold already.</p>
        : <p className="mt-4 text-sm font-bold text-[var(--muted)]">Buyer has booked it.</p>} />)}
    </div>}
    {tab === "Booked Harvest" && <div className="grid md:grid-cols-2 gap-4">
      {booked.map((h: any) => <HarvestCard key={h.id} h={h} actions={
        <p className="mt-4 text-sm font-semibold text-[var(--muted)]">{h.status === "Booked" ? "Main office will confirm sale next. Then you pay." : "Sale made. See Payment page."}</p>} />)}
      {!booked.length && <Card>You have not booked harvest yet.</Card>}
    </div>}
    {tab === "Payment" && <div className="grid md:grid-cols-2 gap-4">
      {mySales.map((s: any) => <Card key={s.id}>
        <div className="flex justify-between gap-3"><h3 className="font-display text-xl font-bold [overflow-wrap:anywhere]">{s.farmer} — {s.crop}</h3>
          <Tag tone={statusTone(s.status)}>{s.status}</Tag></div>
        <div className="mt-3"><Row label="You will pay" value={naira(s.total)} />
          <Row label="Farmer keeps 95%" value={naira(s.total * .95)} /><Row label="FAaaS keeps 5%" value={naira(s.total * .05)} />
          <Row label="When buyer will pay" value={ctx.needs[0]?.whenPay || "As agreed with main office"} /></div>
        {s.status !== "Paid" && <div className="mt-4"><Btn full kind="gold" onClick={() => {
          ctx.setSales((x: any[]) => x.map(y => y.id === s.id ? { ...y, status: "Paid" } : y));
          ctx.act(`Buyer paid ${naira(s.total)} for ${s.farmer} ${s.crop} (simulated payment).`, s.farmer, `Buyer paid. You get ${naira(s.total * .95)} — your 95%.`);
        }}>Confirm Payment (Demo)</Btn></div>}
      </Card>)}
      {!mySales.length && <Card>No payment waiting.</Card>}
    </div>}
  </div>;
}

/* ================= PROFILE ================= */
function Profile({ ctx, role, setDirty }: any) {
  const saved = ctx.profiles[role];
  const [f, setF] = useState<any>({ ...saved });
  const [err, setErr] = useState<any>({});
  const [confirmCancel, setConfirmCancel] = useState(false);
  const refs: any = { name: useRef<any>(null), phone: useRef<any>(null), email: useRef<any>(null), place: useRef<any>(null), extra: useRef<any>(null) };
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);
  useEffect(() => { setDirty(dirty); }, [dirty]);
  useEffect(() => () => setDirty(false), []);
  const set = (k: string, v: string) => { setF({ ...f, [k]: v }); setErr({ ...err, [k]: "" }); };

  const checks = [
    { label: "Write your name", ok: !!f.name.trim(), field: "name" },
    { label: "Write correct phone number", ok: phoneOk(f.phone), field: "phone" },
    { label: "Write email (if you have email)", ok: !!f.email && emailOk(f.email), field: "email" },
    { label: role === "farmer" ? "Write farm size" : role === "buyer" ? "Write how much buyer can buy" : `Write ${saved.extraLabel.toLowerCase()}`, ok: role === "farmer" || role === "buyer" ? Number(f.extra) > 0 : !!String(f.extra).trim(), field: "extra" },
    { label: "Write your place", ok: !!f.place.trim(), field: "place" },
  ];
  const save = () => {
    const e: any = {};
    if (!f.name.trim()) e.name = "Write your name.";
    if (!phoneOk(f.phone)) e.phone = "Write a correct phone number, like 0803 456 1234.";
    if (f.email && !emailOk(f.email)) e.email = "Write correct email, like name@example.com.";
    if (!f.place.trim()) e.place = "Write your place.";
    if ((role === "farmer" || role === "buyer") && !(Number(f.extra) > 0))
      e.extra = role === "farmer" ? "Farm size must be bigger than zero." : "How much buyer can buy must be bigger than zero.";
    setErr(e);
    if (Object.keys(e).length) { ctx.toast("Check the red writing. Profile not saved."); return; }
    ctx.setProfiles({ ...ctx.profiles, [role]: f });
    if (role === "farmer") ctx.setFarmers((x: any[]) => x.map((y, i) => i === 0 ? { ...y, name: f.name, phone: f.phone, hectares: Number(f.extra) } : y));
    if (role === "agent") ctx.setAgents((x: any[]) => x.map(y => y.agentId === "AGT-101" ? { ...y, name: f.name, phone: f.phone, community: f.place, language: f.extra } : y));
    ctx.act("Profile saved. Your page now shows new details.", "Main office", `${f.name} saved profile changes.`);
  };
  const cancel = () => { if (dirty) setConfirmCancel(true); else ctx.toast("No changes to cancel."); };
  const tellOffice = () => {
    const title = `Correct protected details for ${saved.name}`;
    if (!ctx.work.some((w: any) => w.title === title && w.status === "Waiting"))
      ctx.setWork((w: any[]) => [{ id: nid("W"), title, who: "Main office", urgency: "Urgent", status: "Waiting", detail: saved.locked }, ...w]);
    ctx.act("Main office told to correct it. Urgent work created.", "Main office", `${saved.name} says: please correct my protected details. ${saved.locked}`);
  };
  return <div className="grid lg:grid-cols-5 gap-5 items-start">
    <Card className="lg:col-span-3">
      <div className="flex items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-[var(--green)] text-white font-black text-xl grid place-items-center shrink-0">
          {f.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("") || "?"}</span>
        <div className="min-w-0"><h2 className="font-display text-2xl font-black [overflow-wrap:anywhere]">{f.name || "Your name"}</h2>
          <p className="text-[var(--muted)]">{ROLE_META[role].title}</p></div>
        {dirty && <Tag tone="gold">Changes not saved</Tag>}
      </div>
      <div className="space-y-4 mt-6 pb-2">
        <Field label="Name" error={err.name}><input ref={refs.name} value={f.name} onChange={e => set("name", e.target.value)} className={inputCls} /></Field>
        <Field label="Phone number" error={err.phone}><input ref={refs.phone} inputMode="tel" value={f.phone} onChange={e => set("phone", e.target.value)} className={inputCls} /></Field>
        <Field label="Email (if you have email)" error={err.email}><input ref={refs.email} inputMode="email" value={f.email} onChange={e => set("email", e.target.value)} className={inputCls} placeholder="name@example.com" /></Field>
        <Field label={role === "office" ? "Office place" : role === "buyer" ? "Buyer place" : "Your place"} error={err.place}>
          <input ref={refs.place} value={f.place} onChange={e => set("place", e.target.value)} className={inputCls} /></Field>
        <Field label={saved.extraLabel} error={err.extra}>
          <input ref={refs.extra} inputMode={role === "farmer" || role === "buyer" ? "decimal" : "text"} value={f.extra} onChange={e => set("extra", e.target.value)} className={inputCls} /></Field>
        <div className="bg-[#eef0ea] rounded-3xl p-4 flex gap-3">
          <Lock size={20} className="text-[var(--muted)] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="font-bold text-sm">Checked by main office — you cannot change this here</div>
            <div className="text-sm text-[var(--muted)] mt-0.5 [overflow-wrap:anywhere]">{saved.locked}</div>
            <button onClick={tellOffice} className="mt-2 min-h-[48px] px-4 rounded-full bg-white border-2 border-[var(--green)] text-[var(--green)] font-bold text-sm">Tell Main Office to Correct It</button>
          </div>
        </div>
      </div>
      <div className="sticky bottom-0 bg-[var(--paper)] pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] flex flex-col sm:flex-row gap-3 border-t border-[var(--line)]">
        <Btn kind="line" full onClick={cancel}>Cancel Changes</Btn>
        <Btn full onClick={save}>Save Changes</Btn>
      </div>
      {confirmCancel && <Sheet title="Cancel changes?" onClose={() => setConfirmCancel(false)} footer={<>
        <Btn kind="line" full onClick={() => setConfirmCancel(false)}>Keep Editing</Btn>
        <Btn kind="danger" full onClick={() => { setF({ ...saved }); setErr({}); setConfirmCancel(false); ctx.toast("Changes cancelled. Saved profile did not change."); }}>Cancel Changes</Btn></>}>
        <p>You changed your profile but you have not saved. Cancel changes and go back to saved details?</p>
      </Sheet>}
    </Card>
    <Card className="lg:col-span-2">
      <h3 className="font-display text-xl font-bold">Finish your profile</h3>
      <p className="text-sm text-[var(--muted)] mt-1">{checks.filter(c => c.ok).length} of {checks.length} done</p>
      <div className="h-3 bg-[var(--soft)] rounded-full mt-3 overflow-hidden">
        <div className="h-full bg-[var(--green)] rounded-full transition-all" style={{ width: (checks.filter(c => c.ok).length / checks.length * 100) + "%" }} /></div>
      <div className="mt-4 space-y-2">
        {checks.map(c => <div key={c.label} className="flex items-center gap-3 bg-[var(--soft)]/60 rounded-2xl px-4 py-3">
          <span className={"w-7 h-7 rounded-full grid place-items-center shrink-0 " + (c.ok ? "bg-[var(--green)] text-white" : "bg-white border-2 border-[var(--line)] text-transparent")}><Check size={15} /></span>
          <span className={"font-semibold text-sm grow " + (c.ok ? "text-[var(--muted)] line-through" : "")}>{c.label}</span>
          {!c.ok && <button onClick={() => { refs[c.field]?.current?.focus(); refs[c.field]?.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }}
            className="min-h-[44px] px-4 rounded-full bg-[var(--gold)] font-bold text-sm shrink-0">Fix</button>}
        </div>)}
      </div>
    </Card>
  </div>;
}
