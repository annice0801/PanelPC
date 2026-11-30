"use client";

import { useState } from "react";
import { Card, SlideHeader, Tag } from "../ui";

type Ev = { y: number; label: string; src: "官方" | "推估" };
type C = {
  brand: string;
  color: string;
  events: Ev[];
  signal: string[]; // 公開訊號（有出處）
  feedback: { good: string[]; bad: string[] }; // 業界常見反饋（經驗歸納，待驗證）
  lesson: string; // 對本案的啟示
};

const MIN = 2012;
const MAX = 2028;

const COMPS: C[] = [
  {
    brand: "Advantech 研華",
    color: "#38bdf8",
    events: [
      { y: 2012.8, label: "AMiS-50 醫療推車電腦在日本開賣（2012-11）", src: "官方" },
      { y: 2014.3, label: "AMiS 推車獲台灣精品獎（2014）", src: "官方" },
      { y: 2019.6, label: "AMiS-50E 新一代推車（2019-08）", src: "官方" },
      { y: 2026.85, label: "POC-W213 21.5\" 官網已標示停產（2026-11 查詢時；停產日期未公開）", src: "官方" },
    ],
    signal: ["2012 年即以推車電腦切入日本醫療 IT", "產品持續迭代（AMiS-50 → 50E）", "21.5\" POC-W213 已標示停產，正值換代空窗"],
    feedback: { good: ["品牌信任、全球服務據點", "認證文件齊全，標案好過"], bad: ["價格高（官網 21.5\" 推車整合機 $3,152）", "客製與交期彈性較低"] },
    lesson: "大廠換代空窗期是切入時機；用「同等認證、一半價格」打採購。",
  },
  {
    brand: "Teguar",
    color: "#a78bfa",
    events: [
      { y: 2017.5, label: "22\" 行動醫療電腦（7 代 Core）", src: "推估" },
      { y: 2020.3, label: "TM-5010 系列取代 TM-3010", src: "推估" },
      { y: 2024.4, label: "TM-7110-22F 上架（≤ 2024-05）", src: "推估" },
    ],
    signal: ["官方說明 TM-5010 取代 TM-3010（持續換代）", "全系列採報價制，未公開價格"],
    feedback: { good: ["美系醫院熟悉、醫療專業形象", "機構與 I/O 客製彈性"], bad: ["價格中高", "亞洲在地支援與交期較弱"] },
    lesson: "海外（歐美）競爭重點在服務與認證；亞洲是我們的在地優勢區。",
  },
  {
    brand: "iEi 威強電",
    color: "#34d399",
    events: [
      { y: 2016.8, label: "POCm-W22C-ULT3（6 代 Core）", src: "推估" },
      { y: 2019.3, label: "POCi-W22C-ULT5（8 代 Whiskey Lake）", src: "推估" },
      { y: 2024.95, label: "POCi／POCm-W22C-RPL 13 代系列發表（2024-12-13）", src: "官方" },
    ],
    signal: ["約 2–3 年跟隨 Intel 平台換代一次", "2024-12 新系列主打 AI 與醫療數位轉型"],
    feedback: { good: ["產品線完整、平台更新快", "台系價格較大廠彈性"], bad: ["料號多、換代快，長供貨需逐一確認", "醫院端品牌認知低於研華"] },
    lesson: "對手換代快 = 醫院重驗多；我們的「5 年同料號」正好打這點。",
  },
  {
    brand: "Winmate 勝品",
    color: "#fbbf24",
    events: [{ y: 2021.3, label: "W22IT7T-PTA3-ME（11 代 i5-1135G7）", src: "推估" }],
    signal: ["11 代 i5、IP65 true-flat、Windows IoT", "型錄 2026-02 仍有改版，產品仍在銷售"],
    feedback: { good: ["強固型電腦背景，價格彈性", "IP65 平面前框"], bad: ["醫療臨床軟體生態較少", "以硬體規格為主要訴求"] },
    lesson: "純硬體規格容易被比價；臨床防呆軟體是我們拉開距離的關鍵。",
  },
  {
    brand: "Wincomm 振樺",
    color: "#f472b6",
    events: [{ y: 2026.5, label: "WMP-22S Medical AI Panel PC（規格書 2026-07 v1.6）", src: "推估" }],
    signal: ["2026 年推出「Medical AI」Panel PC 規格書"],
    feedback: { good: ["價格彈性、主打 AI 應用"], bad: ["醫院端品牌認知度較低", "AI 功能的臨床價值待驗證"] },
    lesson: "「AI」會成為 2026–2027 標案關鍵字；我們需準備邊緣 AI 擴充路線說帖。",
  },
  {
    brand: "商用一體機",
    color: "#94a3b8",
    events: [
      { y: 2025.0, label: "每 12–18 個月改款", src: "推估" },
      { y: 2026.3, label: "下一代改款", src: "推估" },
    ],
    signal: ["非醫療認證、有風扇", "改款快，同型號難以長期採購"],
    feedback: { good: ["便宜、採購流程簡單"], bad: ["感控與醫工安規常退件", "改款後需重新驗證 HIS 與映像"] },
    lesson: "對採購講 5 年 TCO：比較的不是單價，而是重驗次數與停機時間。",
  },
];

