import type { ReactNode } from "react";

export function SlideHeader({ no, title, sub }: { no: string; title: string; sub?: string }) {
  return (
    <header className="mb-4 flex items-end justify-between gap-8 border-b border-white/10 pb-3">
      <div>
        <div className="font-mono text-[11px] tracking-[0.22em] text-cyan-400">SECTION {no}</div>
        <h1 className="mt-0.5 text-[22px] font-semibold tracking-tight text-white">{title}</h1>
      </div>
      {sub && <p className="max-w-[620px] text-right text-[13px] leading-relaxed text-slate-400">{sub}</p>}
    </header>
  );
}

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-xl border border-white/10 bg-white/[0.03] ${className}`}>{children}</div>;
}

const TONES = {
  slate: "bg-slate-500/15 text-slate-300",
  cyan: "bg-cyan-500/15 text-cyan-300",
  red: "bg-red-500/15 text-red-300",
  amber: "bg-amber-500/15 text-amber-300",
  green: "bg-emerald-500/15 text-emerald-300",
  violet: "bg-violet-500/15 text-violet-300",
} as const;

export type Tone = keyof typeof TONES;

export function Tag({ children, tone = "slate" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export function Seg<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-white/10 bg-black/30 p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-md px-3 py-1.5 text-[13px] transition ${
            value === o.id ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
