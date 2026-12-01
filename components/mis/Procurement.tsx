"use client";

import { useState } from "react";

const MILESTONES = [
  { y: "2027 Q2", t: "量產（MP）", d: "供貨保證起算" },
  { y: "2031 Q2", t: "EOL 預告", d: "停產前 ≥ 12 個月書面通知" },
  { y: "2031 Q4", t: "最後訂購（LTB）", d: "6 個月最後下單窗口" },
  { y: "2032 Q2", t: "供貨保證到期", d: "5 年同料號供貨" },
  { y: "2035 Q2", t: "維修支援結束", d: "停產後再保修 3 年" },
];

const LOCKED = [
  ["CPU", "Intel Core i5-1335UE（嵌入式長供貨料號）"],
  ["面板", "21.5\" 工業級長供貨型號，同一供應商"],
  ["觸控 IC", "PCAP 控制器＋韌體版本鎖定"],
  ["醫療電源", "60 W 2×MOPP，綁定 60601-1 證書"],
  ["BIOS／映像", "版本凍結，僅安全性修補，需 MIS 同意才推送"],
];

const OPTS = [
  { id: "rfid", n: "RFID 讀卡模組", p: 89 },
  { id: "bar", n: "2D 條碼掃描模組（給藥掃描）", p: 129 },
  { id: "wifi", n: "Wi-Fi 6＋BT 5.3", p: 35 },
  { id: "ram", n: "記憶體 16 GB", p: 45 },
  { id: "ups", n: "DC-UPS 模組（5 分鐘）", p: 79 },
  { id: "cart", n: "推車快拆套件", p: 59 },
  { id: "war", n: "保固延長 3 → 5 年", p: 99 },
  { id: "cam", n: "前置掃描相機（換班／手圈）", p: 39 },
  { id: "bat", n: "熱插拔雙電池（推車用，99 Wh ×2）", p: 189 },
];

/** 醫院端看到的是 Medical SI 的報價：通路價 $1,150＋SI 加價約 25%（含整合服務） */
const BASE = 1450;
const SI_UP = 1.25;

