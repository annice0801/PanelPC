"use client";

import { useEffect, useState } from "react";
import { Card, SlideHeader, Tag } from "../ui";
import Pricing from "./Pricing";
import Pains from "./Pains";
import Timeline from "./Timeline";

const SECTIONS = [
  { no: "0", label: "機會摘要", C: Summary },
  { no: "1", label: "TAM / SAM / SOM", C: Market },
  { no: "2", label: "客戶痛點場景", C: Pains },
  { no: "3", label: "競品與定價・GM%", C: Pricing },
  { no: "4", label: "競品時間軸・反饋", C: Timeline },
  { no: "5", label: "採購決策鏈與通路", C: Buyers },
  { no: "6", label: "營收與損益兩平", C: Forecast },
  { no: "7", label: "風險・來源", C: Risks },
];

export default function Mrd() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const read = () => {
      const m = window.location.hash.match(/^#mrd(\d)$/);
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
        <span className="mr-4 font-mono text-[14px] tracking-[0.2em] text-violet-300">MRD v1.0</span>
        {SECTIONS.map((s, k) => (
          <button
            key={s.no}
            onClick={() => setI(k)}
            className={`h-[48px] rounded-xl px-3.5 text-[16px] transition ${
              k === i ? "bg-violet-500/20 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            }`}
          >
            <span className={`mr-2 font-mono text-[14px] ${k === i ? "text-violet-300" : "text-slate-600"}`}>{s.no}</span>
            {s.label}
          </button>
        ))}
        <span className="ml-auto text-[13px] text-slate-500">讀者：PM／業務／財務／高層 · 2026-11-30</span>
      </div>
      <div className="min-h-0 flex-1 px-6 py-5">
        <div style={{ zoom: 1.2 }} className="h-[calc(100%/1.2)]">
          <C />
        </div>
      </div>
    </div>
  );
}

/* ─────────── 0 機會摘要 ─────────── */

