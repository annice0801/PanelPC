"use client";

import { useState } from "react";
import { Card, Seg, SlideHeader, Tag } from "../ui";

const ROWS = [
  { item: "處理器", drop: "標配 Core i7", pick: "Core i5-1335UE（15 W 低功耗嵌入式）", why: "i7 需加大鰭片與熱導管，散熱機構成本 +18%，並跳入 IoT LTSC 高階授權級距；HIS 屬網頁／2D 負載，i7 無實質體驗提升", delta: "−$127", tone: "green" },
  { item: "週邊讀卡機", drop: "全機內建 NFC＋條碼槍", pick: "側邊標準化模組選配", why: "各院卡機與條碼規格不同；改選配讓標準版 BOM 降 $45，守住 35% 毛利底線，選配本身毛利 ≥ 48%", delta: "−$45", tone: "green" },
  { item: "遠端管理", drop: "完整 Intel vPro／AMT", pick: "EC 管理晶片 OOB（電源、重置、溫度、電壓、看門狗）", why: "vPro 需專用 CPU 料號＋主板 +$60，且多數醫院未建 AMT 伺服器；EC OOB 以 $14 滿足「當機可遠端重啟」核心需求", delta: "−$46", tone: "green" },
  { item: "繪圖", drop: "加獨立顯卡", pick: "Intel Iris Xe 內顯", why: "PACS 判讀不在護理站場景；獨顯 +35 W 熱功耗，無風扇機構承受不了", delta: "−$150", tone: "green" },
  { item: "面板", drop: "4K／1000 nits 高亮", pick: "FHD IPS 300 nits，最低 5 nits", why: "護理站照度 300–500 lux 已足；夜間反而需要能降到極低亮度", delta: "−$120", tone: "green" },
  { item: "擴充", drop: "預留 PCIe ×2", pick: "僅 1× M.2 E-key（Wi-Fi）", why: "週邊一律走 USB 模組；擴充槽增加厚度與 IP65 密封難度", delta: "−$35", tone: "green" },
  { item: "記憶體", drop: "標配 16 GB", pick: "8 GB 標配＋16 GB 選配", why: "HIS kiosk 目標用量 < 5 GB（EVT 驗證）；需要者選配，毛利更高", delta: "−$22", tone: "green" },
  { item: "緊急燈號", drop: "外掛 360° 警示燈塔", pick: "前框上緣 RGB LED 燈條（紅／藍／黃／綠）", why: "燈塔需額外支架與佈線，推車撞擊易損；燈條整合在機身只增加 $6，走廊遠處即可辨識全區最嚴重狀態", delta: "+$6", tone: "amber" },
  { item: "換班身分辨識", drop: "標配相機＋人臉辨識", pick: "前置掃描相機選配（只解碼 QR／條碼，不錄影、無麥克風）；基礎款用工號＋PIN", why: "標配相機每台 +$9 會讓 COGS 超過 $747.5 紅線；人臉辨識涉及生物特徵個資，院方審查成本高。選配相機也能掃病人手圈，與條碼模組互補", delta: "±$0", tone: "slate" },
  { item: "醫療安規強化", drop: "沿用 1.5 kV 隔離、一般烤漆", pick: "COM／LAN 升級 4 kV 隔離＋醫療級抗菌外殼（ISO 22196）", why: "醫院標案常把隔離 I/O 與抗菌外殼列為資格條件，缺了就進不了評選。代價是吃掉剩餘的毛利緩衝：COGS $741 → $747，離紅線只剩 $0.5，因此基礎款不開放折扣", delta: "+$6", tone: "amber" },
  { item: "備援電力", drop: "內建電池 UPS", pick: "DC-UPS 外掛選配", why: "內建電池需 IEC 62133 認證且 2–3 年要換，違背 5 年長供貨承諾", delta: "−$60", tone: "green" },
] as const;

const OUT = [
  { t: "麥克風／錄影功能", r: "病房隱私與院方資安審查成本；相機僅作條碼解碼（選配）" },
  { t: "寬溫 −20°C／防爆", r: "院內空調環境，不需要" },
  { t: "觸控筆／手寫簽名", r: "戴手套情境無法使用，另案評估" },
  { t: "Win 11 Pro 消費版", r: "會強制功能更新，破壞 HIS 相容與長供貨" },
];

