"use client";

import { useState } from "react";
import { Card, SlideHeader, Tag } from "../ui";

type Comp = {
  name: string;
  model: string;
  price: [number, number];
  listed?: boolean; // 公開標價
  med: boolean; // 60601-1
  ip65: boolean;
  fanless: boolean;
  oob: string;
  life: string;
  note: string;
  us?: boolean;
};

const COMPS: Comp[] = [
  { name: "Advantech", model: "AMiS-50E 推車整合電腦 21.5\"", price: [3152, 3152], listed: true, med: true, ip65: true, fanless: true, oob: "部分（vPro／自家管理軟體）", life: "長（IPC 慣例）", note: "官網標價（含推車整合，非純壁掛機，僅作上緣參考）" },
  { name: "Teguar", model: "TM-5010-22／TM-7110-22F", price: [1900, 2800], med: true, ip65: true, fanless: true, oob: "依 CPU 料號", life: "長", note: "美系醫療專業品牌，報價制" },
  { name: "iEi", model: "POCm-W22C-RPL（13 代）", price: [1600, 2400], med: true, ip65: true, fanless: true, oob: "選配", life: "長", note: "台系，產品線完整，報價制" },
  { name: "Winmate／Wincomm", model: "W22IT7T-ME／WMP-22S", price: [1500, 2200], med: true, ip65: true, fanless: true, oob: "少", life: "中長", note: "台系，價格較彈性，報價制" },
  { name: "MedTouch-215（本案）", model: "i5-1335UE・EC OOB", price: [1150, 1150], listed: true, med: true, ip65: true, fanless: true, oob: "標配（EC 管理晶片）", life: "5 年保證＋3 年維修", note: "臨床防呆軟體＋OOB 為差異化", us: true },
  { name: "商用一體機", model: "HP／Dell 22–24\" 商用 AIO", price: [700, 1100], med: false, ip65: false, fanless: false, oob: "企業版 vPro 機種才有", life: "短（12–18 個月改款）", note: "便宜但不合 60601-1、有風扇、改款快" },
];

const OPTS = [
  { n: "2D 條碼模組", p: 129, c: 58, rate: 60 },
  { n: "保固延長 5 年", p: 99, c: 38, rate: 50 },
  { n: "RFID 讀卡", p: 89, c: 38, rate: 40 },
  { n: "推車套件", p: 59, c: 24, rate: 30 },
  { n: "前置掃描相機", p: 39, c: 11, rate: 25 },
  { n: "DC-UPS", p: 79, c: 41, rate: 20 },
  { n: "熱插拔雙電池", p: 189, c: 92, rate: 15 },
];

const MSRP = 1150;
const COGS = 747;