function Summary() {
  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="0"
        title="市場機會摘要：醫療級的品質、接近商用機的價格"
        sub="一句話：在「商用一體機（便宜但不合規）」與「醫療 IPC 大廠（合規但 $2,000–3,200）」之間，空出一個終端約 $1,450 的位置（對 SI 通路價 $1,150）。"
      />
      <div className="grid grid-cols-4 gap-3">
        {[
          ["TAM 2025", "US$3.3 億", "全球醫療級 Panel PC（報告區間 2.98–3.56 億）"],
          ["SAM", "US$3,700 萬", "21–24 吋・護理站／床旁・台日東南亞＋歐洲"],
          ["SOM 第 3 年", "US$300 萬", "SAM 的 8%（以醫院終端價計），約 1,730 台／年"],
          ["本案毛利率", "35–38.7%", "以通路價 $1,150 計；SI 加價另計，不吃本案毛利（見第 3 節）"],
        ].map(([k, v, n]) => (
          <Card key={k} className="px-4 py-3">
            <div className="text-xs text-slate-500">{k}</div>
            <div className="mt-1 font-mono text-[26px] font-semibold text-white">{v}</div>
            <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{n}</div>
          </Card>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-[15px] font-semibold text-white">為什麼是現在（Why now）</div>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-slate-300">
            <li>• 醫院資訊化進入汰換期：早期導入的護理站電腦陸續到齡，且多為商用機</li>
            <li>• 護理人力短缺，院方願意為「省時間、少出錯」的設備付費</li>
            <li>• 感控標準提高：無風扇、可擦拭、IP65 從加分變成門檻</li>
            <li>• 商用電腦改款週期越來越短，MIS 對「重新驗證」疲於奔命</li>
          </ul>
        </Card>
        <Card className="p-4">
          <div className="text-[15px] font-semibold text-white">我們的切入點（Wedge）</div>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-slate-300">
            <li>• 價格：醫院終端約 $1,450，比醫療 IPC 大廠低 30–50%，比商用機高約 $350–750</li>
            <li>• 臨床：手套觸控、清潔鎖定、給藥防呆，直接對護理部說話</li>
            <li>• Buyer：OOB 遠端重啟＋5 年長供貨，直接對資訊室說話</li>
            <li>• 商業：基礎款守價、選配拉毛利（選配毛利 ≥ 48%）</li>
          </ul>
        </Card>
        <Card className="border-amber-500/30 bg-amber-500/[0.05] p-4">
          <div className="text-[15px] font-semibold text-amber-200">高層需要決策的 3 件事</div>
          <ol className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-slate-300">
            <li>1. 通路模式：$1,150 定為 Medical SI 通路價，SI 加價建議上限 25%；標竿案原廠與 SI 共同銷售，仍經 SI 出貨</li>
            <li>2. 首發市場：建議台灣（驗證）→ 日本（量）→ 歐洲（需 MDR／CE 配套）</li>
            <li>3. 平台化：同一主板延伸 15.6／24 吋，攤提 NRE 約 $54 萬</li>
          </ol>
        </Card>
      </div>
      <Card className="mt-4 px-4 py-3 text-[12.5px] leading-relaxed text-slate-400">
        <b className="text-slate-200">定位聲明：</b>
        給急診與加護病房護理站使用的 21.5 吋醫療觸控電腦——護理師戴著手套也能精準操作、清潔時不會誤觸；資訊室可以遠端重啟、五年不用重新認證；價格只有醫療大廠的一半。
      </Card>
    </div>
  );
}

/* ─────────── 1 TAM / SAM / SOM ─────────── */

/** 本案以通路價出貨給 Medical SI：通路價＋預估選配 ≈ $1,384；醫院終端（SI 加價 25%）≈ $1,730 */
const CH_ASP = 1384;
const END_ASP = 1730;

function Market() {
  const TAM = 330; // 百萬美元
  const [size, setSize] = useState(50);
  const [scene, setScene] = useState(45);
  const [region, setRegion] = useState(50);
  const [share, setShare] = useState(8);
  const sam = (TAM * size * scene * region) / 1e6;
  const som = (sam * share) / 100;
  const units = Math.round((som * 1e6) / END_ASP);
  const w = (v: number) => `${Math.max(4, (v / TAM) * 100)}%`;

  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="1"
        title="市場規模：TAM / SAM / SOM"
        sub="由上而下（研究報告）估算，再以台灣醫院數由下而上交叉驗證。拉動右側假設即可看到敏感度。"
      />
      <div className="flex gap-5">
        <div className="flex-1 space-y-3">
          {[
            ["TAM 總可服務市場", TAM, "全球醫療級 Panel PC 2025 年營收。多家報告區間 US$2.98–3.56 億，年成長 3–5%；取中位 3.3 億", "bg-violet-500/70"],
            ["SAM 可服務市場", sam, `TAM × 21–24 吋占比 ${size}% × 護理站／床旁場景 ${scene}% × 目標區域（台、日、東南亞、歐洲）${region}%`, "bg-cyan-500/70"],
            ["SOM 可取得市場（第 3 年）", som, `SAM × 市占 ${share}% ≈ ${units.toLocaleString()} 台／年（以醫院終端混合 ASP $${END_ASP.toLocaleString()} 計）`, "bg-emerald-500/80"],
          ].map(([k, v, n, c]) => (
            <Card key={k as string} className="px-4 py-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[14px] font-medium text-white">{k}</span>
                <span className="font-mono text-[24px] text-white">US${(v as number).toFixed(1)}M</span>
              </div>
              <div className="mt-2 h-3 rounded-full bg-white/5">
                <div className={`h-3 rounded-full ${c}`} style={{ width: w(v as number) }} />
              </div>
              <div className="mt-1.5 text-[12px] leading-snug text-slate-400">{n}</div>
            </Card>
          ))}
          <Card className="px-4 py-3">
            <div className="text-[13px] font-medium text-white">由下而上交叉驗證（台灣）</div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-slate-400">
              醫學中心＋區域醫院約 100 家 × 急診／ICU／病房護理站平均 25 站 × 每站 2 台 ÷ 5 年汰換 ≈ <b className="text-white">每年 1,000 台</b>（約 US$130 萬）。
              台灣約占 SAM 的 3–4%，與日本、歐洲的醫院規模相比合理。<Tag tone="amber">假設值</Tag>
            </div>
          </Card>
        </div>
        <Card className="w-[360px] shrink-0 p-4">
          <div className="text-[14px] font-medium text-white">假設調整（敏感度）</div>
          {(
            [
              ["21–24 吋尺寸占比", size, setSize, 20, 70],
              ["護理站／床旁場景占比", scene, setScene, 20, 70],
              ["目標區域占比", region, setRegion, 20, 80],
              ["第 3 年市占率", share, setShare, 2, 20],
            ] as const
          ).map(([l, v, set, min, max]) => (
            <label key={l} className="mt-3 block">
              <div className="flex justify-between text-[12.5px] text-slate-400">
                <span>{l}</span>
                <span className="font-mono text-slate-200">{v}%</span>
              </div>
              <input type="range" min={min} max={max} value={v} onChange={(e) => set(Number(e.target.value))} className="w-full accent-violet-400" />
            </label>
          ))}
          <div className="mt-4 rounded-lg bg-black/30 p-3 text-[12px] leading-relaxed text-slate-400">
            <b className="text-slate-200">PM 判讀：</b>這是利基市場，SOM 只有數百萬美元。單一產品撐不起事業線，必須
            <b className="text-white">平台化</b>（15.6／21.5／24 吋共用主板與軟體），並以選配與服務提高每台營收。
          </div>
          <div className="mt-3 text-[11px] leading-snug text-slate-500">
            註：部分報告把「醫療電腦＋Panel PC」合計為 US$28–30 億，範圍包含工作站與推車，不可直接比較。
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ─────────── 4 採購決策鏈與通路 ─────────── */

function Buyers() {
  const DMU = [
    ["護理部（使用者）", "好不好用、會不會出錯、會不會多花時間", "實質否決權（試用不通過就出局）", "手套觸控、清潔鎖定、給藥防呆、交班摘要"],
    ["資訊室 MIS（技術把關）", "能否跑舊 HIS、好不好維運、資安", "技術否決權", "OOB 遠端重啟、Win IoT LTSC、映像鎖定"],
    ["採購／總務（決策者）", "總價、TCO、合約條件、能否公開招標", "最終簽核", "5 年 TCO、長供貨承諾、模組化報價"],
    ["感控科", "能否擦拭、是否藏污、風扇", "可提出不合格意見", "IP65、無風扇、耐 75% 酒精 5,000 次"],
    ["醫工／工務（安規）", "60601-1、漏電流、是否需隔離變壓器", "安規不符即退件", "IEC/UL 60601-1 報告、2×MOPP 電源"],
    ["HIS 廠商／SI（影響者）", "整合工時、自己的利潤", "可推薦或排除", "HIS 相容清單、整合 SDK、服務分潤"],
  ];
  return (
    <div className="flex h-full flex-col">
      <SlideHeader no="5" title="採購決策鏈（DMU）與通路策略" sub="醫院採購是「多人否決制」：任何一個角色說不，就進不了院。業務要同時說服六個人。" />
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[170px_1fr_160px_1.1fr] gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] text-slate-500">
          <span>角色</span>
          <span>他在意什麼</span>
          <span>影響力</span>
          <span>我們給的答案</span>
        </div>
        {DMU.map(([a, b, c, d]) => (
          <div key={a} className="grid grid-cols-[170px_1fr_160px_1.1fr] gap-3 border-b border-white/5 px-4 py-2 text-[12.5px] leading-snug last:border-0">
            <span className="font-medium text-white">{a}</span>
            <span className="text-slate-300">{b}</span>
            <span className="text-slate-400">{c}</span>
            <span className="text-slate-100">{d}</span>
          </div>
        ))}
      </Card>
      <div className="mt-4 grid grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-[14px] font-medium text-white">採購流程與週期</div>
          <ul className="mt-2 space-y-1 text-[12.5px] leading-relaxed text-slate-400">
            <li>• 公立醫院：依政府採購法公開招標，6–12 個月</li>
            <li>• 私立醫院：試用 → 議價，3–6 個月</li>
            <li>• 關鍵：在需求規格階段協助院方釐清「手套觸控、60601-1、長供貨」等需求（遵守公平競爭原則）</li>
          </ul>
        </Card>
        <Card className="p-4">
          <div className="text-[14px] font-medium text-white">通路組合（建議）</div>
          <ul className="mt-2 space-y-1 text-[12.5px] leading-relaxed text-slate-400">
            <li>• Medical SI／HIS 廠商：主通路，約 80%。以通路價 $1,150 供貨，SI 加價 20–25%，另收整合與維運服務費</li>
            <li>• 醫學中心標竿案：約 20%，原廠與 SI 共同銷售（co-sell），一律經 SI 出貨，避免通路衝突</li>
            <li>• 海外：日本找醫療 IT 經銷商；歐洲待 CE 配套後再進</li>
          </ul>
        </Card>
        <Card className="p-4">
          <div className="text-[14px] font-medium text-white">標竿案例計畫</div>
          <ul className="mt-2 space-y-1 text-[12.5px] leading-relaxed text-slate-400">
            <li>• 首年鎖定 3 家醫學中心各 1 個 ICU 試點（約 30 台）</li>
            <li>• 量化成果：每班節省分鐘數、誤觸次數、MIS 到場次數</li>
            <li>• 試點數據 → 銷售簡報 → 招標規格引用</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ─────────── 5 營收預測與損益兩平 ─────────── */

function Forecast() {
  const ASP = CH_ASP;
  const GM = 0.387; // 通路價＋預估選配的毛利（SI 加價不計入本案營收）
  const NRE = 540_000;
  const years = [
    { y: "2027（Q2 量產，半年）", u: 500 },
    { y: "2028", u: 1150 },
    { y: "2029", u: 1730 },
  ];
  let cum = -NRE;
  const rows = years.map((r) => {
    const rev = r.u * ASP;
    const gp = rev * GM;
    cum += gp;
    return { ...r, rev, gp, cum };
  });
  const be = Math.ceil(NRE / (ASP * GM));
  const fmt = (n: number) => `${n < 0 ? "−" : ""}$${Math.abs(Math.round(n / 1000)).toLocaleString()}K`;
  return (
    <div className="flex h-full flex-col">
      <SlideHeader no="6" title="三年營收預測與損益兩平" sub="本案營收以通路價計：ASP $1,384（通路價 $1,150＋預估選配），毛利率 38.7%；SI 加價不計入。NRE 為一次性開發與認證投入。" />
      <div className="flex gap-5">
        <Card className="flex-1 overflow-hidden">
          <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr_1fr] gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] text-slate-500">
            <span>年度</span>
            <span className="text-right">出貨台數</span>
            <span className="text-right">營收</span>
            <span className="text-right">毛利</span>
            <span className="text-right">累計（扣 NRE）</span>
          </div>
          {rows.map((r) => (
            <div key={r.y} className="grid grid-cols-[1.4fr_1fr_1fr_1fr_1fr] gap-3 border-b border-white/5 px-4 py-3 font-mono text-[14px] last:border-0">
              <span className="font-sans text-white">{r.y}</span>
              <span className="text-right text-slate-200">{r.u.toLocaleString()}</span>
              <span className="text-right text-slate-200">{fmt(r.rev)}</span>
              <span className="text-right text-emerald-300">{fmt(r.gp)}</span>
              <span className={`text-right ${r.cum < 0 ? "text-red-300" : "text-emerald-300"}`}>{fmt(r.cum)}</span>
            </div>
          ))}
          <div className="px-4 py-3">
            <div className="text-[12px] text-slate-500">累計毛利曲線</div>
            <div className="mt-2 flex h-[120px] items-end gap-6">
              {rows.map((r) => {
                const h = Math.min(100, (Math.abs(r.cum) / 1_200_000) * 100);
                return (
                  <div key={r.y} className="flex flex-1 flex-col items-center">
                    <div className={`w-full rounded-t ${r.cum < 0 ? "bg-red-500/60" : "bg-emerald-500/70"}`} style={{ height: `${h}px` }} />
                    <span className="mt-1 text-[11px] text-slate-500">{r.y.slice(0, 4)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
        <div className="w-[380px] shrink-0 space-y-3">
          <Card className="p-4">
            <div className="text-[13px] text-slate-500">NRE 一次性投入</div>
            <div className="mt-1 font-mono text-[26px] text-white">$540K</div>
            <ul className="mt-2 space-y-1 text-[12px] text-slate-400">
              <li>• 研發人力（EE／ME／FW／App）約 $400K</li>
              <li>• 壓鑄模具與治具約 $60K</li>
              <li>• IEC 60601-1／-1-2／IP65 認證約 $80K</li>
            </ul>
          </Card>
          <Card className="p-4">
            <div className="text-[13px] text-slate-500">損益兩平</div>
            <div className="mt-1 font-mono text-[26px] text-emerald-300">{be.toLocaleString()} 台</div>
            <div className="mt-1 text-[12px] leading-relaxed text-slate-400">每台毛利約 ${Math.round(ASP * GM)}，預計 2028 年中達成；不含營業費用（業務、行銷、售後）。</div>
          </Card>
          <Card className="border-amber-500/30 bg-amber-500/[0.05] p-3 text-[12px] leading-relaxed text-slate-300">
            若第 3 年只達 SOM 的一半（約 870 台），累計毛利仍為正，但無法支撐獨立團隊——這也是建議平台化的原因。
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ─────────── 6 風險・假設・資料來源 ─────────── */

function Risks() {
  const R = [
    ["認證時程延誤", "高", "60601-1／EMC 送件排隊，量產延後一季", "EVT 即做預測試；選用已認證醫療電源與面板"],
    ["零組件漲價", "高", "記憶體、面板報價波動；4 kV 隔離與抗菌外殼加入後，緩衝只剩 $0.5（0.04 pt）", "與面板廠簽年度價；必要時調整通路價或下修規格"],
    ["大廠降價反擊", "中", "醫療 IPC 大廠推出入門機種", "以 OOB＋臨床防呆軟體形成差異，不只拚價格"],
    ["SI 加價失控", "高", "SI 加價超過約 30% → 終端價破 $1,500，與醫療大廠撞價", "通路價固定並公告建議終端價 $1,450；大型標案另議專案價（PM＋財務簽核）"],
    ["HIS 整合成本", "中", "各院 HIS 不同，整合工時吃掉利潤", "建立相容清單與 SDK；整合由 SI 收費"],
    ["法規定位", "中", "給藥防呆、禁忌比對可能被視為醫療軟體", "規則由院方維護、本機只顯示；早期諮詢法規顧問"],
  ];
  const SRC = [
    ["Global Medical Panel PC Market Growth 2025-2031（LP Information）", "https://www.marketresearch.com/LP-Information-Inc-v4134/Global-Medical-Panel-PC-Growth-40663552"],
    ["Medical Panel PC 2025-2032（Intel Market Research）", "https://www.intelmarketresearch.com/life-sciences/1037/medical-panel-pc-2025-2032-9"],
    ["Medical Panel PC Market（Report Prime）", "https://www.reportprime.com/medical-panel-pc-r18101.md"],
    ["Global Medical Grade AIO Panel PC Market 2026（GlobalInfoResearch）", "https://www.marketresearch.com/GlobalInfoResearch-v4117/Global-Medical-Grade-AIO-Panel-43961144/"],
    ["Medical Computers and Panel PCs Market（The Insight Partners）", "https://www.theinsightpartners.com/reports/medical-computers-and-panel-pcs-market"],
    ["Advantech Medical Computing Solutions 線上商店（AMiS 21.5\" 標價）", "https://buy.advantech.com/Industry-Solutions/Medical-Computing-Solutions/AUS33c584.products.htm"],
    ["Advantech AMiS-50E 推出新聞（2019）", "https://www.advantech.com/zh-tw/resources/news/advantech-ra-mat-xe-day-y-te-amis-50e-cho-ung-dung-cham-soc-suc-khoe"],
    ["Advantech AMiS 獲台灣精品獎（2014）", "https://www.marketscreener.com/quote/stock/ADVANTECH-CO-LTD-6495164/news/Advantech-Co-Ltd-Advantech-AMiS-Integrated-Medical-Cart-Wins-Taiwan-Excellence-Award-2014-17750625/"],
    ["Advantech POC-W213（停產標示）", "https://buy.advantech.com/Panel-PCs/Medical-Computing-Solutions-Medical-Grade-Computers-21-5-24-Display/POC-W213-9S51/system-21912.htm"],
    ["iEi 新一代醫療 Panel PC 系列（2024-12）", "https://www.ieiworld.com/en/news/con_show.php?cid=1362"],
    ["Winmate W22IT7T-PTA3-ME 產品頁", "https://www.winmate.com/en/Product/W22IT7T-PTA3-ME"],
    ["Teguar 22\" 醫療電腦（報價制）", "https://teguar.com/product/tm-5010-22/"],
    ["iEi POCM-W22C（IPC2U，報價制）", "https://ipc2u.com/catalog/pocm-w22c-ult3-i5_pc_4g/"],
  ];
  return (
    <div className="flex h-full flex-col">
      <SlideHeader no="7" title="風險、關鍵假設與資料來源" sub="MRD 的數字分兩類：有出處的公開資料，以及標示「假設值」的業界經驗推估——後者都需要業務實地驗證。" />
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[130px_56px_1fr_1.2fr] gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] text-slate-500">
          <span>風險</span>
          <span>等級</span>
          <span>影響</span>
          <span>對策</span>
        </div>
        {R.map(([a, b, c, d]) => (
          <div key={a} className="grid grid-cols-[130px_56px_1fr_1.2fr] gap-3 border-b border-white/5 px-4 py-2 text-[12.5px] leading-snug last:border-0">
            <span className="font-medium text-white">{a}</span>
            <span>
              <Tag tone={b === "高" ? "red" : "amber"}>{b}</Tag>
            </span>
            <span className="text-slate-300">{c}</span>
            <span className="text-slate-100">{d}</span>
          </div>
        ))}
      </Card>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="text-[13px] font-medium text-white">待驗證的關鍵假設</div>
          <ul className="mt-2 space-y-1 text-[12px] leading-relaxed text-slate-400">
            <li>• SAM 的尺寸、場景、區域占比（研究報告細項需購買全文確認）</li>
            <li>• 競品實際成交價（多為報價制，需業務取得 3 家以上報價）</li>
            <li>• 選配搭售率（條碼 60%、延保 50%、RFID 40%…）</li>
            <li>• 痛點場景的時間與次數（需 ICU 跟班觀察與 MIS 報修紀錄）</li>
          </ul>
        </Card>
        <Card className="p-4">
          <div className="text-[13px] font-medium text-white">資料來源（2026-11 查詢）</div>
          <ul className="mt-2 space-y-0.5 text-[11.5px] leading-snug">
            {SRC.map(([t, u]) => (
              <li key={u}>
                <a href={u} target="_blank" rel="noreferrer" className="text-violet-300 underline-offset-2 hover:underline">
                  {t}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
