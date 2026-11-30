"use client";

import { useEffect, useState } from "react";
import Positioning from "./Positioning";
import Tradeoff from "./Tradeoff";
import Hardware from "./Hardware";
import HmiSpec from "./HmiSpec";
import EdgeCases from "./EdgeCases";
import Npi from "./Npi";
import SalesKit from "./SalesKit";
import NursingSpec from "./NursingSpec";

const SECTIONS = [
  { no: "0", label: "產品定位", C: Positioning },
  { no: "1", label: "不做什麼與毛利取捨", C: Tradeoff },
  { no: "2", label: "硬體與機構規格", C: Hardware },
  { no: "3", label: "HMI 狀態機", C: HmiSpec },
  { no: "4", label: "異常邊界防呆", C: EdgeCases },
  { no: "5", label: "NPI 驗收 DoD", C: Npi },
  { no: "6", label: "銷售賦能包", C: SalesKit },
  { no: "7", label: "護理紀錄規範", C: NursingSpec },
];

export default function Prd({ goClinical }: { goClinical: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const read = () => {
      const m = window.location.hash.match(/^#prd(\d)$/);
      if (m && Number(m[1]) < SECTIONS.length) setI(Number(m[1]));
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const { C } = SECTIONS[i];
  return (
    <div className="flex h-full flex-col bg-[#0b1117] text-slate-200">
      <div className="flex h-[64px] shrink-0 items-center gap-1 border-b border-white/10 px-5">
        <span className="mr-4 font-mono text-[14px] tracking-[0.2em] text-cyan-400">PRD v1.0</span>
        {SECTIONS.map((s, k) => (
          <button
            key={s.no}
            onClick={() => setI(k)}
            className={`h-[48px] rounded-xl px-3.5 text-[16px] transition ${
              k === i ? "bg-cyan-500/15 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            }`}
          >
            <span className={`mr-2 font-mono text-[14px] ${k === i ? "text-cyan-300" : "text-slate-600"}`}>{s.no}</span>
            {s.label}
          </button>
        ))}
        <span className="ml-auto text-[13px] text-slate-500">讀者：EE / ME / FW / 業務 · 2026-11-30</span>
      </div>
      <div className="min-h-0 flex-1 px-6 py-5">
        {/* 文件內容以 1.2 倍放大，維持 21.5" 螢幕上的可讀性 */}
        <div style={{ zoom: 1.2 }} className="h-[calc(100%/1.2)]">
          <C goClinical={goClinical} />
        </div>
      </div>
    </div>
  );
}
