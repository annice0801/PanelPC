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
  { name: "MedTouch-215（本案）", model: "i5-1335UE・EC OOB", price: [1380, 1450], med: true, ip65: true, fanless: true, oob: "標配（EC 管理晶片）", life: "5 年保證＋3 年維修", note: "醫院終端價＝通路價 $1,150＋SI 加價 20–25%；臨床防呆＋OOB 為差異化", us: true },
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

const CHANNEL = 1150; // 對 Medical SI 的出廠／經銷底價（Channel Price）
const COGS = 747;

export default function Pricing() {
  const [markup, setMarkup] = useState(25); // SI 向醫院報價的加價 %
  const [attach, setAttach] = useState(100); // 選配搭售率縮放 %
  const optRev = OPTS.reduce((s, o) => s + (o.p * o.rate * attach) / 10000, 0);
  const optCost = OPTS.reduce((s, o) => s + (o.c * o.rate * attach) / 10000, 0);
  const net = CHANNEL + optRev; // 本案營收以通路價計，SI 加價不影響本案毛利
  const endBase = CHANNEL * (1 + markup / 100);
  const endUnit = net * (1 + markup / 100);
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
            $1,150 是對醫療系統整合商（Medical SI）的出廠／經銷底價（Channel Price），不是醫院買價。B2B 工業電腦進醫院幾乎都經 SI：SI 負責 HIS 整合、安裝與駐點維運，
            需要 20–25% 加價空間，醫院終端價約 $1,380–1,450。這個價位落在醫療 IPC 推估成交帶 $1,500–3,200 之下、商用機 $700–1,100 之上：
            對採購是「比商用機多 $350–750 換到合規、長供貨與 SI 服務」，對醫院高層是「比醫療大廠省 30–50%」。
          </div>
        </Card>

        <Card className="flex w-[400px] shrink-0 flex-col p-4">
          <div className="text-[14px] font-medium text-white">通路價 × SI 加價 × 選配 → 毛利與終端價</div>
          <div className="mt-1 text-[11.5px] text-slate-500">本案以通路價 $1,150 出貨給 SI（不折扣）、COGS $747</div>
          <label className="mt-3 block">
            <div className="flex justify-between text-[12.5px] text-slate-400">
              <span>SI 向醫院報價加價</span>
              <span className={`font-mono ${markup >= 20 && markup <= 25 ? "text-slate-200" : "text-amber-300"}`}>{markup}%</span>
            </div>
            <input type="range" min={0} max={40} value={markup} onChange={(e) => setMarkup(Number(e.target.value))} className="w-full accent-violet-400" />
            <div className="mt-1 flex justify-between text-[12px]">
              <span className="text-slate-500">醫院終端價：基礎款</span>
              <span className={`font-mono ${endBase > 1500 ? "text-amber-300" : "text-slate-200"}`}>${Math.round(endBase).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[12px]">
              <span className="text-slate-500">醫院終端價：含預估選配</span>
              <span className="font-mono text-slate-200">${Math.round(endUnit).toLocaleString()}</span>
            </div>
            {endBase > 1500 && <div className="text-[11.5px] text-amber-300">基礎款終端價超過 $1,500，進入醫療大廠價格帶，失去價差優勢</div>}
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
              <S k="本案每台營收" v={`$${Math.round(net)}`} />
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
            關鍵發現：以通路價出貨，SI 的 20–25% 加在通路價之上，本案毛利不受影響（含預估選配約 38.7%）。真正要管的是 SI 加價上限：超過約 30% 終端價就破 $1,500，和醫療大廠撞價。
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
