"use client";

import { useState } from "react";
import { Card, Tag, type Tone } from "../ui";

type Part = "touch" | "panel";

const GATES: {
  id: string;
  zh: string;
  when: string;
  goal: string;
  exit: string;
  ss: Record<Part, { act: string; tone: Tone; tag: string }>;
}[] = [
  {
    id: "EVT",
    zh: "工程驗證",
    when: "2026 Q3",
    goal: "設計成立、規格可達成",
    exit: "重大設計問題 0 未結；BOM 估價 ≤ $747",
    ss: {
      touch: { act: "主板預留 pin-to-pin 相容 footprint；主、副兩家觸控 IC 各上板 10 台，跑手套＋食鹽水基準測試", tone: "cyan", tag: "雙料並行" },
      panel: { act: "選定主供面板（長供貨型號）；副來源只做機構相容評估（外框、FPC 位置、亮度曲線差異）", tone: "amber", tag: "評估" },
    },
  },
  {
    id: "DVT",
    zh: "設計驗證",
    when: "2026 Q4",
    goal: "安規／可靠度通過、設計凍結",
    exit: "60601-1／EMC 預測試通過；設計凍結",
    ss: {
      touch: { act: "副來源觸控 IC 完成韌體調校，DoD 全項重跑（0.3 mm 手套、0.5 ml 食鹽水 100 次 ≥ 99%）；EMC 以主、副料各送一組", tone: "cyan", tag: "驗證完成" },
      panel: { act: "副來源面板做光學（亮度 5–300 nits、可視角）與 IP65 前框密合驗證；差異寫入 ECN 草案，不送正式認證", tone: "amber", tag: "部分驗證" },
    },
  },
  {
    id: "PVT",
    zh: "量產驗證",
    when: "2027 Q1",
    goal: "產線穩定、良率與成本達標",
    exit: "FPY ≥ 97%；正式證書到手；Locked BOM 簽核",
    ss: {
      touch: { act: "主、副料各 150 台混線試產，觸控良率差異 ≤ 0.5%；副料寫入 AVL 與 Locked BOM（標註「備援料」）", tone: "green", tag: "AVL 核准" },
      panel: { act: "簽 5 年長供貨＋LTB 協議；副來源維持「已評估、未核准」，並備 6 個月安全庫存", tone: "amber", tag: "安全庫存" },
    },
  },
  {
    id: "MP",
    zh: "量產",
    when: "2027 Q2 起",
    goal: "穩定出貨、守住 5 年同料號承諾",
    exit: "月 RMA < 1%；每季供應風險檢討",
    ss: {
      touch: { act: "交期 > 12 週或 PCN 通知 → 直接切換副料（已核准，不需重新認證），PCN 提前 6 個月通知客戶", tone: "green", tag: "可直接切換" },
      panel: { act: "收到 EOL／交期惡化 → 啟動副來源 ECN：補 IP65、EMC 輻射與光學測試約 8 週，期間用安全庫存撐出貨", tone: "amber", tag: "8 週切換" },
    },
  },
];

const TRIGGERS: [string, string][] = [
  ["交期 > 12 週", "採購 24 小時內通報 PM，召開供應風險會議"],
  ["原廠 PCN（製程／料號變更）", "評估是否影響 Form-Fit-Function，決定重測範圍"],
  ["EOL／停產預告", "計算 LTB 數量（剩餘供貨年限 × 預估用量 × 1.1）"],
  ["單價漲幅 > 5%", "重算 COGS；若破 $747.5 紅線，啟動副料或規格調整"],
];

export default function Gates() {
  const [part, setPart] = useState<Part>("touch");
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="text-[13px] text-slate-400">備援料件：</span>
        {(
          [
            ["touch", "觸控 IC（可預留 pin-to-pin，備援成本低）"],
            ["panel", "面板（牽動機構與光學，備援成本高）"],
          ] as const
        ).map(([id, l]) => (
          <button
            key={id}
            onClick={() => setPart(id)}
            className={`rounded-lg border px-3 py-1.5 text-[13px] transition ${
              part === id ? "border-cyan-400/50 bg-cyan-500/15 text-white" : "border-white/10 text-slate-400 hover:text-slate-200"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-3">
        {GATES.map((g, i) => (
          <div key={g.id} className="relative">
            <Card className="h-full p-3">
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xl font-semibold text-white">{g.id}</span>
                  <span className="text-[12px] text-slate-400">{g.zh}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">{g.when}</span>
              </div>
              <div className="mt-1 text-[12px] text-slate-400">目標：{g.goal}</div>
              <div className="mt-2 rounded-md bg-black/30 px-2 py-1.5 text-[12px] text-slate-300">
                <span className="font-mono text-[10px] tracking-wider text-cyan-400">GATE </span>
                {g.exit}
              </div>
              <div className="mt-2 border-t border-white/10 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Second Source</span>
                  <Tag tone={g.ss[part].tone}>{g.ss[part].tag}</Tag>
                </div>
                <div className="mt-1 text-[12.5px] leading-snug text-slate-200">{g.ss[part].act}</div>
              </div>
            </Card>
            {i < GATES.length - 1 && (
              <span className="absolute -right-[11px] top-5 z-10 text-[14px] text-cyan-400">▶</span>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_1fr] gap-3">
        <Card className="overflow-hidden">
          <div className="border-b border-white/10 bg-white/[0.03] px-4 py-1.5 text-[13px] font-medium text-white">缺料觸發條件 → 第一動作</div>
          {TRIGGERS.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[170px_1fr] gap-3 border-b border-white/5 px-4 py-1.5 text-[12.5px] last:border-0">
              <span className="text-amber-200">{k}</span>
              <span className="text-slate-300">{v}</span>
            </div>
          ))}
        </Card>
        <Card className="px-4 py-2.5 text-[12.5px] leading-relaxed text-slate-300">
          <div className="mb-1 text-[13px] font-medium text-white">為什麼觸控 IC 與面板的備援策略不同</div>
          <ul className="list-disc space-y-0.5 pl-4">
            <li>觸控 IC：EVT 就預留相容 footprint，多花約 $0.6／台，換來 MP 期可「直接切換、免重新認證」。</li>
            <li>面板：換來源會牽動外框、FPC、光學與 IP65 密合，雙料並行的 NRE 太高；改用長供貨協議＋LTB＋6 個月安全庫存。</li>
            <li>兩者都寫進 Locked BOM 與 PCN 流程，對醫院維持 Form-Fit-Function 不變，守住 5 年同料號承諾。</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
