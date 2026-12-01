"use client";

import { useState } from "react";
import { Card, SlideHeader } from "../ui";

const POINTS = [
  {
    n: "01",
    title: "當機不用派人跑病房：Out-of-Band 遠端監控與重啟",
    pain: "護理站電腦半夜當機，夜班 MIS 只能跑到病房按電源；期間護理師看不到用藥與病床資訊。",
    proof: ["EC 管理晶片獨立於 OS，經 LAN2 回報溫度、電壓、心跳", "OS 當機仍可遠端硬重置，≤ 40 秒恢復（EVT 報告）", "看門狗＋觸控漂移＋清潔次數集中監控、自動開維修單"],
    demo: "現場讓樣機 OS 當機，從 MIS 筆電一鍵 OOB 重置，計時恢復。",
    line: "「半夜當機，你在辦公室按一下就好。」",
  },
  {
    n: "02",
    title: "五年同一料號：醫院不用兩年就重新認證",
    pain: "商用電腦 12–18 個月就改款，每次改款 HIS 相容、資安、安規文件都要重做一遍。",
    proof: ["量產起 5 年供貨保證，停產後再保修 3 年", "PCN ≥ 6 個月、EOL ≥ 12 個月＋6 個月 LTB", "Locked BOM＋BIOS／映像版本鎖定，60601-1 證書持續有效"],
    demo: "遞交長供貨承諾書與 Locked BOM，對照院內上一次換機重驗工時。",
    line: "「今天驗證一次，用滿五年。」",
  },
  {
    n: "03",
    title: "臨床端直接接受：戴手套、可清潔、過安規",
    pain: "護理師抱怨點不到、擦螢幕誤觸；感控科擔心風扇藏污；工務科要安規文件。",
    proof: ["2 層乳膠手套＋0.5 ml 食鹽水，點擊成功率 ≥ 99%", "清潔鍵長按 2 秒鎖定 30 秒；給藥確認需長按", "IEC / UL 60601-1 2×MOPP、IP65 前面板、無風扇 0 dB"],
    demo: "戴雙層手套沾食鹽水操作給藥確認，再用院內酒精擦拭。",
    line: "「護理師不用脫手套，感控科不用擔心。」",
  },
];

const OBJECTIONS = [
  { q: "為什麼不是 i7？", a: "i7 讓散熱機構成本 +18% 且無體驗差異；EVT 實測 4 房 8 床總覽＋HIS 同開的 CPU 使用率（目標 < 50%）可佐證。" },
  { q: "為什麼不標配 RFID／條碼？", a: "各院卡機規格不同；需要時側掛模組 5 分鐘安裝，不用換機也不破壞 IP65。滿 50 台選配 85 折。" },
  { q: "比商用觸控一體機貴？", a: "看 5 年 TCO：省下 3 次改款重驗、安規加購與現場當機處理工時（採購頁有試算）。" },
];

export default function SalesKit() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="6"
        title="銷售賦能包：對醫院 MIS 與採購的 3 個核心賣點"
        sub="每個賣點 = MIS 痛點＋可驗證證據＋現場 Demo＋一句話話術。證據只引用驗收報告，不講形容詞。"
      />
      <div className="grid grid-cols-3 gap-4">
        {POINTS.map((p) => (
          <Card key={p.n} className="flex flex-col p-5">
            <div className="font-mono text-3xl font-semibold text-cyan-400/80">{p.n}</div>
            <h2 className="mt-1 text-lg font-semibold leading-snug text-white">{p.title}</h2>
            <div className="mt-3 text-xs text-slate-500">MIS 痛點</div>
            <p className="mt-0.5 text-[13px] leading-relaxed text-slate-300">{p.pain}</p>
            <div className="mt-3 text-xs text-slate-500">證據</div>
            <ul className="mt-1 space-y-1">
              {p.proof.map((x) => (
                <li key={x} className="flex gap-2 text-[13px] text-slate-200">
                  <span className="text-emerald-400">✓</span>
                  {x}
                </li>
              ))}
            </ul>
            <div className="mt-3 text-xs text-slate-500">現場 Demo</div>
            <p className="mt-0.5 text-[13px] leading-relaxed text-slate-300">{p.demo}</p>
            <div className="mt-auto pt-4">
              <div className="rounded-lg bg-cyan-500/10 px-3 py-2 text-[14px] font-medium text-cyan-100">{p.line}</div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-[1fr_380px] gap-4">
        <Card className="p-4">
          <div className="mb-2 text-sm font-medium text-white">常見異議處理（點擊展開）</div>
          <div className="space-y-1.5">
            {OBJECTIONS.map((o, i) => (
              <button
                key={o.q}
                onClick={() => setOpen(open === i ? null : i)}
                className="block w-full rounded-lg border border-white/10 px-3 py-2 text-left hover:bg-white/5"
              >
                <div className="flex justify-between text-[13px] text-slate-200">
                  <span>Q：{o.q}</span>
                  <span className="text-slate-500">{open === i ? "−" : "+"}</span>
                </div>
                {open === i && <div className="mt-1 text-[13px] leading-relaxed text-cyan-100/80">A：{o.a}</div>}
              </button>
            ))}
          </div>
        </Card>
        <Card className="border-red-500/30 bg-red-500/[0.04] p-4">
          <div className="text-sm font-medium text-red-200">報價紅線（業務必讀）</div>
          <ul className="mt-2 space-y-1.5 text-[13px] text-slate-300">
            <li>• 基礎款不開放折扣（毛利緩衝僅 $0.5）；議價改用選配組合或延長保固讓利，例外需 PM＋財務簽核</li>
            <li>• 毛利 &lt; 35% 一律不可報價</li>
            <li>• 量大不降基礎價，改給選配折扣（選配毛利 ≥ 48%）</li>
            <li>• 不承諾未列入規格的客製（獨顯、擴充槽、內建電池）</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