export default function Pricing() {
  const [channel, setChannel] = useState(0); // 通路（SI）毛利 %
  const [attach, setAttach] = useState(100); // 選配搭售率縮放 %
  const optRev = OPTS.reduce((s, o) => s + (o.p * o.rate * attach) / 10000, 0);
  const optCost = OPTS.reduce((s, o) => s + (o.c * o.rate * attach) / 10000, 0);
  const net = (MSRP + optRev) * (1 - channel / 100);
  const cost = COGS + optCost;
  const gm = ((net - cost) / net) * 100;
  const ok = gm >= 35;
  const maxP = 3300;

  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="3"
        title="競品定價與毛利率（GM%）"
        sub="醫療 IPC 多為報價制；除標示「公開標價」外，皆為業界經驗推估的成交區間，需業務取得實際報價驗證。"
      />
      <div className="flex gap-5">
        <Card className="min-w-0 flex-1 overflow-hidden">
          <div className="grid grid-cols-[150px_1fr_200px_44px_44px_44px_1fr] gap-2 border-b border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-slate-500">
            <span>品牌</span>
            <span>機種</span>
            <span>價格（USD）</span>
            <span>60601</span>
            <span>IP65</span>
            <span>無風扇</span>
            <span>OOB／長供貨</span>
          </div>
          {COMPS.map((c) => (
            <div
              key={c.name}
              className={`grid grid-cols-[150px_1fr_200px_44px_44px_44px_1fr] items-center gap-2 border-b border-white/5 px-3 py-2 text-[12px] leading-snug last:border-0 ${
                c.us ? "bg-violet-500/10" : ""
              }`}
            >
              <span className={`font-medium ${c.us ? "text-violet-200" : "text-white"}`}>{c.name}</span>
              <span className="text-slate-300">
                {c.model}
                <span className="block text-[11px] text-slate-500">{c.note}</span>
              </span>
              <span>
                <div className="relative h-2.5 rounded-full bg-white/5">
                  <div
                    className={`absolute h-2.5 rounded-full ${c.us ? "bg-violet-400" : c.med ? "bg-cyan-500/70" : "bg-slate-500"}`}
                    style={{ left: `${(c.price[0] / maxP) * 100}%`, width: `${Math.max(2, ((c.price[1] - c.price[0]) / maxP) * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-[11.5px] text-slate-200">
                  {c.price[0] === c.price[1] ? `$${c.price[0].toLocaleString()}` : `$${c.price[0].toLocaleString()}–${c.price[1].toLocaleString()}`}
                </span>{" "}
                {c.listed ? <Tag tone="green">公開</Tag> : <Tag tone="amber">推估</Tag>}
              </span>
              <Mark v={c.med} />
              <Mark v={c.ip65} />
              <Mark v={c.fanless} />
              <span className="text-[11.5px] text-slate-400">
                {c.oob}
                <span className="block text-slate-500">{c.life}</span>
              </span>
            </div>
          ))}
          <div className="px-3 py-2 text-[11.5px] leading-relaxed text-slate-400">
            <b className="text-slate-200">定價邏輯：</b>
            醫療 IPC 推估成交帶 $1,500–3,200；商用機 $700–1,100。$1,150 落在兩者之間，讓採購用「商用機加價約 30%」的心理帳說服自己，
            同時避開與大廠正面價格戰。價格錨點：對採購比商用機（多 $200–400 換到合規與長供貨），對醫院高層比醫療大廠（省 40–60%）。
          </div>
        </Card>

        <Card className="flex w-[400px] shrink-0 flex-col p-4">
          <div className="text-[14px] font-medium text-white">通路 × 選配 → 混合毛利率</div>
          <div className="mt-1 text-[11.5px] text-slate-500">基礎款 MSRP $1,150（不折扣）、COGS $747</div>
          <label className="mt-3 block">
            <div className="flex justify-between text-[12.5px] text-slate-400">
              <span>通路（SI）硬體毛利</span>
              <span className="font-mono text-slate-200">{channel}%</span>
            </div>
            <input type="range" min={0} max={20} value={channel} onChange={(e) => setChannel(Number(e.target.value))} className="w-full accent-violet-400" />
          </label>
          <label className="mt-2 block">
            <div className="flex justify-between text-[12.5px] text-slate-400">
              <span>選配搭售率（相對預估）</span>
              <span className="font-mono text-slate-200">{attach}%</span>
            </div>
            <input type="range" min={0} max={150} step={10} value={attach} onChange={(e) => setAttach(Number(e.target.value))} className="w-full accent-violet-400" />
          </label>
          <div className="mt-2 space-y-0.5 text-[11.5px] text-slate-500">
            {OPTS.map((o) => (
              <div key={o.n} className="flex justify-between">
                <span>
                  {o.n} 搭售 {Math.round((o.rate * attach) / 100)}%
                </span>
                <span className="font-mono">毛利 {Math.round(((o.p - o.c) / o.p) * 100)}%</span>
              </div>
            ))}
          </div>
          <div className="mt-auto rounded-lg bg-black/30 p-3">
            <div className="grid grid-cols-3 text-center">
              <S k="每台淨營收" v={`$${Math.round(net)}`} />
              <S k="每台成本" v={`$${Math.round(cost)}`} />
              <S k="每台毛利" v={`$${Math.round(net - cost)}`} />
            </div>
            <div className="relative mt-3 h-3 rounded-full bg-white/5">
              <div className={`h-3 rounded-full ${ok ? "bg-emerald-500" : "bg-red-500"}`} style={{ width: `${Math.max(0, Math.min(100, (gm / 50) * 100))}%` }} />
              <div className="absolute -top-1 h-5 w-0.5 bg-red-400" style={{ left: "70%" }} />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className={`font-mono text-2xl font-semibold ${ok ? "text-emerald-300" : "text-red-300"}`}>{gm.toFixed(1)}%</span>
              <span className={`text-[12px] ${ok ? "text-emerald-300" : "text-red-300"}`}>{ok ? "✓ 守住 35% 紅線" : "✕ 跌破 35% 紅線"}</span>
            </div>
          </div>
          <div className="mt-2 text-[11.5px] leading-relaxed text-amber-200/90">
            關鍵發現：直銷＋預估搭售率約 38.7%；SI 若要 15% 硬體利潤，毛利掉到約 28%。結論是 SI 硬體零加價、改收整合服務費。
          </div>
        </Card>
      </div>
    </div>
  );
}

function Mark({ v }: { v: boolean }) {
  return <span className={v ? "text-emerald-400" : "text-red-400"}>{v ? "✓" : "✕"}</span>;
}
function S({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div className="text-[11px] text-slate-500">{k}</div>
      <div className="font-mono text-[15px] text-white">{v}</div>
    </div>
  );
}
