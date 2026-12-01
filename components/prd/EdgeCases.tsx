"use client";

import { useState } from "react";
import { Card, SlideHeader, Tag } from "../ui";

type Case = {
  id: string;
  title: string;
  sev: "高" | "中";
  owners: string[];
  scene: string;
  detect: string[];
  respond: string[];
  recover: string[];
  dod: string;
};

const CASES: Case[] = [
  {
    id: "wipe",
    title: "清潔擦拭誤觸",
    sev: "高",
    owners: ["FW", "App"],
    scene: "護理師每天以 75% 酒精噴灑擦拭螢幕 10 次以上，若忘了先按清潔鍵，大面積連續接觸可能被判成點擊，誤觸「給藥確認」或「呼叫鈴」。",
    detect: ["觸控韌體：單一接觸寬度 > 25 mm，或 ≥ 3 點同時移動 → 標記為擦拭手勢", "系統層：1 秒內出現 ≥ 3 次未抬起的長距離滑動"],
    respond: ["丟棄該批觸控事件，不送進應用程式", "自動進入「清潔鎖定」並顯示 30 秒倒數環（等同長按側邊清潔鍵 2 秒）", "「給藥確認」「警報確認」本來就需長按 1 秒，擦拭動作無法觸發"],
    recover: ["30 秒逾時自動解鎖，或再長按側邊清潔鍵 2 秒提前解鎖", "解鎖後回到鎖定前的畫面與狀態"],
    dod: "3 種清潔劑 × 200 次標準擦拭，誤觸發操作 = 0",
  },
  {
    id: "power",
    title: "突然斷電",
    sev: "高",
    owners: ["EE", "FW"],
    scene: "推車移動時插頭被扯掉、院內市電切換發電機（約 10 秒斷電）。",
    detect: ["EC 偵測 DC 輸入 < 10.8 V（power-good 中斷）", "開機時檢查上次是否為非正常關機"],
    respond: ["系統碟啟用 UWF 寫入過濾：斷電不會寫壞系統", "NVMe 具斷電保護韌體；本機只存快取，資料以 HIS 伺服器為準", "選配 DC-UPS：撐 5 分鐘，剩 60 秒時自動安全關機"],
    recover: ["BIOS 設定「電源恢復自動開機」，開機到 kiosk ≤ 30 秒", "首次同步完成前數值一律顯示灰色「同步中」，不把舊值當即時值"],
    dod: "1,000 次隨機斷電：OS 損毀 0 次、開機成功率 100%",
  },
  {
    id: "glove",
    title: "手套靈敏度漂移",
    sev: "高",
    owners: ["FW"],
    scene: "雙層手套沾食鹽水、冷氣出風口造成溫濕度變化，觸控基準值漂移：點不到或出現幽靈觸點。",
    detect: ["無觸控時每 5 秒重新校正基準值", "同一座標持續 > 10 秒不動 → 判定為幽靈觸點", "記錄每小時模式切換次數"],
    respond: ["三模式自動切換加遲滯：連續 3 次判定才切換，避免來回跳", "偵測到幽靈觸點 → 觸控 IC 自動重校，不需重開機", "MIS 可透過管理工具把整個病區鎖定為手套模式"],
    recover: ["設定頁內建「9 點觸控自我測試」，1 分鐘完成", "同一台 7 天內漂移 > 20 次 → 自動開維修單"],
    dod: "2 層乳膠手套（0.3 mm）＋0.5 ml 食鹽水，10×10 mm 目標框連點 100 次 ≥ 99%；0–40°C 幽靈觸點 0 次 / 24 小時",
  },
  {
    id: "usb",
    title: "USB 醫療週邊熱插拔異常",
    sev: "高",
    owners: ["EE", "FW"],
    scene: "條碼槍、RFID、USB 醫療設備被頻繁拔插；劣質線材短路造成過電流；設備重新列舉後輸入焦點遺失；有人插入私人隨身碟。",
    detect: ["每埠 eFuse 電流監控（USB 2.0：0.5 A／USB 3.2：0.9 A）", "USB 裝置 VID/PID 白名單比對", "應用程式對已登錄週邊做心跳檢查"],
    respond: ["過電流只切斷該埠，其他埠與系統不受影響", "自動重試 3 次（間隔 2 秒），仍失敗則停用該埠並提示「USB 3 已停用，請檢查設備」", "非白名單儲存裝置拒絕掛載並記錄", "條碼槍重新列舉後 ≤ 2 秒恢復，焦點回到原輸入欄位"],
    recover: ["拔除異常設備後自動恢復供電", "MIS 可遠端重新啟用被停用的埠"],
    dod: "4 埠 × 500 次熱插拔：當機 0、藍屏 0；單埠短路只影響該埠",
  },
  {
    id: "his",
    title: "HIS／網路斷線",
    sev: "高",
    owners: ["App"],
    scene: "交換器維護或網路線鬆脫，畫面停在舊數值卻看起來一切正常（最危險的情況）。",
    detect: ["與 HIS／閘道每 5 秒心跳", "超過 15 秒無回應 → 判定斷線"],
    respond: ["頂部琥珀色橫幅「資料非即時｜最後更新 14:02:31」", "所有數值轉灰並加上時間戳", "斷線 > 60 秒 → 中優先提示音一次", "可設定 LAN1 斷線時改走 Wi-Fi 備援"],
    recover: ["重新連線後自動補抓資料，橫幅消失", "記錄斷線起訖時間供 MIS 追查"],
    dod: "拔線後 ≤ 15 秒顯示非即時狀態，100 次測試 100% 成功",
  },
  {
    id: "freeze",
    title: "應用程式凍結／系統當機",
    sev: "中",
    owners: ["FW", "App"],
    scene: "長時間運行記憶體洩漏或驅動異常，畫面凍結但護理師不一定會發現。",
    detect: ["kiosk 守護程式每 2 秒檢查 UI 執行緒心跳", "硬體看門狗 WDT 60 秒", "EC 管理晶片監看 OS 心跳，中斷即通報 MIS"],
    respond: ["App 無回應 10 秒 → 自動重啟 App（≤ 5 秒）", "OS 無回應 → 看門狗觸發硬體重開機", "看門狗也失效 → MIS 從辦公室以 OOB 遠端硬重置，不必派人到病房"],
    recover: ["重開後自動登入 kiosk 帳號並回到原病區頁面", "事件上傳管理平台"],
    dod: "故障注入 100 次：100% 恢復（自動或 OOB），平均恢復 ≤ 40 秒",
  },
  {
    id: "page",
    title: "緊急通報：醫師未接／電話故障",
    sev: "高",
    owners: ["App", "FW"],
    scene: "護理師判定病人緊急、通報值班醫師，但醫師正在急救別床沒接，或院內電話系統（PBX）故障，通報石沉大海。",
    detect: ["每通電話響鈴 20 秒計時", "PBX 回應逾時偵測", "推播送達回條（中央主機、醫師手機）"],
    respond: ["推播與撥號同時進行，任一通道成功即視為已通知", "值班醫師 20 秒未接 → 自動改撥二線總醫師；再未接 → 啟動快速反應小組（RRT）廣播", "PBX 故障 → 畫面以大字顯示醫師分機，請改用護理站電話", "床旁燈號、LED 燈條轉藍，全區知道已在處理"],
    recover: ["醫師接聽後顯示預計到達時間", "結案時記錄完整時間軸供品質檢討"],
    dod: "100 次模擬：未接 100% 於 20 秒內轉二線；PBX 故障 100% 顯示備援分機",
  },
  {
    id: "misdial",
    title: "誤撥與重複通報",
    sev: "中",
    owners: ["App"],
    scene: "擦拭或慌亂中誤觸通報；或兩位護理師同時看到警報，各自打給醫師。",
    detect: ["通報鍵需長按 1 秒（Code Blue 2 秒）", "10 分鐘內同床已有通報紀錄", "警報已有人接手"],
    respond: ["手動通報先進入 5 秒取消窗，再撥出", "同床 10 分鐘內再通報 → 顯示上次通報時間，需長按 2 秒才可再撥", "警報接手後顯示「處理中：誰」，其他人不必重複前往"],
    recover: ["取消紀錄保留於事件日誌"],
    dod: "200 次擦拭與誤觸測試：誤撥 0 次；重複通報攔截率 100%",
  },
  {
    id: "identity",
    title: "同名同姓／病人辨識錯誤",
    sev: "高",
    owners: ["App"],
    scene: "同病區有兩位同名同姓病人，或轉床後仍用舊床號溝通，給錯藥、通報錯床。",
    detect: ["同病區姓名比對（同名、同音）", "給藥前手圈條碼比對", "轉床 24 小時內標記"],
    respond: ["床卡與病人頁顯示「同名同姓」警示，並並列雙方出生年月日", "給藥一律以「姓名＋出生年月日」兩項辨識，再掃手圈", "轉床病人同時顯示原床號"],
    recover: ["辨識不符即中止給藥並記錄"],
    dod: "同名情境 100 次給藥模擬：辨識錯誤攔截 100%",
  },
  {
    id: "drugcond",
    title: "藥物與疾病／先天疾病禁忌",
    sev: "高",
    owners: ["App", "藥劑部"],
    scene: "病人有蠶豆症（G6PD 缺乏）、先天性長 QT 症候群等，醫囑或交班時沒注意，給了會誘發溶血或致命心律不整的藥物。",
    detect: ["給藥前以 HIS 問題清單（病史／先天疾病）比對藥劑部維護的禁忌規則", "分兩級：⛔ 禁忌、⚠ 注意"],
    respond: ["床卡顯示「藥物禁忌／用藥注意」，用藥列標紅框", "⛔ 禁忌：攔截給藥，預設「暫停並通知醫師重新開立」；僅醫師刷卡＋選擇原因才可放行", "⚠ 注意：逐項勾選確認（如 eGFR、累計劑量）後才能長按給藥", "覆核與確認全部寫回病歷，並通知藥劑部"],
    recover: ["醫師重新開立後，新醫囑自動重新比對"],
    dod: "規則庫測試集 100 筆：禁忌攔截 100%、誤攔截 ≤ 2%；放行一律留有醫師工號與原因",
  },
  {
    id: "esd",
    title: "靜電與液體噴濺",
    sev: "中",
    owners: ["EE", "ME"],
    scene: "冬季乾燥產生靜電；點滴或清潔劑噴濺到螢幕邊緣。",
    detect: ["觸控控制器偵測雜訊突增", "大面積水膜偵測"],
    respond: ["前面板 IP65、玻璃到邊無縫，液體無法滲入", "ESD 後觸控 IC 自動重置 ≤ 1 秒，不需重開機", "大面積水膜 → 暫停觸控並提示「請擦乾螢幕」"],
    recover: ["水膜消失後自動恢復觸控"],
    dod: "IEC 61000-4-2 接觸 ±8 kV／空氣 ±15 kV：測後自動恢復、無需人為介入",
  },
  {
    id: "oobguard",
    title: "OOB 遠端重置誤傷床邊",
    sev: "高",
    owners: ["FW", "App", "MIS"],
    scene: "MIS 在資訊室看到設備當機要遠端硬重置，但床邊護理師可能正在操作，或推車上的輸液幫浦正經 COM 埠連線回寫給藥紀錄；選錯設備更會讓正常使用中的機台被拔電重開。",
    detect: ["觸控控制器經 EC 回報最後觸控時間（OS 當機時仍可偵測）", "EC 偵測 COM／USB 上的輸液幫浦連線狀態"],
    respond: ["近 30 秒內有臨床觸控或幫浦連線 → 攔截 OOB 硬體重置", "需輸入設備編號＋一次性 4 位確認碼（雙重確認），再由值班護理長輸入個人 PIN 授權", "需勾選「已電話聯繫床邊」；PIN 連錯 3 次鎖定 5 分鐘並通知資安"],
    recover: ["授權人、MIS 帳號、風險原因全部寫入稽核紀錄", "無風險的設備維持一鍵重置，不增加 MIS 夜間處理時間"],
    dod: "模擬 50 次重置：有觸控／幫浦的情境攔截率 100%；無風險情境 0 次誤攔截",
  },
];