const BOM = [
  ["21.5\" FHD IPS 面板", 120],
  ["PCAP 觸控＋控制器＋3 mm 強化玻璃", 88],
  ["主機板（i5-1335UE）", 205],
  ["OOB 管理 EC 晶片＋電路", 14],
  ["DDR5 8 GB", 26],
  ["NVMe 128 GB 工業級", 30],
  ["60 W 醫療電源 2×MOPP", 36],
  ["壓鑄鋁機殼＋IP65 墊圈", 72],
  ["熱導管／鰭片", 20],
  ["線材／喇叭／ALS／清潔鍵", 24],
  ["LED 狀態燈條（RGB）", 6],
  ["4 kV 隔離 I/O（COM＋LAN×2）", 4],
  ["抗菌塗料（銀離子，烤漆差價）", 2],
  ["Win 11 IoT LTSC 授權", 48],
  ["包材／配件", 10],
  ["組裝／燒機／測試", 24],
  ["長供貨備料＋保固準備金", 18],
] as const;

const OPTIONS = [
  { id: "rfid", name: "RFID 讀卡模組 13.56 MHz", price: 89, cost: 38 },
  { id: "barcode", name: "2D 條碼掃描模組", price: 129, cost: 58 },
  { id: "wifi", name: "Wi-Fi 6＋BT 5.3", price: 35, cost: 14 },
  { id: "ram", name: "記憶體升級 16 GB", price: 45, cost: 22 },
  { id: "ups", name: "DC-UPS 模組（5 分鐘）", price: 79, cost: 41 },
  { id: "cart", name: "推車快拆套件", price: 59, cost: 24 },
  { id: "war", name: "保固延長 3 → 5 年", price: 99, cost: 38 },
  { id: "cam", name: "前置掃描相機（換班／手圈）", price: 39, cost: 11 },
  { id: "bat", name: "熱插拔雙電池（推車用，99 Wh ×2）", price: 189, cost: 92 },
];

const BASE_PRICE = 1150;
const BASE_COST = BOM.reduce((s, [, v]) => s + v, 0);
/** 基礎款折扣授權上限（%）：COGS $747 時理論上限僅 0.07%，政策上定為 0 */
const DISC_MAX = 0;

