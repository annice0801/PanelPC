import { Card, SlideHeader, Tag } from "../ui";

const KPIS = [
  { k: "通路價（Channel Price）", v: "$1,150", n: "對 Medical SI 出廠價；SI 加價 20–25%，醫院終端約 $1,450" },
  { k: "目標 COGS", v: "$747", n: "紅線上限 $747.5（含 LED $6、4 kV 隔離 $4、抗菌 $2）" },
  { k: "基礎款毛利率", v: "35.0%", n: "緩衝只剩 $0.5（0.04 pt）→ 靠選配拉毛利" },
  { k: "基礎款折扣授權", v: "0%", n: "不開放折扣；議價只能用選配或服務讓利" },
];

const USERS = [
  {
    who: "臨床使用者",
    role: "急診／ICU 護理師",
    tone: "cyan" as const,
    rows: [
      ["雙層乳膠手套、手沾酒精或食鹽水", "PCAP 手指／濕手／手套三模式；熱區 ≥ 48 px，給藥確認 64 px、警報確認 88 px"],
      ["每天酒精擦拭螢幕 10 次以上", "側邊實體清潔鍵長按 2 秒 → 觸控鎖定 30 秒＋倒數環"],
      ["夜間關燈查房，不能刺醒病人", "ALS < 20 lux 持續 5 秒 → 深色低藍光、亮度降至 20 nits"],
      ["警報太多、誰在處理不清楚、醫師找不到", "床旁燈號＋LED 燈條；長按接手；2 分鐘推播組長、4 分鐘自動撥值班醫師，未接改撥二線"],
      ["同名同姓、未成年、DNR 容易搞錯", "床卡與病人頁顯示出生年月日、身份標示（未成年／外籍需通譯／DNR）、照護者與聯絡方式（號碼遮罩）"],
      ["病人有蠶豆症、長 QT 等疾病，給錯藥很危險", "藥物－疾病禁忌比對：⛔ 禁忌攔截、需醫師刷卡覆核；⚠ 注意需逐項確認"],
      ["換班交接靠口頭，容易漏", "點選護理師 → 相機掃員工證（或 RFID／工號＋PIN）→ 自動產生 8 床交班摘要 → 雙方長按確認"],
      ["病床、用藥要即時記錄", "4 房 8 床總覽（房號＋床號）＋用藥紀錄（MAR）＋護理紀錄，長按確認後寫回 HIS"],
    ],
  },
  {
    who: "採購決策者（Buyer）",
    role: "醫院資訊室 MIS／採購",
    tone: "violet" as const,
    rows: [
      ["半夜當機要派人跑病房", "EC 管理晶片 Out-of-Band：OS 當機仍可遠端硬重置、回報溫度與電壓"],
      ["商用電腦 1–2 年就改款，要重新認證", "5 年同料號長供貨＋PCN ≥ 6 月＋EOL ≥ 12 月＋LTB 6 月"],
      ["舊 HIS 不能動", "Win 11 IoT Enterprise LTSC（支援至 2034）、RS-232、雙 GbE"],
      ["預算有限，各院週邊不同", "標準基礎款＋模組化選配（RFID、條碼、UPS、推車）"],
    ],
  },
];

const NOT = ["不是生理監視器（Class II），而是 HIS／NIS／eMAR 終端；生命徵象由中央系統 HL7 拋轉顯示，不接導線、不是主要警報系統", "不是 PACS 影像判讀工作站", "不是手持行動平板（壁掛／推車固定使用）"];

export default function Positioning() {
  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="0"
        title="產品定位：一台機器，兩種使用者"
        sub="MedTouch-215：21.5 吋無風扇醫療觸控電腦，鎖定急診與 ICU 護理站。臨床端要「戴手套好用」，Buyer 端要「好管、五年不換」。"
      />
      <div className="grid grid-cols-4 gap-3">
        {KPIS.map((k) => (
          <Card key={k.k} className="px-4 py-3">
            <div className="text-xs text-slate-500">{k.k}</div>
            <div className="mt-1 font-mono text-[28px] font-semibold text-white">{k.v}</div>
            <div className="mt-0.5 text-[11px] text-slate-500">{k.n}</div>
          </Card>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        {USERS.map((u) => (
          <Card key={u.who} className="p-4">
            <div className="flex items-center gap-2">
              <span className="text-[17px] font-semibold text-white">{u.who}</span>
              <Tag tone={u.tone}>{u.role}</Tag>
            </div>
            <div className="mt-2 grid grid-cols-[1fr_1.4fr] gap-x-4 border-b border-white/10 pb-1 text-[11px] text-slate-500">
              <span>現場痛點</span>
              <span>規格回應</span>
            </div>
            {u.rows.map(([a, b]) => (
              <div key={a} className="grid grid-cols-[1fr_1.4fr] gap-x-4 border-b border-white/5 py-2 text-[13px] last:border-0">
                <span className="text-slate-300">{a}</span>
                <span className="text-slate-100">{b}</span>
              </div>
            ))}
          </Card>
        ))}
      </div>
      <Card className="mt-4 border-red-500/20 bg-red-500/[0.04] px-4 py-3">
        <div className="text-[13px] font-medium text-red-200">這台機器「不是」什麼（避免需求膨脹）</div>
        <div className="mt-1 flex gap-6 text-[13px] text-slate-300">
          {NOT.map((n) => (
            <span key={n}>✕ {n}</span>
          ))}
        </div>
      </Card>
    </div>
  );
}
