export type Theme = ReturnType<typeof theme>;
export function theme(night: boolean) {
  return night
    ? {
        bg: "bg-[#05070a]",
        card: "bg-[#0b0e12] border-[#1a2028]",
        cardHover: "hover:border-[#2a323c]",
        text: "text-[#9aa3ad]",
        strong: "text-amber-100/80",
        sub: "text-[#5d6873]",
        num: "text-amber-200/70",
        warn: "text-red-400/80",
        sel: "border-amber-300/50 bg-amber-200/[0.04]",
        btn: "bg-[#161b22] text-amber-100/80 border-[#2a323c]",
        primary: "bg-amber-700/60 text-amber-50",
        divider: "border-[#1a2028]",
        chip: "bg-[#161b22] text-[#8a949e]",
        overlay: "bg-[#0b0e12] border-[#2a323c]",
      }
    : {
        bg: "bg-[#eef2f6]",
        card: "bg-white border-slate-200",
        cardHover: "hover:border-slate-300",
        text: "text-slate-700",
        strong: "text-slate-900",
        sub: "text-slate-500",
        num: "text-emerald-700",
        warn: "text-red-600",
        sel: "border-sky-500 ring-2 ring-sky-500/30 bg-sky-50/40",
        btn: "bg-white text-slate-800 border-slate-300",
        primary: "bg-sky-700 text-white",
        divider: "border-slate-200",
        chip: "bg-slate-100 text-slate-600",
        overlay: "bg-white border-slate-300",
      };
}