const OURS: Ev = { y: 2027.3, label: "MedTouch-215 量產（2027 Q2）", src: "官方" };
const x = (y: number) => `${((y - MIN) / (MAX - MIN)) * 100}%`;

export default function Timeline() {
  const [i, setI] = useState(0);
  const c = COMPS[i];
  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="4"
        title="競品推出時間與市場反饋"
        sub="「官方」= 原廠新聞稿或產品頁有明確日期；「推估」= 依 CPU 世代、上架紀錄推算。反饋欄為業界經驗歸納，需以業務訪談與輸贏案分析驗證。"
      />
      {/* 時間軸 */}
      <Card className="px-5 pb-3 pt-4">
        <div className="relative ml-[150px] h-[20px] text-[10.5px] text-slate-500">
          {Array.from({ length: (MAX - MIN) / 2 + 1 }, (_, k) => MIN + k * 2).map((y) => (
            <span key={y} className="absolute -translate-x-1/2" style={{ left: x(y) }}>
              {y}
            </span>
          ))}
        </div>
        {COMPS.map((comp, k) => (
          <button key={comp.brand} onClick={() => setI(k)} className={`flex w-full items-center rounded-md py-1 text-left ${i === k ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"}`}>
            <span className={`w-[150px] shrink-0 text-[12.5px] ${i === k ? "text-white" : "text-slate-400"}`}>{comp.brand}</span>
            <span className="relative h-[18px] flex-1">
              <span className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
              {comp.events.map((e) => (
                <span
                  key={e.label}
                  title={`${e.label}（${e.src}）`}
                  className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${e.src === "推估" ? "border-2 bg-transparent" : ""}`}
                  style={{ left: x(e.y), background: e.src === "官方" ? comp.color : undefined, borderColor: comp.color }}
                />
              ))}
            </span>
          </button>
        ))}
        <div className="flex items-center py-1">
          <span className="w-[150px] shrink-0 text-[12.5px] font-semibold text-violet-200">MedTouch-215</span>
          <span className="relative h-[18px] flex-1">
            <span className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
            <span className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-violet-400" style={{ left: x(OURS.y) }} />
            <span className="absolute top-0 whitespace-nowrap text-[11px] text-violet-200" style={{ left: `calc(${x(OURS.y)} + 12px)` }}>
              2027 Q2 量產
            </span>
          </span>
        </div>
        <div className="mt-1 flex gap-4 pl-[150px] text-[11px] text-slate-500">
          <span>● 官方日期</span>
          <span>○ 推估</span>
          <span className="text-slate-400">點選品牌看細節 →</span>
        </div>
      </Card>

      {/* 細節 */}
      <div className="mt-3 grid min-h-0 flex-1 grid-cols-[1fr_1fr_1fr] gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
            <span className="text-[15px] font-semibold text-white">{c.brand} · 推出時間</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug">
            {c.events.map((e) => (
              <li key={e.label} className="flex gap-2">
                <span className="w-[42px] shrink-0 font-mono text-slate-400">{Math.floor(e.y)}</span>
                <span className="flex-1 text-slate-200">{e.label}</span>
                <Tag tone={e.src === "官方" ? "green" : "amber"}>{e.src}</Tag>
              </li>
            ))}
          </ul>
          <div className="mt-3 text-[12px] text-slate-500">公開訊號</div>
          <ul className="mt-1 space-y-1 text-[12px] leading-snug text-slate-300">
            {c.signal.map((s) => (
              <li key={s}>• {s}</li>
            ))}
          </ul>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-semibold text-white">市場反饋</span>
            <Tag tone="amber">經驗歸納・待驗證</Tag>
          </div>
          <div className="mt-2 text-[12px] text-emerald-300">客戶常稱讚</div>
          <ul className="mt-1 space-y-1 text-[12.5px] text-slate-200">
            {c.feedback.good.map((s) => (
              <li key={s}>＋ {s}</li>
            ))}
          </ul>
          <div className="mt-3 text-[12px] text-red-300">客戶常抱怨</div>
          <ul className="mt-1 space-y-1 text-[12.5px] text-slate-200">
            {c.feedback.bad.map((s) => (
              <li key={s}>－ {s}</li>
            ))}
          </ul>
        </Card>
        <Card className="flex flex-col border-violet-500/30 bg-violet-500/[0.05] p-4">
          <div className="text-[15px] font-semibold text-violet-200">對本案的啟示</div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-slate-100">{c.lesson}</p>
          <div className="mt-auto rounded-lg bg-black/30 p-3 text-[12px] leading-relaxed text-slate-400">
            <b className="text-slate-200">整體觀察：</b>
            醫療 IPC 約 2–3 年隨 Intel 平台換代一次；2024–2026 各家集中推出 13 代與「AI」機種。我們 2027 Q2 進場時，需以「5 年同料號＋OOB＋臨床防呆」對抗「新平台＋AI」話術。
          </div>
          <div className="mt-2 text-[11px] leading-snug text-slate-500">驗證方法：業務每季整理 5 件輸贏案、訪談資訊室與護理部，更新本頁反饋。</div>
        </Card>
      </div>
    </div>
  );
}
