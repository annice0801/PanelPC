"use client";

import { useState } from "react";
import { Card, SlideHeader, Tag } from "../ui";

type Row = [string, string, string];

const GROUPS: { id: string; label: string; owner: string; rows: Row[] }[] = [
  {
    id: "display",
    label: "顯示與觸控",
    owner: "EE · FW",
    rows: [
      ["面板", "21.5\" IPS TFT，1920×1080，像素間距 0.248 mm，可視角 178°", "來料規格書＋入料抽驗"],
      ["亮度／調光", "300 nits 典型；DC 調光，最低 5 nits，全亮度範圍無 PWM 閃爍", "輝度計 5–300 nits 10 階量測"],
      ["觸控技術", "投射電容 PCAP 10 點；3 mm 化學強化玻璃，AG＋AF 鍍膜，全貼合", "表面硬度 ≥ 7H"],
      ["觸控模式", "手指／濕手／手套三模式，韌體自動切換（3 次判定遲滯），MIS 可鎖定模式", "模式切換 log 驗證"],
      ["手套支援", "2 層標準乳膠手套（總厚 0.3 mm）辨識率 ≥ 99%", "10×10 mm 目標框連點 100 次"],
      ["抗水", "水滴與 0.9% 生理食鹽水膜不產生幽靈觸點", "滴 0.5 ml 食鹽水後連續點擊"],
      ["LED 狀態燈條", "前框上緣 RGB 燈條，顯示全區最嚴重燈號：紅（緊急）＞藍（已通報醫師）＞黃（需注意）＞綠；夜間自動降亮 50%", "10 m 外辨色測試"],
      ["前置掃描相機（選配）", "5 MP 定焦，只做 QR／條碼解碼（換班員工證、病人手圈）；不錄影、影像不落地、無麥克風", "掃碼成功率 ≥ 99%（20–30 cm）"],
      ["環境光感測", "ALS 0–1,000 lux；< 20 lux 持續 5 秒 → 夜間模式，≥ 50 lux 持續 5 秒 → 日間", "照度箱 5 階切換"],
    ],
  },
  {
    id: "compute",
    label: "運算與系統",
    owner: "EE · FW",
    rows: [
      ["CPU", "Intel Core i5-1335UE（嵌入式長供貨），10C/12T，最高 4.6 GHz，15 W", "—"],
      ["繪圖", "Intel Iris Xe（80 EU），內建面板＋HDMI 雙獨立顯示", "雙螢幕 24 小時播放"],
      ["記憶體", "8 GB DDR5-4800 SO-DIMM ×1（選配 16 GB）", "MemTest 4 小時"],
      ["儲存", "128 GB M.2 2280 NVMe 工業級 TLC，具斷電保護韌體", "1,000 次隨機斷電"],
      ["作業系統", "Windows 11 IoT Enterprise LTSC 2024（支援至 2034 年）", "HIS 相容性清單"],
      ["系統保護", "TPM 2.0、UWF 寫入過濾、硬體看門狗 1–255 秒", "故障注入測試"],
      ["OOB 管理", "EC 管理晶片獨立供電運作：遠端開關機／硬重置、回報溫度與 DC 電壓", "OS 當機下重置 100 次"],
    ],
  },
  {
    id: "thermal",
    label: "散熱與環境",
    owner: "ME · EE",
    rows: [
      ["散熱架構", "全機無風扇（Fanless）全密閉；壓鑄鋁後殼兼散熱器＋熱導管直貼 CPU", "熱模擬＋實機熱電偶"],
      ["工作環境", "0–40°C，10–90% RH 不凝結；儲存 −20–60°C", "溫濕度循環箱"],
      ["降頻門檻", "40°C 環境滿載 4 小時：不降至基頻以下，Tj ≤ 95°C", "Prime95＋3D 負載"],
      ["表面溫度", "可觸及外殼 ≤ 48°C（以 IEC 60601-1 長時間接觸限值保守設計）", "熱電偶 9 點"],
      ["噪音", "0 dB(A)，無任何移動零件", "—"],
      ["防塵", "全密閉無通風孔，不吸塵、不吹動病房氣流", "目視＋IP 測試"],
    ],
  },
  {
    id: "mech",
    label: "機構與清潔",
    owner: "ME",
    rows: [
      ["防護等級", "前面板 IP65（IEC 60529）；後殼 IP42", "IP65 噴水 12.5 L/min × 3 分鐘"],
      ["前框設計", "平面無邊框（true-flat），玻璃到邊，無縫隙藏污", "外觀檢驗"],
      ["耐化學", "75% 醫用酒精、次氯酸鈉擦拭布：500 g 壓力來回 5,000 次，塗層無剝落、無滲液", "擦拭機＋水接觸角 ≥ 100°"],
      ["實體按鍵", "機身右側實體「清潔鍵」：長按 2 秒 → 觸控鎖定 30 秒（倒數環）", "按鍵壽命 100,000 次"],
      ["安裝", "VESA 75/100（M4）、推車快拆套件選配；整機 ≤ 6.5 kg", "拉拔／扭力測試"],
      ["抗菌外殼", "醫療級抗菌外殼（Antibacterial Housing）：前框與後殼塗料添加銀離子抗菌劑，對大腸桿菌、金黃色葡萄球菌抗菌活性值 R ≥ 2.0（99%）", "ISO 22196／JIS Z 2801 第三方報告"],
      ["出線", "I/O 全部朝下，避免清潔液沿線流入；線材固定扣", "—"],
    ],
  },
  {
    id: "power",
    label: "電源與安規",
    owner: "EE · 安規",
    rows: [
      ["電源", "12 V DC 鎖定式接頭；外接 60 W 醫療電源 IEC/UL 60601-1，2×MOPP", "供應商 CB 報告"],
      ["功耗", "典型 22 W、最大 45 W", "功率計"],
      ["安規", "IEC / UL 60601-1 Ed.3.2；EMC IEC 60601-1-2 Ed.4.1", "第三方實驗室"],
      ["漏電流", "接觸電流 正常 ≤ 100 µA／單一故障 ≤ 500 µA", "漏電流測試儀"],
      ["隔離式 I/O", "隔離式 COM／LAN 埠（Isolated I/O）：4 kV 隔離防護，阻斷接地迴路與醫療儀器漏電流互相干擾；等電位接地端子", "耐壓測試 4 kVac × 60 秒"],
      ["法規定位", "執行 HIS／NIS／eMAR 的資訊終端（非醫療器材或第一等級）；生命徵象由中央系統 HL7 拋轉，不接導線、不做診斷，因此不需走第二等級生理監視器的查驗登記", "標示＋使用手冊＋法規評估"],
      ["熱插拔電池（選配）", "推車機型專用：雙電池槽 Hot-Swappable，單顆 99 Wh（符合空運 < 100 Wh）約 3 小時；換電池時另一顆持續供電，系統不關機", "熱插拔 500 次不斷電、UL 2054／IEC 62133"],
    ],
  },
  {
    id: "life",
    label: "長供貨與管理",
    owner: "PM · 採購 · FW",
    rows: [
      ["供貨保證", "量產起 5 年同料號供貨（2027 Q2 – 2032 Q2）", "供應商長供貨協議"],
      ["變更通知", "PCN ≥ 6 個月；須維持 Form-Fit-Function 相容", "PCN 流程稽核"],
      ["停產", "EOL 預告 ≥ 12 個月＋最後訂購（LTB）窗口 6 個月", "合約條款"],
      ["鎖定料件", "CPU、面板、觸控 IC、醫療電源、BIOS 版本列入 Locked BOM", "PVT 簽核"],
      ["維修支援", "停產後再提供 3 年維修（至 2035 Q2）", "備品庫存計畫"],
      ["遠端管理", "OOB 經 LAN2 管理網段；看門狗、觸控漂移、清潔次數回報管理平台", "EVT 功能驗證"],
    ],
  },
];