export default function EdgeCases() {
  const [id, setId] = useState(CASES[0].id);
  const c = CASES.find((x) => x.id === id)!;

  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="4"
        title="異常邊界處理（Edge Cases & Fail-safe）"
        sub="每個狀況都拆成「偵測 → 反應 → 復原 → 驗收」四段，對應到負責團隊；驗收指標直接進 DVT 測試計畫。"
      />
      <div className="flex min-h-0 flex-1 gap-6">
        <div className="flex w-[330px] shrink-0 flex-col gap-1.5">
          {CASES.map((x, i) => (
            <button
              key={x.id}
              onClick={() => setId(x.id)}
              className={`flex items-center gap-3 rounded-xl border px-3.5 py-2 text-left transition ${
                id === x.id ? "border-cyan-400/50 bg-cyan-500/10" : "border-white/10 bg-white/[0.02] hover:bg-white/5"
              }`}
            >
              <span className="font-mono text-xs text-slate-500">E{i + 1}</span>
              <span className={`flex-1 text-sm ${id === x.id ? "text-white" : "text-slate-300"}`}>{x.title}</span>
              <Tag tone={x.sev === "高" ? "red" : "amber"}>{x.sev}</Tag>
            </button>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <Card className="px-5 py-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-white">{c.title}</h2>
              <Tag tone={c.sev === "高" ? "red" : "amber"}>風險 {c.sev}</Tag>
              <span className="ml-auto flex gap-1">
                {c.owners.map((o) => (
                  <Tag key={o} tone="violet">
                    {o}
                  </Tag>
                ))}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              <span className="text-slate-500">現場情境：</span>
              {c.scene}
            </p>
          </Card>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <Step n="1" t="偵測 Detect" items={c.detect} color="text-cyan-300" />
            <Step n="2" t="系統反應 Respond" items={c.respond} color="text-amber-300" />
            <Step n="3" t="復原 Recover" items={c.recover} color="text-emerald-300" />
          </div>

          <div className="mt-4 flex items-center gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] px-5 py-3">
            <span className="font-mono text-xs tracking-widest text-emerald-400">DoD</span>
            <span className="text-[15px] text-white">{c.dod}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step({ n, t, items, color }: { n: string; t: string; items: string[]; color: string }) {
  return (
    <Card className="flex flex-col p-4">
      <div className={`flex items-center gap-2 text-sm font-medium ${color}`}>
        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current font-mono text-[11px]">
          {n}
        </span>
        {t}
      </div>
      <ul className="mt-3 space-y-2.5">
        {items.map((s) => (
          <li key={s} className="flex gap-2 text-[13px] leading-relaxed text-slate-200">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-500" />
            {s}
          </li>
        ))}
      </ul>
    </Card>
  );
}
