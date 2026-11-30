import { Card, SlideHeader, Tag } from "../ui";

const ROWS = [
  {
    item: "體溫＋生命徵象",
    need: "感染與敗血症最早訊號看「趨勢」；手寫或事後補登會延誤判讀",
    clinical: "≥ 38℃ 標發燒、自動排 1 小時複量；SBP < 90、SpO₂ < 90 等直接標紅並可一鍵通知醫師",
    product: "± 步進鍵（體溫 0.1℃）免鍵盤；量測方式（耳／額／腋／肛溫）必選，避免不同方式混比",
    level: "必要",
  },
  {
    item: "嘔吐（量、顏色、次數）",
    need: "顏色是關鍵：咖啡渣／鮮紅＝上消化道出血、黃綠＝膽汁（腸阻塞）",
    clinical: "出血顏色標紅；有抗凝／抗血小板藥時，建議暫停並待醫師確認；一鍵暫停本次口服藥",
    product: "顏色用文字＋危險色標示（不只靠顏色，色弱也能辨識）；危險選項按下即變紅",
    level: "必要",
  },
  {
    item: "腹瀉（Bristol 性狀、顏色、次數）",
    need: "判斷脫水、感染性腹瀉（C. diff）與消化道出血（黑便、血便）",
    clinical: "水狀 ≥ 3 次 → 建議接觸隔離＋送檢，床卡隔離標示即時更新；黑便、血便標紅",
    product: "Bristol 只列 5–7 型（腹瀉相關），減少選項；隔離狀態同步全區與 MIS",
    level: "必要",
  },
  {
    item: "跌倒",
    need: "病安通報主要事件；撞頭＋抗凝血藥 = 顱內出血高風險",
    clinical: "自動比對該床用藥；撞頭即排每小時神經學評估；提醒填病安通報",
    product: "與用藥資料連動，不需護理師自己記得病人用什麼藥",
    level: "必要",
  },
  {
    item: "管路滑脫",
    need: "氣管內管、中心靜脈導管滑脫屬危急；也是照護品質指標",
    clinical: "危急管路標紅、直接引導至緊急處置；給止血、體位等即時指引",
    product: "管路種類依病人實際留置管路帶入（正式版串接 HIS）",
    level: "必要",
  },
  {
    item: "意識改變／躁動",
    need: "敗血症、低血糖、顱內出血、藥物副作用的早期表現",
    clinical: "叫不醒標紅；提示立即測血糖、檢視鎮靜止痛藥",
    product: "三段式選項，5 秒內完成",
    level: "建議",
  },
];

const IMPACT = [
  ["臨床品質", "異常在發生當下就被結構化記錄並觸發下一步，而不是交班時才發現"],
  ["病人安全", "事件與用藥、隔離、通報流程連動（暫停抗凝血藥、接觸隔離、病安通報）"],
  ["法規與病歷", "紀錄不可刪除，只能「更正並留痕」；全部寫回 HIS，符合護理紀錄保存規範"],
  ["產品成本", "只改軟體，硬體成本 $0；但每增加一個必填欄位都會增加護理師負擔，需控制在 15–20 秒內完成"],
];

export default function NursingSpec() {
  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="7"
        title="護理紀錄規範：量測與異常事件"
        sub="原則：只記錄「會改變下一步處置」的資訊；全部點選完成、免鍵盤，每筆 ≤ 20 秒。"
      />
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[150px_1fr_1.2fr_1.1fr_56px] gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] text-slate-500">
          <span>紀錄項目</span>
          <span>為什麼必要</span>
          <span>臨床影響（系統自動觸發）</span>
          <span>產品設計影響</span>
          <span>優先</span>
        </div>
        {ROWS.map((r) => (
          <div key={r.item} className="grid grid-cols-[150px_1fr_1.2fr_1.1fr_56px] gap-3 border-b border-white/5 px-4 py-2.5 text-[12.5px] leading-snug last:border-0">
            <span className="font-medium text-white">{r.item}</span>
            <span className="text-slate-300">{r.need}</span>
            <span className="text-slate-100">{r.clinical}</span>
            <span className="text-slate-400">{r.product}</span>
            <span>
              <Tag tone={r.level === "必要" ? "red" : "amber"}>{r.level}</Tag>
            </span>
          </div>
        ))}
      </Card>
      <div className="mt-4 grid grid-cols-4 gap-3">
        {IMPACT.map(([k, v]) => (
          <Card key={k} className="px-4 py-3">
            <div className="text-[13px] font-medium text-white">{k}</div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{v}</div>
          </Card>
        ))}
      </div>
      <div className="mt-3 text-[11.5px] text-slate-500">
        判讀門檻（38℃、SBP 90、SpO₂ 90、Bristol 7 型 ≥ 3 次等）為示意值，正式版由院方護理部與感控、藥劑部共同訂定並於 HIS 維護。
      </div>
    </div>
  );
}