const PORTS = [
  { id: "dc", label: "DC-IN", w: 40, note: "12 V DC 鎖定式接頭，防推車移動時鬆脫。" },
  { id: "gnd", label: "⏚", w: 22, note: "等電位接地端子（IEC 60601-1 要求），與醫療設備共地。" },
  { id: "lan1", label: "LAN1", w: 36, note: "Intel i226 2.5 GbE，接院內 HIS 網段。4 kV 隔離。" },
  { id: "lan2", label: "LAN2", w: 36, note: "Intel i226 2.5 GbE，接醫療設備網段＋OOB 管理（EC 側頻通道，OS 當機時仍可回應）。" },
  { id: "com", label: "COM1", w: 46, note: "RS-232（DB9），Pin 9 可設定 5 V／12 V 供電，對接舊型醫療設備。4 kV 隔離，避免醫療儀器漏電流經訊號線互相干擾。" },
  { id: "hdmi", label: "HDMI", w: 38, note: "HDMI 1.4 外接，延伸至走廊叫號或第二戰情螢幕。" },
  { id: "usb3", label: "USB3 ×2", w: 52, note: "USB 3.2 Gen2 ×2，每埠 eFuse 限流 0.9 A，過流只斷單埠。" },
  { id: "usb2", label: "USB2 ×2", w: 52, note: "USB 2.0 ×2，每埠 eFuse 限流 0.5 A；受 VID/PID 白名單管控。" },
  { id: "audio", label: "♪", w: 22, note: "Line-out；內建 2× 2 W 喇叭供提示音（非主要警報）。" },
  { id: "lock", label: "🔒", w: 22, note: "Kensington 防盜鎖孔。" },
];