export default function Procurement() {
  const [qty, setQty] = useState(50);
  const [sel, setSel] = useState<Record<string, boolean>>({ bar: true, war: true });
  const tier = qty >= 50;
  const optSum = OPTS.reduce((s, o) => s + (sel[o.id] ? Math.round(o.p * SI_UP) : 0), 0);
  const optAfter = tier ? optSum * 0.85 : optSum;
  const unit = BASE + optAfter;
  const total = unit * qty;

  // 5 年 TCO（假設值，用於提案討論）
  const AIO_UNIT = 820;
  const RECERT = 8000; // 每次改款的 HIS 相容／資安／安規文件重驗成本（假設）
  const AIO_RECERT = 3; // 5 年內商用機種改款次數（12–18 個月一次）
  const VISITS = 4; // 每台每年需現場處理當機次數（假設）
  const VISIT_COST = 25; // 每次現場處理工時成本 USD（假設）
  const aio = AIO_UNIT * qty + RECERT * AIO_RECERT + VISITS * 5 * qty * VISIT_COST + 2 * 3000;
  const mt = total + 0 + VISITS * 5 * qty * VISIT_COST * 0.25;
  const fmt = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

  return (
    <div className="flex h-full gap-5 bg-[#0b1117] p-6 text-slate-200">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <div>
          <h1 className="text-[30px] font-semibold text-white">五年長供貨保證（Longevity Support）</h1>
          <p className="text-[17px] text-slate-400">
            符合 IPC 產業慣例：同一料號連續供貨 5 年，醫院驗證一次即可用到汰換週期，不必每 12–18 個月因改款重新認證。
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-6">
          <div className="relative">
            <div className="absolute left-0 right-0 top-[11px] h-1 rounded bg-white/10" />
            <div className="absolute left-0 top-[11px] h-1 rounded bg-cyan-400" style={{ width: "62%" }} />
            <div className="relative grid grid-cols-5">
              {MILESTONES.map((m, i) => (
                <div key={m.y} className="flex flex-col items-start pr-4">
                  <span className={`h-6 w-6 rounded-full border-4 ${i <= 3 ? "border-cyan-400 bg-[#0b1117]" : "border-slate-500 bg-[#0b1117]"}`} />
                  <span className="mt-3 font-mono text-[18px] text-white">{m.y}</span>
                  <span className="text-[18px] font-medium text-cyan-200">{m.t}</span>
                  <span className="text-[14px] text-slate-400">{m.d}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-5 rounded-xl bg-black/30 px-4 py-3 text-[15px] text-slate-300">
            任何料件變更須提前 <b className="text-white">≥ 6 個月</b>發出 PCN（變更通知），且須維持外形／接口／功能（Form-Fit-Function）相容、不影響
            IEC 60601-1 證書效力。
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-2 gap-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-3 text-[18px] font-medium text-white">鎖定料件清單（Locked BOM）</div>
            {LOCKED.map(([k, v]) => (
              <div key={k} className="flex gap-4 border-t border-white/5 py-2.5 text-[16px]">
                <span className="w-[100px] shrink-0 text-slate-400">{k}</span>
                <span className="text-slate-100">{v}</span>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-3 text-[18px] font-medium text-white">五年內要重做幾次驗證？</div>
            <div className="grid grid-cols-[1fr_130px_130px] gap-y-2 text-[16px]">
              <span className="text-slate-500" />
              <span className="text-center text-slate-400">商用一體機</span>
              <span className="text-center text-cyan-300">MedTouch-215</span>
              {[
                ["機種改款週期", "12–18 個月", "5 年不變"],
                ["HIS 相容重驗", "3 次", "0 次"],
                ["映像／驅動重製", "3 次", "0 次"],
                ["安規文件重送", "3 次", "0 次"],
                ["當機處理", "派人到現場", "OOB 遠端重置"],
              ].map(([a, b, c]) => (
                <div key={a} className="contents">
                  <span className="border-t border-white/5 py-2 text-slate-300">{a}</span>
                  <span className="border-t border-white/5 py-2 text-center text-slate-400">{b}</span>
                  <span className="border-t border-white/5 py-2 text-center font-medium text-white">{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-[600px] shrink-0 flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="text-[22px] font-semibold text-white">報價試算</div>
        <div className="mt-4 flex items-center gap-4">
          <span className="text-[17px] text-slate-400">採購數量</span>
          <button onClick={() => setQty(Math.max(1, qty - 10))} className="h-[56px] w-[56px] rounded-xl border border-white/15 text-[26px] hover:bg-white/10">
            −
          </button>
          <span className="w-[80px] text-center font-mono text-[32px] text-white">{qty}</span>
          <button onClick={() => setQty(qty + 10)} className="h-[56px] w-[56px] rounded-xl border border-white/15 text-[26px] hover:bg-white/10">
            ＋
          </button>
          <span className={`text-[14px] ${tier ? "text-emerald-300" : "text-slate-500"}`}>{tier ? "≥ 50 台：選配 85 折" : "滿 50 台選配 85 折"}</span>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-black/30 px-4 py-3 text-[17px]">
          <span>
            標準基礎款（i5／8 GB／128 GB／IP65／OOB）
            <span className="block text-[13px] text-slate-500">建議終端價，經 Medical SI 報價（含 HIS 整合與安裝）</span>
          </span>
          <span className="font-mono">$1,450</span>
        </div>
        <div className="mt-2 space-y-1">
          {OPTS.map((o) => (
            <label key={o.id} className="flex h-[44px] cursor-pointer items-center gap-3 rounded-lg px-3 text-[17px] hover:bg-white/5">
              <input
                type="checkbox"
                checked={!!sel[o.id]}
                onChange={(e) => setSel({ ...sel, [o.id]: e.target.checked })}
                className="h-5 w-5 accent-cyan-400"
              />
              <span className="flex-1">{o.n}</span>
              <span className="font-mono text-slate-400">+${Math.round(o.p * SI_UP)}</span>
            </label>
          ))}
        </div>
        <div className="mt-auto space-y-2 border-t border-white/10 pt-4 text-[17px]">
          <Row k="單台價格" v={fmt(unit)} />
          <Row k={`總價（${qty} 台）`} v={fmt(total)} big />
          <div className="mt-3 rounded-xl border border-cyan-400/30 bg-cyan-500/[0.06] p-3">
            <div className="text-[15px] text-cyan-200">5 年總持有成本 TCO 比較（{qty} 台）</div>
            <div className="mt-1 flex justify-between font-mono text-[18px]">
              <span className="text-slate-400">商用一體機 {fmt(aio)}</span>
              <span className="text-white">MedTouch {fmt(mt)}</span>
            </div>
            <div className="mt-1 text-[12px] leading-snug text-slate-500">
              假設值：商用機 $820／台、改款重驗 $8,000／次 × 3、隔離變壓器等安規加購 2 × $3,000、每台每年 4 次現場當機處理 × $25；OOB 可遠端解決 75%。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, big }: { k: string; v: string; big?: boolean }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-slate-400">{k}</span>
      <span className={`font-mono ${big ? "text-[34px] text-white" : "text-[20px] text-slate-100"}`}>{v}</span>
    </div>
  );
}
