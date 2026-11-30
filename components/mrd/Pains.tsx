"use client";

import { useState } from "react";
import { Card, SlideHeader, Tag, type Tone } from "../ui";

const PAINS: {
  who: string;
  tone: Tone;
  title: string;
  scene: string;
  now: string;
  cost: string;
  costNote: string;
  answer: string;
  kpi: string;
}[] = [
  {
    who: "急診護理師",
    tone: "cyan",
    title: "凌晨 3 點，戴著雙層手套點不到螢幕",
    scene: "急診夜班同時處理多床，手套沾了血或食鹽水，商用觸控螢幕點不到，只好脫手套、擦手、再戴新手套。",
    now: "脫手套操作，或請同事代點；有時乾脆延後紀錄",
    cost: "每班約 20 分鐘",
    costNote: "假設每次 30 秒 × 每班 40 次",
    answer: "PCAP 濕手／手套模式、48–88 px 熱區、免鍵盤結構化紀錄",
    kpi: "每班省下的操作時間、手套更換次數",
  },
  {
    who: "ICU 護理師",
    tone: "cyan",
    title: "擦螢幕時誤觸「給藥確認」",
    scene: "每天酒精擦拭 10 次以上，濕布掃過螢幕被判成點擊，誤按給藥確認或呼叫鈴。",
    now: "擦之前登出，或用紙蓋住螢幕；常常忘記",
    cost: "用藥錯誤風險",
    costNote: "一次給藥錯誤事件的調查與處置成本遠高於設備價差",
    answer: "側邊清潔鍵鎖定 30 秒、擦拭手勢自動鎖定、關鍵操作長按",
    kpi: "誤觸事件數 = 0",
  },
  {
    who: "護理部／病安",
    tone: "red",
    title: "同名同姓、蠶豆症病人差點給錯藥",
    scene: "同病區兩位「王○明」；或病人有 G6PD 缺乏症，醫囑卻開了會溶血的藥，交班時沒人注意到。",
    now: "靠護理師記憶與紙本交班單",
    cost: "病安事件",
    costNote: "影響醫院評鑑與病人信任",
    answer: "出生年月日雙重辨識、藥物—疾病禁忌攔截、自動交班摘要",
    kpi: "禁忌攔截率 100%、辨識錯誤攔截 100%",
  },
  {
    who: "資訊室 MIS",
    tone: "violet",
    title: "半夜被叫去病房按電源鍵",
    scene: "護理站電腦當機，夜班 MIS 從機房走到病房重開機，期間護理師看不到用藥資料。",
    now: "派人到現場；或教護理師拔插頭（有資料毀損風險）",
    cost: "每年約 500 小時",
    costNote: "假設全院 200 台 × 每台每年 4 次 × 每次 40 分鐘",
    answer: "EC 管理晶片 OOB：OS 當機仍可遠端硬重置，≤ 40 秒恢復",
    kpi: "MIS 到場次數下降 75%（目標）",
  },
  {
    who: "採購／資訊室",
    tone: "violet",
    title: "商用電腦 18 個月就改款，又要重新驗證",
    scene: "同型號買不到了，新機要重做 HIS 相容測試、映像檔、資安與安規文件。",
    now: "每次改款重驗一輪；或囤貨（佔預算、有過保風險）",
    cost: "5 年 3 次重驗",
    costNote: "假設每次約 $8,000 人力與外部驗證成本",
    answer: "5 年同料號長供貨、PCN ≥ 6 個月、Locked BOM",
    kpi: "5 年內重驗次數 = 0",
  },
  {
    who: "感控科／醫工",
    tone: "amber",
    title: "風扇積塵、縫隙藏污、安規文件不齊",
    scene: "商用機有風扇與通風孔，感控稽核不過；醫工要求 60601-1 報告與漏電流數據。",
    now: "加購隔離變壓器、外殼防水套，或乾脆不准進病房",
    cost: "每案加購數千美元",
    costNote: "隔離變壓器與外殼改裝（依院內規範）",
    answer: "無風扇全密閉、IP65、耐 75% 酒精 5,000 次、IEC/UL 60601-1",
    kpi: "感控與安規一次通過",
  },
];

export default function Pains() {
  const [i, setI] = useState(0);
  const p = PAINS[i];
  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="2"
        title="客戶痛點場景"
        sub="每個場景都寫成：誰、在什麼情境、現在怎麼將就、代價多大、我們怎麼解、用什麼數字證明。代價欄的數字為假設，需實地觀察驗證。"
      />
      <div className="flex min-h-0 flex-1 gap-5">
        <div className="flex w-[330px] shrink-0 flex-col gap-1.5">
          {PAINS.map((x, k) => (
            <button
              key={x.title}
              onClick={() => setI(k)}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                i === k ? "border-violet-400/50 bg-violet-500/10" : "border-white/10 bg-white/[0.02] hover:bg-white/5"
              }`}
            >
              <Tag tone={x.tone}>{x.who}</Tag>
              <div className={`mt-1 text-[13.5px] leading-snug ${i === k ? "text-white" : "text-slate-300"}`}>{x.title}</div>
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Card className="px-5 py-4">
            <Tag tone={p.tone}>{p.who}</Tag>
            <h2 className="mt-1 text-[22px] font-semibold text-white">{p.title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-300">{p.scene}</p>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <div className="text-[12px] text-slate-500">現在怎麼將就（替代方案）</div>
              <div className="mt-1 text-[14px] text-slate-200">{p.now}</div>
            </Card>
            <Card className="border-red-500/30 bg-red-500/[0.05] p-4">
              <div className="text-[12px] text-slate-500">痛點代價</div>
              <div className="mt-1 font-mono text-[22px] text-red-200">{p.cost}</div>
              <div className="text-[11.5px] text-slate-500">{p.costNote}</div>
            </Card>
            <Card className="p-4">
              <div className="text-[12px] text-slate-500">MedTouch-215 的解法</div>
              <div className="mt-1 text-[14px] text-slate-100">{p.answer}</div>
            </Card>
            <Card className="border-emerald-500/30 bg-emerald-500/[0.05] p-4">
              <div className="text-[12px] text-slate-500">試點驗證指標</div>
              <div className="mt-1 text-[14px] text-emerald-200">{p.kpi}</div>
            </Card>
          </div>
          <Card className="px-4 py-3 text-[12px] leading-relaxed text-slate-400">
            <b className="text-slate-200">優先順序（PM 判斷）：</b>
            成交關鍵通常在資訊室與採購（OOB、長供貨、TCO），但能不能留下來看護理部的試用回饋。因此行銷訊息對 Buyer 講「省錢省事」，Demo 現場讓護理師親手戴手套操作。
          </Card>
        </div>
      </div>
    </div>
  );
}
