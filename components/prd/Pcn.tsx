"use client";

import { useState } from "react";
import { Card, Tag, type Tone } from "../ui";

/** 情境：DVT 第 3 週，觸控 IC 原廠通知交期由 8 週拉長到 16 週 */
const OPTIONS: {
  id: string;
  t: string;
  d: string;
  mp: number; // MP 延後週數
  cost: string;
  recert: string;
  risk: string;
  tone: Tone;
  pick?: boolean;
}[] = [
  {
    id: "wait",
    t: "A. 等原料",
    d: "不改設計，等 16 週交期",
    mp: 8,
    cost: "$0",
    recert: "不需",
    risk: "MP 延後 8 週，首批 3 家醫院標案交期違約",
    tone: "red",
  },
  {
    id: "spot",
    t: "B. 現貨市場搶料",
    d: "向代理商／現貨商買 PVT 與首批 MP 用量",
    mp: 0,
    cost: "+$4.2／台（僅首批 1,000 台）",
    recert: "不需",
    risk: "料源與批號難追溯，醫療客戶稽核風險高；只能當短期止血",
    tone: "amber",
  },
  {
    id: "second",
    t: "C. 啟動 Second Source（建議）",
    d: "DVT 內並行驗證已預留 footprint 的第二來源觸控 IC",
    mp: 0,
    cost: "+$0.6／台（第二來源單價較高）",
    recert: "只補測觸控與 EMC 輻射，不需重做 60601-1",
    risk: "需 2 週韌體調校；手套／食鹽水 DoD 必須重跑",
    tone: "green",
    pick: true,
  },
  {
    id: "redesign",
    t: "D. 改板換方案",
    d: "改用不同觸控架構重新 Layout",
    mp: 10,
    cost: "NRE +$38K",
    recert: "EMC 全項重測",
    risk: "回到 EVT，等於丟掉 DVT 成果",
    tone: "red",
  },
];

const STEPS = [
  ["W0", "接到原廠交期通知（8 → 16 週）", "採購 → PM 24 小時內開風險會議；登錄風險清單"],
  ["W0–1", "影響評估", "盤點在途與安全庫存可撐到 PVT；估算 MP 缺口 1,000 台"],
  ["W1", "決策：A／B／C／D", "PM 帶 EE、FW、採購、品保比較時程、成本、認證影響，主管簽核"],
  ["W1–3", "Second Source 驗證（與 DVT 並行）", "EE 換料上板 20 台；FW 調觸控參數；重跑手套＋0.5 ml 食鹽水 100 次 ≥ 99%"],
  ["W3–4", "認證差異評估", "安規實驗室確認：只換同封裝觸控 IC 屬非重大變更，補 EMC 輻射＋ESD 即可"],
  ["W4", "ECN 發行", "雙料號寫入 BOM（AVL 主／副來源），Locked BOM 更新並通知客戶"],
  ["W5+", "PVT 混料試產", "主／副來源各 150 台，比對 FPY 與觸控良率，差異 ≤ 0.5% 才放行 MP"],
];

const RISKS: [string, string, string, Tone][] = [
  ["觸控 IC", "已預留同封裝第二來源，DVT 並行驗證", "已有備案", "green"],
  ["面板", "長供貨型號，簽 5 年供貨＋LTB；第二來源需改機構，列 EOL 預案", "單一來源", "amber"],
  ["CPU", "Intel 嵌入式長供貨 SKU，路線圖至 2032", "長供貨", "green"],
  ["醫療電源", "綁定 60601-1 證書，換料需重新認證，提前備 6 個月安全庫存", "單一來源", "amber"],
  ["LAN 隔離變壓器", "3 家 pin-to-pin 相容，AVL 已列 2 家", "已有備案", "green"],
  ["抗菌塗料", "2 家塗料廠，需各自出 ISO 22196 報告", "已有備案", "green"],
];

export default function Pcn() {
  const [opt, setOpt] = useState("second");
  const o = OPTIONS.find((x) => x.id === opt)!;

  return (
    <div className="grid grid-cols-[1fr_520px] items-start gap-5">
      <div className="flex flex-col gap-3">
        <Card className="border-amber-400/30 bg-amber-500/[0.05] px-4 py-3">
          <div className="flex items-center gap-2">
            <Tag tone="amber">情境演練</Tag>
            <span className="text-[15px] font-medium text-white">DVT 第 3 週：觸控 IC 交期由 8 週拉長到 16 週</span>
          </div>
          <div className="mt-1 text-[13px] text-slate-400">
            目標：不影響 2027 Q2 MP 量產時程、COGS 不破 $747.5 紅線、不讓醫院端重新認證。點選應變方案看影響。
          </div>
        </Card>

        <div className="grid grid-cols-4 gap-2">
          {OPTIONS.map((x) => (
            <button
              key={x.id}
              onClick={() => setOpt(x.id)}
              className={`rounded-lg border px-3 py-2 text-left transition ${
                opt === x.id ? "border-cyan-400/50 bg-cyan-500/10" : "border-white/10 hover:bg-white/5"
              }`}
            >
              <div className="text-[13px] font-medium text-white">{x.t}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{x.d}</div>
            </button>
          ))}
        </div>

        <Card className="grid grid-cols-4 gap-4 px-4 py-3">
          <div>
            <div className="text-[11px] text-slate-500">MP 時程</div>
            <div className={`font-mono text-xl ${o.mp ? "text-red-300" : "text-emerald-300"}`}>
              {o.mp ? `延後 ${o.mp} 週` : "不變"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">成本影響</div>
            <div className="text-[14px] text-slate-100">{o.cost}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">重新認證</div>
            <div className="text-[14px] text-slate-100">{o.recert}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">風險</div>
            <div className="text-[13px] leading-snug text-slate-300">{o.risk}</div>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-medium text-white">
            PM 應變流程（方案 C：Second Source）
          </div>
          {STEPS.map(([w, t, n]) => (
            <div key={w} className="grid grid-cols-[64px_220px_1fr] gap-3 border-b border-white/5 px-4 py-1.5 text-[13px] last:border-0">
              <span className="font-mono text-cyan-300">{w}</span>
              <span className="text-slate-100">{t}</span>
              <span className="text-slate-400">{n}</span>
            </div>
          ))}
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        <Card className="overflow-hidden">
          <div className="border-b border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-medium text-white">
            關鍵料件第二來源盤點（EVT 就要做）
          </div>
          {RISKS.map(([k, v, s, tone]) => (
            <div key={k} className="grid grid-cols-[96px_1fr_72px] items-start gap-3 border-b border-white/5 px-4 py-1.5 text-[13px] last:border-0">
              <span className="text-slate-300">{k}</span>
              <span className="leading-snug text-slate-400">{v}</span>
              <Tag tone={tone}>{s}</Tag>
            </div>
          ))}
        </Card>
        <Card className="px-4 py-3 text-[13px] leading-relaxed text-slate-300">
          <div className="mb-1 text-sm font-medium text-white">PCN／ECN 與長供貨承諾怎麼共存</div>
          <ul className="list-disc space-y-0.5 pl-4">
            <li>對客戶承諾 Form-Fit-Function 不變：換第二來源不改外觀、接口、驅動與 BIOS 行為。</li>
            <li>任何料件變更提前 ≥ 6 個月發 PCN，附差異測試報告，讓醫院 MIS 判斷是否需要重驗。</li>
            <li>第二來源寫進 AVL，但 Locked BOM 出貨前先告知；同一張訂單不混料，方便追溯。</li>
            <li>設計階段就預留 pin-to-pin 相容的 footprint，是不讓缺料變成延期的最便宜保險。</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