export default function Tradeoff() {
  const [tab, setTab] = useState<"bom" | "calc">("calc");
  const [open, setOpen] = useState<number | null>(null);
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const [disc, setDisc] = useState(0);

  const optP = OPTIONS.reduce((s, o) => s + (sel[o.id] ? o.price : 0), 0);
  const optC = OPTIONS.reduce((s, o) => s + (sel[o.id] ? o.cost : 0), 0);
  const price = (BASE_PRICE + optP) * (1 - disc / 100);
  const cost = BASE_COST + optC;
  const gm = ((price - cost) / price) * 100;
  const ok = gm >= 35;

  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="01"
        title="不做什麼（Non-Goals）與毛利取捨表"
        sub="高階 PM 最值錢的是拒絕需求的能力。每一列：業務／客戶許願 → 最終 PRD 決策 → 為什麼。點擊列展開取捨原因。"
      />
      <div className="flex min-h-0 flex-1 items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Card className="overflow-hidden">
            <div className="grid grid-cols-[84px_1fr_1.3fr_64px] gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] text-slate-500">
              <span>規格項目</span>
              <span>業務／客戶許願</span>
              <span>最終 PRD 決策</span>
              <span className="text-right">BOM Δ</span>
            </div>
            {ROWS.map((r, i) => (
              <button
                key={r.item}
                onClick={() => setOpen(open === i ? null : i)}
                className={`block w-full border-b border-white/5 px-4 py-2 text-left transition last:border-0 hover:bg-white/[0.03] ${
                  open === i ? "bg-cyan-500/[0.06]" : ""
                }`}
              >
                <div className="grid grid-cols-[84px_1fr_1.3fr_64px] items-center gap-3 text-[13px]">
                  <span className="text-slate-400">{r.item}</span>
                  <span className="text-slate-500 line-through decoration-slate-600">{r.drop}</span>
                  <span className="text-white">{r.pick}</span>
                  <span className="text-right">
                    <Tag tone={r.tone}>{r.delta}</Tag>
                  </span>
                </div>
                {open === i && <div className="mt-1.5 pl-[96px] text-xs leading-relaxed text-cyan-100/80">理由：{r.why}</div>}
              </button>
            ))}
          </Card>
          <div>
            <h3 className="mb-2 text-sm font-medium text-slate-300">
              其他刻意不做（Out of Scope）
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {OUT.map((o) => (
                <div key={o.t} className="rounded-lg border border-red-500/20 bg-red-500/[0.04] px-3 py-2">
                  <div className="text-[13px] font-medium text-red-200">✕ {o.t}</div>
                  <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{o.r}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Card className="flex w-[430px] shrink-0 flex-col p-4">
          <div className="flex items-center justify-between">
            <Seg
              value={tab}
              onChange={setTab}
              options={[
                { id: "calc", label: "選配毛利試算" },
                { id: "bom", label: "BOM 拆解" },
              ]}
            />
            <span className="font-mono text-xs text-slate-500">USD</span>
          </div>

          {tab === "bom" ? (
            <div className="mt-4 flex-1">
              {BOM.map(([n, v]) => (
                <div key={n} className="flex items-center gap-3 py-[2px] text-[12px]">
                  <span className="w-[190px] shrink-0 truncate text-slate-400">{n}</span>
                  <div className="h-2 flex-1 rounded-full bg-white/5">
                    <div className="h-2 rounded-full bg-cyan-500/70" style={{ width: `${(v / 205) * 100}%` }} />
                  </div>
                  <span className="w-10 text-right font-mono text-slate-200">{v}</span>
                </div>
              ))}
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-sm">
                <span className="text-slate-400">COGS 合計</span>
                <span className="font-mono text-lg text-white">${BASE_COST}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                <span>35% 紅線上限 = 通路價 $1,150 × 0.65</span>
                <span className="font-mono">$747.5</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                <span>剩餘緩衝</span>
                <span className="font-mono text-emerald-400">${(747.5 - BASE_COST).toFixed(1)}</span>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-1 flex-col">
              <div className="space-y-0.5">
                {OPTIONS.map((o) => (
                  <label
                    key={o.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] hover:bg-white/5"
                  >
                    <input
                      type="checkbox"
                      checked={!!sel[o.id]}
                      onChange={(e) => setSel({ ...sel, [o.id]: e.target.checked })}
                      className="h-4 w-4 accent-cyan-400"
                    />
                    <span className="flex-1 text-slate-200">{o.name}</span>
                    <span className="font-mono text-slate-400">+{o.price}</span>
                    <span className="w-11 text-right font-mono text-[11px] text-emerald-400">
                      {Math.round(((o.price - o.cost) / o.price) * 100)}%
                    </span>
                  </label>
                ))}
              </div>
              <div className="mt-3 px-2">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>業務折扣</span>
                  <span className={`font-mono ${disc > DISC_MAX ? "text-amber-300" : "text-slate-200"}`}>{disc}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5}
                  step={0.2}
                  value={disc}
                  onChange={(e) => setDisc(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-400"
                />
              </div>
              <div className="mt-auto rounded-lg bg-black/30 p-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <Stat k="通路成交價" v={`$${price.toFixed(0)}`} />
                  <Stat k="COGS" v={`$${cost}`} />
                  <Stat k="毛利" v={`$${(price - cost).toFixed(0)}`} />
                </div>
                <div className="relative mt-3 h-3 rounded-full bg-white/5">
                  <div
                    className={`h-3 rounded-full transition-all ${ok ? "bg-emerald-500" : "bg-red-500"}`}
                    style={{ width: `${Math.max(0, Math.min(100, (gm / 50) * 100))}%` }}
                  />
                  <div className="absolute -top-1 h-5 w-0.5 bg-red-400" style={{ left: "70%" }} />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                  <span>0%</span>
                  <span style={{ marginLeft: "52%" }}>35% 紅線</span>
                  <span>50%</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className={`font-mono text-2xl font-semibold ${ok ? "text-emerald-300" : "text-red-300"}`}>
                    {gm.toFixed(1)}%
                  </span>
                  <span className={`text-xs ${ok ? (disc > DISC_MAX ? "text-amber-300" : "text-emerald-300") : "text-red-300"}`}>
                    {!ok ? "✕ 低於紅線，不可報價" : disc > DISC_MAX ? "⚠ 基礎款不開放折扣，需 PM＋財務簽核" : "✓ 業務可直接報價"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div className="text-[11px] text-slate-500">{k}</div>
      <div className="font-mono text-base text-white">{v}</div>
    </div>
  );
}
