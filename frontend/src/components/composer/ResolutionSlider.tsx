import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { MAX_SHORT_EDGE, MIN_SHORT_EDGE, SHORT_EDGE_STEP, resolutionId, shortEdge } from "../../lib/resolution";
import type { AspectId, H3Specs, ResolutionId } from "../../types";

export function ResolutionSlider({ value, aspect, specs, onChange }: {
  value: ResolutionId; aspect: AspectId | null; specs: H3Specs | null; onChange: (value: ResolutionId) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const range = specs?.output.geometry.resolution_range ?? { min: MIN_SHORT_EDGE, max: MAX_SHORT_EDGE, step: SHORT_EDGE_STEP };
  const resolutions = specs?.output.geometry.resolutions;
  const profile = resolutions?.[value];
  const baseline = resolutions?.[resolutionId(range.min)];
  const canvas = aspect ? profile?.native_aspects.find((preset) => preset.id === aspect) : undefined;
  const pixelRatio = profile && baseline ? profile.max_pixels / baseline.max_pixels : undefined;

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => slider.current?.focus());
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  return <div ref={root} className="relative">
    <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((current) => !current)} title="Output resolution" className={`inline-flex h-8 items-center rounded-full border px-3 text-[11px] font-semibold text-reelo-text transition-colors ${open ? "border-reelo-accent/35 bg-white/[0.085]" : "border-white/9 bg-white/[0.045] hover:bg-white/[0.075]"}`}>{value}<ChevronDown size={12} className={`ml-2 text-reelo-dim transition-transform ${open ? "rotate-180 text-reelo-accent" : ""}`} /></button>
    <AnimatePresence>{open && <motion.div role="dialog" aria-label="Resolution" initial={{ opacity: 0, y: 5, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: .98 }} transition={{ duration: .14 }} className="absolute bottom-[calc(100%+8px)] left-0 z-60 w-64 rounded-[10px] border border-white/10 bg-[#161616]/98 p-3 shadow-[0_12px_34px_rgba(0,0,0,.68)] backdrop-blur-xl">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[12px] font-bold text-reelo-text">{profile?.label ?? value}</span>
        <span className="text-[10px] text-reelo-dim">{canvas ? `${canvas.width} × ${canvas.height}` : "Matches frame aspect"}</span>
      </div>
      <input ref={slider} type="range" min={range.min} max={range.max} step={range.step} value={shortEdge(value)} aria-label="Resolution" aria-valuetext={value} onChange={(event) => onChange(resolutionId(Number(event.target.value)))} onKeyDown={(event) => { if (event.key === "Enter") { setOpen(false); trigger.current?.focus(); } }} className="mt-3 w-full accent-reelo-accent" />
      <div className="mt-1 flex justify-between text-[9px] font-semibold text-reelo-dim"><span>{range.min}p</span><span>{range.max}p</span></div>
      <p className="mt-2 text-[10px] text-reelo-dim">{pixelRatio && pixelRatio > 1.005 ? `About ${pixelRatio.toFixed(1)}× the pixels of ${range.min}p, so slower and more GPU time.` : "Fastest and cheapest."}</p>
    </motion.div>}</AnimatePresence>
  </div>;
}
