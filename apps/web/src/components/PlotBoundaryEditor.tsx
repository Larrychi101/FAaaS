import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { LocateFixed, Minus, Plus, Undo2, X } from 'lucide-react';

type Point = { lng: number; lat: number };
const TILE = 256;
const FALLBACK = { lng: 7.51, lat: 5.42 };
function project(point: Point, zoom: number) {
  const size = TILE * 2 ** zoom;
  const lat = Math.max(-85.0511, Math.min(85.0511, point.lat)) * Math.PI / 180;
  return { x: (point.lng + 180) / 360 * size, y: (0.5 - Math.log((1 + Math.sin(lat)) / (1 - Math.sin(lat))) / (4 * Math.PI)) * size };
}
function unproject(point: { x: number; y: number }, zoom: number): Point {
  const size = TILE * 2 ** zoom;
  return { lng: point.x / size * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * point.y / size))) * 180 / Math.PI };
}

export default function PlotBoundaryEditor({ points, onChange, onClose }: { points: Point[]; onChange: (points: Point[]) => void; onClose: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean; center: { x: number; y: number } } | null>(null);
  const initial = useMemo(() => points.length ? { lng: points.reduce((sum, point) => sum + point.lng, 0) / points.length, lat: points.reduce((sum, point) => sum + point.lat, 0) / points.length } : FALLBACK, []);
  const [center, setCenter] = useState<Point>(initial);
  const [zoom, setZoom] = useState(points.length ? 15 : 12);
  const [size, setSize] = useState({ width: 800, height: 440 });
  const [locating, setLocating] = useState(false);
  const centerWorld = project(center, zoom);
  const left = centerWorld.x - size.width / 2, top = centerWorld.y - size.height / 2;
  const xStart = Math.floor(left / TILE), xEnd = Math.floor((left + size.width) / TILE);
  const yStart = Math.floor(top / TILE), yEnd = Math.floor((top + size.height) / TILE);
  const tileCount = 2 ** zoom;
  const tiles = [];
  for (let x = xStart; x <= xEnd; x++) for (let y = Math.max(0, yStart); y <= Math.min(tileCount - 1, yEnd); y++) tiles.push({ x, y, wrapped: ((x % tileCount) + tileCount) % tileCount });
  const path = points.map((point, index) => { const xy = project(point, zoom); return `${index ? 'L' : 'M'} ${xy.x - left} ${xy.y - top}`; }).join(' ') + (points.length > 2 ? ' Z' : '');

  useEffect(() => {
    if (!host.current) return;
    const observer = new ResizeObserver(entries => { const box = entries[0]?.contentRect; if (box) setSize({ width: Math.max(320, box.width), height: Math.max(300, box.height) }); });
    observer.observe(host.current); return () => observer.disconnect();
  }, []);

  function pointFromEvent(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return unproject({ x: left + event.clientX - rect.left, y: top + event.clientY - rect.top }, zoom);
  }
  function locate() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(position => { setCenter({ lng: position.coords.longitude, lat: position.coords.latitude }); setZoom(16); setLocating(false); }, () => setLocating(false), { enableHighAccuracy: true, timeout: 10000 });
  }

  return <div className="fixed inset-0 z-[95] grid place-items-center bg-black/60 p-3 sm:p-6"><section role="dialog" aria-modal="true" aria-labelledby="boundary-map-title" className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
    <header className="flex items-start justify-between gap-3 border-b border-[#E4EBE5] p-4 sm:p-5"><div><p className="text-xs font-extrabold tracking-widest text-[#1A7A4A]">PLOT BOUNDARY</p><h2 id="boundary-map-title" className="mt-1 text-lg font-extrabold">Draw or adjust boundary</h2><p className="mt-1 text-xs text-[#65766B]">Tap to add a corner. Drag to pan; zoom controls move between map scales.</p></div><button onClick={onClose} aria-label="Close map editor" className="rounded-full bg-[#EEF2EF] p-2"><X size={18} /></button></header>
    <div ref={host} className="relative min-h-[300px] flex-1 touch-none overflow-hidden bg-[#E7E9E3]" onPointerDown={event => { const world = project(center, zoom); drag.current = { x: event.clientX, y: event.clientY, moved: false, center: world }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={event => { if (!drag.current) return; const dx = event.clientX - drag.current.x, dy = event.clientY - drag.current.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.current.moved = true; if (drag.current.moved) setCenter(unproject({ x: drag.current.center.x - dx, y: drag.current.center.y - dy }, zoom)); }} onPointerUp={event => { if (drag.current && !drag.current.moved) onChange([...points, pointFromEvent(event)]); drag.current = null; }}>
      {tiles.map(tile => <img key={`${tile.x}-${tile.y}-${zoom}`} draggable={false} alt="" src={`https://tile.openstreetmap.org/${zoom}/${tile.wrapped}/${tile.y}.png`} className="pointer-events-none absolute h-64 w-64 select-none" style={{ left: tile.x * TILE - left, top: tile.y * TILE - top }} />)}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">{points.length > 0 && <><path d={path} fill="#B7E26B" fillOpacity=".32" stroke="#0B5B37" strokeWidth="3" /><polyline points={points.map(point => { const xy = project(point, zoom); return `${xy.x-left},${xy.y-top}`; }).join(' ')} fill="none" stroke="#0B5B37" strokeWidth="3" />{points.map((point,index) => { const xy = project(point,zoom); return <circle key={index} cx={xy.x-left} cy={xy.y-top} r="5" fill="#fff" stroke="#0B5B37" strokeWidth="3" />; })}</>}</svg>
      <div onPointerDown={event => event.stopPropagation()} className="absolute right-3 top-3 grid overflow-hidden rounded-xl border border-black/10 bg-white shadow"><button onClick={() => setZoom(value => Math.min(19,value+1))} aria-label="Zoom in" className="p-2.5"><Plus size={17} /></button><button onClick={() => setZoom(value => Math.max(4,value-1))} aria-label="Zoom out" className="border-t p-2.5"><Minus size={17} /></button></div>
      <button onPointerDown={event => event.stopPropagation()} onClick={locate} disabled={locating} className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2.5 text-xs font-extrabold shadow"><LocateFixed size={15} />{locating ? 'Finding location…' : 'Center on device'}</button>
      <div className="absolute bottom-2 right-2 rounded bg-white/95 px-2 py-1 text-[10px] font-semibold text-[#26372D]"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></div>
    </div>
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4EBE5] p-4"><span className="text-xs font-bold text-[#65766B]">{points.length} boundary points · {points.length > 2 ? 'polygon closed' : 'add at least 3 corners'}</span><div className="flex gap-2"><button onClick={() => onChange(points.slice(0,-1))} disabled={!points.length} className="inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-extrabold disabled:opacity-40"><Undo2 size={14} />Undo</button><button onClick={() => onChange([])} disabled={!points.length} className="rounded-full border px-3 py-2 text-xs font-extrabold disabled:opacity-40">Clear</button><button onClick={onClose} className="rounded-full bg-[#1A7A4A] px-4 py-2 text-xs font-extrabold text-white">Use boundary</button></div></footer>
  </section></div>;
}