const SIDE = [
  { id: "dock", label: "側邊模組座 ×2", note: "內部 USB 2.0 pogo 接點，RFID／條碼模組免工具側掛，5 分鐘安裝，不需開殼、不破壞 IP 等級。" },
];

export default function Hardware() {
  const [g, setG] = useState(GROUPS[0].id);
  const [port, setPort] = useState<string>("com");
  const group = GROUPS.find((x) => x.id === g)!;
  const p = [...PORTS, ...SIDE].find((x) => x.id === port)!;

  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="2"
        title="硬體與機構關鍵規格"
        sub="每一列都附「驗收方法」，EE/ME 以此列為 EVT 測試計畫的起點。"
      />
      <div className="flex min-h-0 flex-1 items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex gap-1.5">
            {GROUPS.map((x) => (
              <button
                key={x.id}
                onClick={() => setG(x.id)}
                className={`rounded-lg border px-3.5 py-2 text-[13px] transition ${
                  g === x.id
                    ? "border-cyan-400/50 bg-cyan-500/15 text-white"
                    : "border-white/10 text-slate-400 hover:text-slate-200"
                }`}
              >
                {x.label}
              </button>
            ))}
          </div>
          <Card className="mt-3 overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2">
              <span className="text-sm font-medium text-white">{group.label}</span>
              <Tag tone="cyan">負責：{group.owner}</Tag>
            </div>
            <div className="grid grid-cols-[96px_1fr_210px] gap-4 border-b border-white/5 px-4 py-1.5 text-[11px] text-slate-500">
              <span>項目</span>
              <span>規格</span>
              <span>驗收方法</span>
            </div>
            {group.rows.map(([k, v, t]) => (
              <div
                key={k}
                className="grid grid-cols-[96px_1fr_210px] gap-4 border-b border-white/5 px-4 py-2.5 text-[13px] last:border-0"
              >
                <span className="text-slate-400">{k}</span>
                <span className="leading-snug text-slate-100">{v}</span>
                <span className="text-xs leading-snug text-slate-500">{t}</span>
              </div>
            ))}
          </Card>
          {g === "display" && <TouchModes />}
        </div>

        <Card className="flex w-[470px] shrink-0 flex-col p-4">
          <div className="text-sm font-medium text-white">I/O 配置圖（點擊接口）</div>
          <div className="text-xs text-slate-500">所有接口朝下出線；側邊為選配模組座</div>

          <div className="mt-4 text-[11px] text-slate-500">正面</div>
          <div className="relative mx-auto mt-1 w-full rounded-lg bg-gradient-to-b from-slate-600 to-slate-800 p-2">
            <div className="aspect-[16/8] rounded bg-[#071018]" />
            <button
              onClick={() => setPort("dock")}
              className={`absolute -right-2 top-1/2 h-16 w-3 -translate-y-1/2 rounded-sm border ${
                port === "dock" ? "border-cyan-300 bg-cyan-400/60" : "border-white/20 bg-slate-500"
              }`}
              title="側邊模組座"
            />
            <div className="mx-auto mt-1.5 h-1.5 w-10 rounded-full bg-slate-900/70" />
          </div>

          <div className="mt-4 text-[11px] text-slate-500">底部（由左至右）</div>
          <div className="mt-1 flex items-center gap-1 rounded-lg bg-slate-800 p-2">
            {PORTS.map((x) => (
              <button
                key={x.id}
                onClick={() => setPort(x.id)}
                style={{ width: x.w }}
                className={`h-9 shrink-0 rounded border font-mono text-[10px] transition ${
                  port === x.id
                    ? "border-cyan-300 bg-cyan-400/25 text-cyan-100"
                    : "border-white/15 bg-black/40 text-slate-400 hover:border-white/40"
                }`}
              >
                {x.label}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-lg border border-cyan-400/30 bg-cyan-500/[0.06] p-3">
            <div className="font-mono text-xs text-cyan-300">{p.label}</div>
            <div className="mt-1 text-[13px] leading-relaxed text-slate-200">{p.note}</div>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            {[
              ["IP65", "前面板"],
              ["0 dB", "無風扇 Fanless"],
              ["抗菌", "ISO 22196"],
              ["4 kV", "隔離 I/O"],
            ].map(([a, b]) => (
              <div key={a} className="rounded-lg bg-black/30 py-2">
                <div className="font-mono text-base text-white">{a}</div>
                <div className="text-[11px] text-slate-500">{b}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

const MODES = [
  { id: "finger", t: "手指模式", d: "預設；靈敏度標準，抗水滴", gain: 1 },
  { id: "wet", t: "濕手模式", d: "偵測到水膜自動切換；過濾食鹽水導電干擾", gain: 1.3 },
  { id: "glove", t: "手套模式", d: "提高增益穿透雙層乳膠；最小接觸面積放寬", gain: 1.8 },
];

function TouchModes() {
  const [m, setM] = useState("glove");
  const cur = MODES.find((x) => x.id === m)!;
  return (
    <div className="mt-3 flex items-center gap-3">
      {MODES.map((x) => (
        <button
          key={x.id}
          onClick={() => setM(x.id)}
          className={`flex-1 rounded-lg border px-3 py-2 text-left transition ${
            m === x.id ? "border-cyan-400/50 bg-cyan-500/10" : "border-white/10 hover:bg-white/5"
          }`}
        >
          <div className="text-[13px] font-medium text-white">{x.t}</div>
          <div className="text-[11px] leading-snug text-slate-500">{x.d}</div>
        </button>
      ))}
      <div className="w-[120px] shrink-0 text-center">
        <div className="text-[11px] text-slate-500">相對訊號增益</div>
        <div className="font-mono text-xl text-cyan-300">×{cur.gain.toFixed(1)}</div>
      </div>
    </div>
  );
}
