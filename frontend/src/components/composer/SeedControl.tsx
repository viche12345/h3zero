import { ChevronDown, Dices } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { MAX_SEED, randomSeed } from "../../lib/sampling";
import type { SeedChoice } from "../../types";

export function SeedControl({ value, max = MAX_SEED, onChange }: {
  value: SeedChoice; max?: number; onChange: (value: SeedChoice) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value === "random" ? "" : String(value));
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const limit = Math.min(max, MAX_SEED);
  const parsed = /^\d+$/.test(text) ? Number(text) : null;
  const invalid = text !== "" && (parsed === null || !Number.isSafeInteger(parsed) || parsed > limit);

  useEffect(() => { if (!open) setText(value === "random" ? "" : String(value)); }, [open, value]);
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => input.current?.select());
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  const edit = (next: string) => {
    setText(next);
    if (next === "") return onChange("random");
    const seed = /^\d+$/.test(next) ? Number(next) : NaN;
    if (Number.isSafeInteger(seed) && seed <= limit) onChange(seed);
  };
  const roll = () => edit(String(randomSeed() % (limit + 1)));
  const close = () => { setOpen(false); trigger.current?.focus(); };

  return <div ref={root} className="relative">
    <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((current) => !current)} title={value === "random" ? "Random seed" : `Seed ${value}`} className={`inline-flex h-8 max-w-44 items-center rounded-full border px-3 text-[11px] font-semibold text-reelo-text transition-colors ${open ? "border-reelo-accent/35 bg-white/[0.085]" : "border-white/9 bg-white/[0.045] hover:bg-white/[0.075]"}`}><span className="truncate">{value === "random" ? "Random seed" : `Seed ${value}`}</span><ChevronDown size={12} className={`ml-2 shrink-0 text-reelo-dim transition-transform ${open ? "rotate-180 text-reelo-accent" : ""}`} /></button>
    <AnimatePresence>{open && <motion.div role="dialog" aria-label="Seed" initial={{ opacity: 0, y: 5, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: .98 }} transition={{ duration: .14 }} className="absolute bottom-[calc(100%+8px)] left-0 z-60 w-60 rounded-[10px] border border-white/10 bg-[#161616]/98 p-2 shadow-[0_12px_34px_rgba(0,0,0,.68)] backdrop-blur-xl">
      <div className="flex items-center gap-1.5">
        <input ref={input} value={text} inputMode="numeric" placeholder="Random" aria-label="Seed" aria-invalid={invalid} onChange={(event) => edit(event.target.value.trim())} onKeyDown={(event) => { if (event.key === "Enter") close(); }} className={`h-8 min-w-0 flex-1 rounded-md border bg-black/30 px-2.5 text-[11px] font-semibold text-reelo-text outline-none placeholder:text-reelo-dim ${invalid ? "border-red-400/60" : "border-white/10 focus:border-reelo-accent/45"}`} />
        <button type="button" onClick={roll} title="Pick a new seed" aria-label="Pick a new seed" className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-white/10 text-reelo-dim hover:bg-white/[0.06] hover:text-reelo-text"><Dices size={14} /></button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className={`text-[10px] ${invalid ? "text-red-300" : "text-reelo-dim"}`}>{invalid ? `Use a whole number from 0 to ${limit}.` : "Batches add 1 per video."}</p>
        <button type="button" onClick={() => edit("")} disabled={value === "random"} className="shrink-0 rounded-md px-2 py-1 text-[10px] font-bold text-reelo-accent hover:bg-reelo-accent/[0.09] disabled:text-reelo-dim disabled:hover:bg-transparent">Random</button>
      </div>
    </motion.div>}</AnimatePresence>
  </div>;
}
