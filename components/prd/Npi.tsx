"use client";

import { useState } from "react";
import { Seg, SlideHeader } from "../ui";
import Pcn from "./Pcn";
import Gates from "./Gates";

const STAGES = [
  {
    id: "EVT",
    zh: "工程驗證",
    qty: "樣品 20 台",
    goal: "設計做得出來、規格成立",
    gate: "重大設計問題 0 個未結；BOM 估價在紅線內",
    items: [
      "全 I/O 功能 100% 通過（含 RS-232 對接 3 款舊型醫療設備）",
      "40°C 滿載 4 小時：不降至基頻以下、Tj ≤ 95°C、外殼 ≤ 48°C",
      "觸控：佩戴 2 層標準乳膠手套（總厚 0.3 mm），表面滴 0.5 ml 生理食鹽水，連續點擊 10×10 mm 目標框 100 次，成功率 ≥ 99%、無漂移鬼點",
      "OOB：OS 當機狀態下遠端硬重置 100 次，成功率 100%、恢復 ≤ 40 秒",
      "1,000 次隨機斷電：OS 損毀 0 次",
      "ALS：< 20 lux 持續 5 秒切夜間、≥ 50 lux 持續 5 秒切日間，各 50 次無誤判",
      "緊急通報：推播＋撥號 ≤ 3 秒送出；未接 20 秒轉二線；5 秒取消窗有效",
      "BOM 估價 ≤ $747（含 4 kV 隔離與抗菌外殼；超過即破 35% 紅線）",
    ],
  },
  {
    id: "DVT",
    zh: "設計驗證",
    qty: "樣品 80 台",
    goal: "通過安規與可靠度，設計凍結",
    gate: "預測試全數通過，送件正式認證；設計凍結",
    items: [
      "IEC/UL 60601-1 預測試：接觸電流 ≤ 100 µA、耐壓 4,000 Vac（2×MOPP）",
      "IEC 60601-1-2 EMC：ESD ±8 / ±15 kV、輻射抗擾 3 V/m＋近場無線 28 V/m",
      "前面板 IP65（IEC 60529）：防塵＋噴水 12.5 L/min × 3 分鐘",
      "機構耐受：75% 醫用酒精與次氯酸鈉擦拭布，500 g 壓力來回擦拭面板邊框 5,000 次，塗層無剝落、無滲液",
      "推車情境振動 1 Grms／衝擊 15 G：功能正常、VESA 無鬆脫",
      "藥物禁忌：規則庫測試 100 筆，禁忌攔截 100%、誤攔截 ≤ 2%",
      "舊 HIS 相容：IE 模式、Java 8、32 位元 ActiveX 於 3 家醫院實測",
    ],
  },
  {
    id: "PVT",
    zh: "量產驗證",
    qty: "試產 300 台",
    goal: "產線穩定、良率與成本達標",
    gate: "量產放行（MP Release）",
    items: [
      "直通率 FPY ≥ 97%",
      "100% 出貨前燒機：40°C × 4 小時",
      "外觀 AQL：主要缺陷 0.65／次要 1.5",
      "前框墊圈壓縮量 Cpk ≥ 1.33（確保 IP65 一致性）",
      "正式證書到手：60601-1 CB 報告、60601-1-2 EMC 報告",
      "長供貨：Locked BOM 簽核、關鍵料件長供貨／LTB 協議簽訂",
      "Golden image／BIOS 凍結；實際 COGS ≤ $747",
    ],
  },
];

export default function Npi() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [view, setView] = useState<"dod" | "gates" | "pcn">("dod");

  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="5"
        title="NPI 階段驗收標準（Definition of Done）"
        sub="每一項都是可量測的出關條件，不接受「大致 OK」。點擊項目可勾選，模擬出關審查。"
      />
      <div className="mb-3">
        <Seg
          value={view}
          onChange={setView}
          options={[
            { id: "dod", label: "EVT／DVT／PVT 出關標準" },
            { id: "gates", label: "EVT → DVT → PVT → MP 關卡與 Second Source" },
            { id: "pcn", label: "缺料情境演練（觸控 IC）" },
          ]}
        />
      </div>
      {view === "gates" ? (
        <Gates />
      ) : view === "pcn" ? (
        <Pcn />
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-5">
          {STAGES.map((s, si) => {
            const n = s.items.filter((_, i) => done[`${s.id}-${i}`]).length;
            const all = n === s.items.length;
            return (
              <div
                key={s.id}
                className="flex flex-col rounded-xl border border-white/10 bg-white/[0.03]"
              >
                <div className="border-b border-white/10 px-5 py-4">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-2xl font-semibold text-white">
                        {s.id}
                      </span>
                      <span className="text-sm text-slate-400">{s.zh}</span>
                    </div>
                    <span className="text-xs text-slate-500">{s.qty}</span>
                  </div>
                  <div className="mt-1 text-[13px] text-slate-400">
                    目標：{s.goal}
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-white/5">
                    <div
                      className={`h-1.5 rounded-full transition-all ${all ? "bg-emerald-400" : "bg-cyan-400"}`}
                      style={{ width: `${(n / s.items.length) * 100}%` }}
                    />
                  </div>
                  <div className="mt-1 text-right font-mono text-[11px] text-slate-500">
                    {n} / {s.items.length}
                  </div>
                </div>
                <ul className="flex-1 space-y-1 p-3">
                  {s.items.map((it, i) => {
                    const k = `${s.id}-${i}`;
                    return (
                      <li key={k}>
                        <button
                          onClick={() => setDone({ ...done, [k]: !done[k] })}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-white/5"
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                              done[k]
                                ? "border-emerald-400 bg-emerald-400 text-black"
                                : "border-slate-600"
                            }`}
                          >
                            {done[k] && "✓"}
                          </span>
                          <span
                            className={`text-[13px] leading-snug ${done[k] ? "text-slate-500 line-through" : "text-slate-200"}`}
                          >
                            {it}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div
                  className={`m-3 mt-0 rounded-lg border px-3 py-2.5 text-[13px] ${
                    all
                      ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-200"
                      : "border-white/10 bg-black/30 text-slate-400"
                  }`}
                >
                  <span className="font-mono text-[11px] tracking-wider">
                    {all ? "✓ GATE PASSED" : `GATE ${si + 1}`}
                  </span>
                  <div className="mt-0.5">{s.gate}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
