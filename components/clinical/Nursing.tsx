"use client";

import { useState } from "react";
import type { Bed } from "./Clinical";
import type { Theme } from "./theme";

export type NoteEntry = { t: string; m: string; tone?: "red" | "amber" };
type Flag = { level: "red" | "amber"; text: string };
type Action = { label: string; run: () => void };

const ROUTINE = ["翻身擺位", "抽痰", "管路檢查", "I/O 記錄", "家屬溝通"];
const ANTICOAG = /Clopidogrel|Aspirin|Heparin|Enoxaparin|Warfarin|Rivaroxaban|Apixaban/i;

/** 異常事件：每項都附「為什麼要記錄」 */
const EVENTS = {
  vomit: {
    label: "嘔吐",
    icon: "🤢",
    why: "嘔吐物顏色能分辨上消化道出血（咖啡渣、鮮紅）或腸阻塞（黃綠膽汁）；也決定是否暫停口服藥、禁食，並預防吸入性肺炎。",
    groups: [
      { k: "amount", l: "量", opts: ["少量 < 50 mL", "中量 50–200 mL", "大量 > 200 mL"] },
      { k: "color", l: "顏色", opts: ["胃內容物・淡黃", "黃綠色（膽汁）", "咖啡渣樣", "鮮紅血色"] },
      { k: "times", l: "本班次數", opts: ["1 次", "2 次", "3 次以上"] },
    ],
  },
  diarrhea: {
    label: "腹瀉",
    icon: "🚽",
    why: "性狀（Bristol 分級）與次數決定脫水風險，以及是否為感染性腹瀉（需接觸隔離、送檢）；黑色柏油便或血便代表消化道出血。",
    groups: [
      { k: "type", l: "性狀（Bristol）", opts: ["第 5 型：軟塊", "第 6 型：糊狀", "第 7 型：水狀"] },
      { k: "color", l: "顏色", opts: ["黃褐色", "綠色", "黑色柏油狀", "帶鮮血"] },
      { k: "times", l: "今日次數", opts: ["1 次", "2 次", "3 次", "4 次以上"] },
    ],
  },
  fall: {
    label: "跌倒",
    icon: "⚠",
    why: "跌倒是住院病安通報的主要事件；撞到頭部又使用抗凝血／抗血小板藥物時，必須警覺顱內出血。",
    groups: [
      { k: "head", l: "撞到頭部", opts: ["否", "是", "不確定（無人目擊）"] },
      { k: "loc", l: "意識", opts: ["清醒如常", "嗜睡或混亂"] },
      { k: "injury", l: "外傷", opts: ["無", "擦挫傷", "疑似骨折"] },
    ],
  },
  line: {
    label: "管路滑脫",
    icon: "🩹",
    why: "管路滑脫可能造成出血、空氣栓塞或呼吸道危急，也是病安通報與照護品質指標。",
    groups: [
      { k: "kind", l: "管路", opts: ["周邊靜脈", "中心靜脈導管", "鼻胃管", "導尿管", "氣管內管"] },
      { k: "how", l: "原因", opts: ["病人自拔", "翻身移位", "固定鬆脫"] },
    ],
  },
  mental: {
    label: "意識改變／躁動",
    icon: "🧠",
    why: "意識變化常是敗血症、低血糖、顱內出血或藥物副作用的早期表現，需要立即評估。",
    groups: [{ k: "state", l: "狀態", opts: ["嗜睡但叫得醒", "混亂、躁動", "叫不醒"] }],
  },
} as const;
type EvKey = keyof typeof EVENTS;

export default function NursingPanel({
  T,
  bed,
  clock,
  notes,
  onNote,
  onVitals,
  onHoldMeds,
  onIsolate,
  onFollowUp,
  onAssess,
  onNotifyDoctor,
}: {
  T: Theme;
  bed: Bed;
  clock: string;
  notes: NoteEntry[];
  onNote: (m: string, tone?: NoteEntry["tone"]) => void;
  onVitals: (v: { temp: number; hr: number; rr: number; bp: string; spo2: number }) => void;
  onHoldMeds: (ids: string[], reason: string) => void;
  onIsolate: (label: string) => void;
  onFollowUp: (minutes: number, label: string) => void;
  onAssess: () => void;
  onNotifyDoctor: (msg: string) => void;
}) {
  const [dlg, setDlg] = useState<null | "vitals" | "event">(null);
  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => setDlg("vitals")} className={`h-[72px] rounded-xl text-[20px] font-semibold ${T.primary}`}>
          🌡 量測生命徵象
        </button>
        <button onClick={() => setDlg("event")} className="h-[72px] rounded-xl bg-orange-500 text-[20px] font-semibold text-white">
          ⚠ 記錄異常事件
        </button>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-2">
        {ROUTINE.map((q) => (
          <button key={q} onClick={() => onNote(q)} className={`h-[52px] rounded-lg border-2 text-[16px] ${T.btn}`}>
            ＋ {q}
          </button>
        ))}
      </div>
      <ul className="mt-3 min-h-0 flex-1 space-y-2 overflow-hidden">
        {notes.map((n, i) => (
          <li
            key={i}
            className={`flex gap-4 rounded-xl px-4 py-2 text-[16px] ${
              n.tone === "red" ? "bg-red-500/15 text-red-700" : n.tone === "amber" ? "bg-orange-500/15 text-orange-800" : T.chip
            }`}
          >
            <span className="font-mono">{n.t}</span>
            <span className={n.tone ? "font-medium" : T.strong}>{n.m}</span>
          </li>
        ))}
        {notes.length === 0 && <li className={`text-[16px] ${T.sub}`}>本班尚無紀錄</li>}
      </ul>

      {dlg === "vitals" && (
        <VitalsDialog
          T={T}
          bed={bed}
          clock={clock}
          onClose={() => setDlg(null)}
          onSave={(v, flags) => {
            onVitals(v);
            const fever = v.temp >= 38;
            onNote(
              `T ${v.temp.toFixed(1)}℃（${v.method}）· HR ${v.hr} · RR ${v.rr} · BP ${v.bp} · SpO₂ ${v.spo2}%${v.pain !== null ? ` · 疼痛 ${v.pain}/10` : ""}` +
                (flags.length ? ` ⚠ ${flags.map((f) => f.text).join("、")}` : ""),
              flags.some((f) => f.level === "red") ? "red" : flags.length ? "amber" : undefined,
            );
            if (fever) onFollowUp(60, "發燒後複量體溫");
            return flags;
          }}
          onAssess={onAssess}
          onNotifyDoctor={onNotifyDoctor}
        />
      )}
      {dlg === "event" && (
        <EventDialog
          T={T}
          bed={bed}
          onClose={() => setDlg(null)}
          onNote={onNote}
          onHoldMeds={onHoldMeds}
          onIsolate={onIsolate}
          onFollowUp={onFollowUp}
          onAssess={onAssess}
          onNotifyDoctor={onNotifyDoctor}
        />
      )}
    </div>
  );
}

/* ───────── 生命徵象 ───────── */

function vitalFlags(v: { temp: number; hr: number; rr: number; sbp: number; spo2: number; pain: number | null }): Flag[] {
  const f: Flag[] = [];
  if (v.temp >= 39) f.push({ level: "red", text: `高燒 ${v.temp.toFixed(1)}℃` });
  else if (v.temp >= 38) f.push({ level: "amber", text: `發燒 ${v.temp.toFixed(1)}℃` });
  else if (v.temp < 35.5) f.push({ level: "red", text: `低體溫 ${v.temp.toFixed(1)}℃` });
  if (v.sbp < 90) f.push({ level: "red", text: `收縮壓 ${v.sbp} < 90` });
  if (v.hr > 130 || v.hr < 45) f.push({ level: "red", text: `心跳 ${v.hr}` });
  else if (v.hr > 110) f.push({ level: "amber", text: `心跳偏快 ${v.hr}` });
  if (v.spo2 < 90) f.push({ level: "red", text: `SpO₂ ${v.spo2}%` });
  if (v.rr > 28) f.push({ level: "red", text: `呼吸 ${v.rr}/min` });
  else if (v.rr > 22) f.push({ level: "amber", text: `呼吸偏快 ${v.rr}/min` });
  if (v.pain !== null && v.pain >= 7) f.push({ level: "amber", text: `疼痛 ${v.pain}/10` });
  return f;
}

const METHODS = ["耳溫", "額溫", "腋溫", "肛溫"];

function VitalsDialog({
  T,
  bed,
  clock,
  onClose,
  onSave,
  onAssess,
  onNotifyDoctor,
}: {
  T: Theme;
  bed: Bed;
  clock: string;
  onClose: () => void;
  onSave: (v: { temp: number; method: string; hr: number; rr: number; bp: string; spo2: number; pain: number | null }, flags: Flag[]) => Flag[];
  onAssess: () => void;
  onNotifyDoctor: (msg: string) => void;
}) {
  const [s0, d0] = bed.bp.split("/").map(Number);
  const [temp, setTemp] = useState(bed.temp);
  const [method, setMethod] = useState("耳溫");
  const [hr, setHr] = useState(bed.hr);
  const [rr, setRr] = useState(bed.rr);
  const [sbp, setSbp] = useState(s0);
  const [dbp, setDbp] = useState(d0);
  const [spo2, setSpo2] = useState(bed.spo2);
  const [pain, setPain] = useState<number | null>(null);
  const [saved, setSaved] = useState<Flag[] | null>(null);
  const flags = vitalFlags({ temp, hr, rr, sbp, spo2, pain });

  return (
    <Modal T={T} title={`🌡 量測生命徵象 · ${bed.id} 床 ${bed.name}`} sub={`${clock} · 數值以 ± 調整，免鍵盤，戴手套可操作`} onClose={onClose}>
      {saved ? (
        <Result
          T={T}
          flags={saved}
          tips={saved.some((f) => f.text.includes("燒")) ? ["已自動排定 1 小時後複量體溫", "確認是否有退燒藥 PRN 醫囑", "發燒且血壓偏低時，評估敗血症並考慮血液培養"] : []}
          actions={[]}
          onAssess={onAssess}
          onNotify={() => onNotifyDoctor(`${bed.id} 床生命徵象異常：${saved.map((f) => f.text).join("、")}`)}
          onDone={onClose}
        />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stepper T={T} label="體溫 ℃" v={temp} set={setTemp} step={0.1} min={34} max={42} fmt={(x) => x.toFixed(1)} warn={temp >= 38 || temp < 35.5} />
            <Stepper T={T} label="心跳 bpm" v={hr} set={setHr} step={1} min={30} max={200} warn={hr > 110 || hr < 45} />
            <Stepper T={T} label="呼吸 /min" v={rr} set={setRr} step={1} min={4} max={50} warn={rr > 22} />
            <Stepper T={T} label="收縮壓" v={sbp} set={setSbp} step={2} min={50} max={240} warn={sbp < 90} />
            <Stepper T={T} label="舒張壓" v={dbp} set={setDbp} step={2} min={30} max={140} />
            <Stepper T={T} label="SpO₂ %" v={spo2} set={setSpo2} step={1} min={50} max={100} warn={spo2 < 90} />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className={`w-[90px] text-[16px] ${T.sub}`}>量測方式</span>
            {METHODS.map((m) => (
              <Opt key={m} T={T} on={method === m} onClick={() => setMethod(m)}>
                {m}
              </Opt>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span className={`w-[90px] text-[16px] ${T.sub}`}>疼痛 0–10</span>
            {Array.from({ length: 11 }, (_, i) => (
              <button
                key={i}
                onClick={() => setPain(i)}
                className={`h-[52px] w-[52px] rounded-lg border-2 font-mono text-[18px] ${pain === i ? "border-sky-600 bg-sky-600 text-white" : T.btn}`}
              >
                {i}
              </button>
            ))}
          </div>
          <Why T={T}>體溫與生命徵象的「趨勢」是感染、敗血症最早的訊號；也連動退燒藥時機、血液培養與 15 分鐘複評。</Why>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex min-h-[48px] flex-1 flex-wrap items-center gap-2">
              {flags.length === 0 ? (
                <span className={`text-[16px] ${T.sub}`}>目前數值無異常</span>
              ) : (
                flags.map((f) => <FlagChip key={f.text} f={f} />)
              )}
            </div>
            <button
              onClick={() => setSaved(onSave({ temp, method, hr, rr, bp: `${sbp}/${dbp}`, spo2, pain }, flags))}
              className={`h-[72px] w-[260px] rounded-2xl text-[20px] font-semibold ${T.primary}`}
            >
              儲存並寫回 HIS
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

/* ───────── 異常事件 ───────── */

function EventDialog({
  T,
  bed,
  onClose,
  onNote,
  onHoldMeds,
  onIsolate,
  onFollowUp,
  onAssess,
  onNotifyDoctor,
}: {
  T: Theme;
  bed: Bed;
  onClose: () => void;
  onNote: (m: string, tone?: NoteEntry["tone"]) => void;
  onHoldMeds: (ids: string[], reason: string) => void;
  onIsolate: (label: string) => void;
  onFollowUp: (minutes: number, label: string) => void;
  onAssess: () => void;
  onNotifyDoctor: (msg: string) => void;
}) {
  const [type, setType] = useState<EvKey | null>(null);
  const [sel, setSel] = useState<Record<string, string>>({});
  const [done, setDone] = useState<null | { flags: Flag[]; tips: string[]; actions: Action[] }>(null);
  const cfg = type ? EVENTS[type] : null;
  const complete = cfg ? cfg.groups.every((g) => sel[g.k]) : false;

  const pendingMeds = bed.meds.filter((m) => m.status === "due" || m.status === "overdue" || m.status === "sched");
  const anticoag = pendingMeds.filter((m) => ANTICOAG.test(m.drug));
  const poMeds = pendingMeds.filter((m) => m.route === "PO" && m.status !== "sched");

  const evaluate = (): { flags: Flag[]; tips: string[]; actions: Action[] } => {
    const f: Flag[] = [];
    const tips: string[] = [];
    const actions: Action[] = [];
    const v = sel;
    const holdAnticoag = (why: string) =>
      anticoag.length &&
      actions.push({ label: `暫停 ${anticoag.map((m) => m.drug).join("、")}，待醫師確認`, run: () => onHoldMeds(anticoag.map((m) => m.id), why) });
    if (type === "vomit") {
      if (/咖啡渣|鮮紅/.test(v.color)) {
        f.push({ level: "red", text: "疑似上消化道出血" });
        tips.push("保留嘔吐物檢體", "立即量血壓、心跳，評估休克徵象");
        holdAnticoag("疑似上消化道出血");
      }
      if (/膽汁/.test(v.color)) f.push({ level: "amber", text: "膽汁性嘔吐：評估腸阻塞（腹脹、排氣）" });
      if (/大量/.test(v.amount) || /3/.test(v.times)) f.push({ level: "amber", text: "脫水與電解質失衡風險" });
      tips.push("側躺或抬高床頭 30°，預防吸入性肺炎");
      if (poMeds.length) actions.push({ label: `暫停本次口服藥（${poMeds.map((m) => m.drug).join("、")}）`, run: () => onHoldMeds(poMeds.map((m) => m.id), "嘔吐，口服藥暫停待醫師指示") });
    }
    if (type === "diarrhea") {
      if (/黑色|鮮血/.test(v.color)) {
        f.push({ level: "red", text: v.color.includes("黑") ? "黑便：疑似上消化道出血" : "血便：疑似下消化道出血" });
        holdAnticoag("疑似消化道出血");
      }
      if (/第 7 型/.test(v.type) && /3|4/.test(v.times)) {
        f.push({ level: "amber", text: "疑似感染性腹瀉（如 C. difficile）" });
        tips.push("送糞便檢驗", "加強手部衛生，用肥皂洗手（酒精對芽孢無效）");
        actions.push({ label: "設為接觸隔離", run: () => onIsolate("接觸隔離（疑似感染性腹瀉）") });
      }
      if (/4/.test(v.times)) f.push({ level: "amber", text: "脫水風險：記錄 I/O、評估補液" });
    }
    if (type === "fall") {
      const head = v.head !== "否";
      if (head && anticoag.length) f.push({ level: "red", text: `撞頭且使用 ${anticoag.map((m) => m.drug).join("、")}：顱內出血風險` });
      else if (head) f.push({ level: "amber", text: "頭部撞擊：需神經學評估" });
      if (/嗜睡|混亂/.test(v.loc)) f.push({ level: "red", text: "跌倒後意識改變" });
      if (/骨折/.test(v.injury)) f.push({ level: "red", text: "疑似骨折" });
      tips.push("填寫病人安全通報", "檢視跌倒風險評估與床欄、呼叫鈴位置");
      if (head) onFollowUp(60, "跌倒後神經學評估");
    }
    if (type === "line") {
      if (/氣管內管/.test(v.kind)) f.push({ level: "red", text: "氣管內管滑脫：呼吸道危急" });
      else if (/中心靜脈/.test(v.kind)) {
        f.push({ level: "red", text: "中心靜脈導管滑脫：出血／空氣栓塞風險" });
        tips.push("立即按壓止血，讓病人平躺或頭低腳高");
      } else f.push({ level: "amber", text: `${v.kind}滑脫` });
      if (/自拔/.test(v.how)) tips.push("評估譫妄與約束需求（依院內規範）");
      tips.push("填寫病人安全通報");
    }
    if (type === "mental") {
      if (/叫不醒/.test(v.state)) f.push({ level: "red", text: "意識喪失" });
      else f.push({ level: "amber", text: v.state });
      tips.push("立即測血糖", "檢視近期鎮靜止痛藥（如 Morphine）");
    }
    return { flags: f, tips, actions };
  };

  return (
    <Modal T={T} title={`⚠ 記錄異常事件 · ${bed.id} 床 ${bed.name}`} sub="點選即可，免鍵盤；儲存後自動判讀並建議下一步" onClose={onClose}>
      {done ? (
        <Result
          T={T}
          flags={done.flags}
          tips={done.tips}
          actions={done.actions}
          onAssess={onAssess}
          onNotify={() => onNotifyDoctor(`${bed.id} 床${cfg!.label}：${done.flags.map((f) => f.text).join("、") || "已記錄"}`)}
          onDone={onClose}
        />
      ) : !cfg ? (
        <div className="grid grid-cols-5 gap-3">
          {(Object.keys(EVENTS) as EvKey[]).map((k) => (
            <button key={k} onClick={() => setType(k)} className={`flex h-[120px] flex-col items-center justify-center rounded-2xl border-2 text-[20px] font-semibold ${T.btn}`}>
              <span className="text-[34px]">{EVENTS[k].icon}</span>
              {EVENTS[k].label}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="space-y-2.5">
            {cfg.groups.map((g) => (
              <div key={g.k} className="flex items-center gap-2">
                <span className={`w-[130px] shrink-0 text-[16px] ${T.sub}`}>{g.l}</span>
                {g.opts.map((o) => (
                  <Opt key={o} T={T} on={sel[g.k] === o} onClick={() => setSel({ ...sel, [g.k]: o })} danger={/咖啡渣|鮮紅|黑色|鮮血|氣管內管|叫不醒/.test(o)}>
                    {o}
                  </Opt>
                ))}
              </div>
            ))}
          </div>
          <Why T={T}>{cfg.why}</Why>
          <div className="mt-3 flex gap-3">
            <button onClick={() => { setType(null); setSel({}); }} className={`h-[68px] w-[160px] rounded-2xl border-2 text-[18px] ${T.btn}`}>
              ← 換事件
            </button>
            <button
              disabled={!complete}
              onClick={() => {
                const r = evaluate();
                const detail = cfg.groups.map((g) => sel[g.k]).join("・");
                onNote(
                  `${cfg.label}：${detail}${r.flags.length ? ` ⚠ ${r.flags.map((f) => f.text).join("、")}` : ""}`,
                  r.flags.some((f) => f.level === "red") ? "red" : r.flags.length ? "amber" : undefined,
                );
                setDone(r);
              }}
              className="h-[68px] flex-1 rounded-2xl bg-orange-500 text-[20px] font-semibold text-white disabled:opacity-35"
            >
              {complete ? "儲存並寫回 HIS" : "請完成每一項選擇"}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

/* ───────── 共用 ───────── */

function Result({
  T,
  flags,
  tips,
  actions,
  onAssess,
  onNotify,
  onDone,
}: {
  T: Theme;
  flags: Flag[];
  tips: string[];
  actions: Action[];
  onAssess: () => void;
  onNotify: () => void;
  onDone: () => void;
}) {
  const red = flags.some((f) => f.level === "red");
  const [ran, setRan] = useState<string[]>([]);
  return (
    <div>
      <div className={`rounded-2xl px-5 py-4 ${red ? "bg-red-600 text-white" : flags.length ? "bg-orange-500 text-white" : "bg-emerald-600 text-white"}`}>
        <div className="text-[24px] font-bold">{red ? "需要立即處理" : flags.length ? "需要注意" : "已記錄，無異常"}</div>
        <div className="mt-1 flex flex-wrap gap-2">
          {flags.map((f) => (
            <span key={f.text} className="rounded-lg bg-black/20 px-2.5 py-1 text-[17px]">
              {f.text}
            </span>
          ))}
        </div>
      </div>
      {tips.length > 0 && (
        <ul className={`mt-3 space-y-1 text-[17px] ${T.text}`}>
          {tips.map((t) => (
            <li key={t}>• {t}</li>
          ))}
        </ul>
      )}
      {actions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {actions.map((a) => (
            <button
              key={a.label}
              disabled={ran.includes(a.label)}
              onClick={() => {
                a.run();
                setRan([...ran, a.label]);
              }}
              className={`h-[60px] rounded-xl border-2 px-4 text-[17px] font-medium disabled:opacity-40 ${T.btn}`}
            >
              {ran.includes(a.label) ? "✓ " : ""}
              {a.label}
            </button>
          ))}
        </div>
      )}
      <div className="mt-4 flex gap-3">
        {red && (
          <button onClick={() => { onDone(); onAssess(); }} className="h-[72px] flex-1 rounded-2xl bg-red-600 text-[20px] font-semibold text-white">
            🚨 開啟緊急處置／通知醫師
          </button>
        )}
        {flags.length > 0 && (
          <button onClick={onNotify} className={`h-[72px] flex-1 rounded-2xl border-2 text-[18px] font-medium ${T.btn}`}>
            推播值班醫師（非緊急訊息）
          </button>
        )}
        <button onClick={onDone} className={`h-[72px] w-[200px] rounded-2xl text-[19px] font-semibold ${T.primary}`}>
          完成
        </button>
      </div>
    </div>
  );
}

function Modal({ T, title, sub, onClose, children }: { T: Theme; title: string; sub: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50">
      <div className={`w-[1180px] rounded-3xl border-2 p-7 shadow-2xl ${T.overlay}`}>
        <div className="mb-4 flex items-start gap-4">
          <div className="flex-1">
            <div className={`text-[26px] font-semibold ${T.strong}`}>{title}</div>
            <div className={`text-[15px] ${T.sub}`}>{sub}</div>
          </div>
          <button onClick={onClose} className={`h-[56px] rounded-xl border-2 px-5 text-[17px] ${T.btn}`}>
            關閉
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Stepper({
  T,
  label,
  v,
  set,
  step,
  min,
  max,
  fmt = (x: number) => String(x),
  warn,
}: {
  T: Theme;
  label: string;
  v: number;
  set: (n: number) => void;
  step: number;
  min: number;
  max: number;
  fmt?: (x: number) => string;
  warn?: boolean;
}) {
  const clamp = (n: number) => Math.round(Math.min(max, Math.max(min, n)) * 10) / 10;
  return (
    <div className={`flex items-center gap-2 rounded-xl px-3 py-2 ${T.chip}`}>
      <div className="w-[88px] text-[15px]">{label}</div>
      <button onClick={() => set(clamp(v - step))} className={`h-[60px] w-[60px] rounded-xl border-2 text-[28px] ${T.btn}`}>
        −
      </button>
      <span className={`flex-1 text-center font-mono text-[32px] ${warn ? "text-red-600" : T.strong}`}>{fmt(v)}</span>
      <button onClick={() => set(clamp(v + step))} className={`h-[60px] w-[60px] rounded-xl border-2 text-[28px] ${T.btn}`}>
        ＋
      </button>
    </div>
  );
}

function Opt({ T, on, onClick, children, danger }: { T: Theme; on: boolean; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`h-[56px] rounded-xl border-2 px-4 text-[17px] ${
        on ? (danger ? "border-red-600 bg-red-600 text-white" : "border-sky-600 bg-sky-600 text-white") : danger ? "border-red-300 text-red-700" : T.btn
      }`}
    >
      {children}
    </button>
  );
}

function FlagChip({ f }: { f: Flag }) {
  return (
    <span className={`rounded-lg px-2.5 py-1 text-[16px] font-medium ${f.level === "red" ? "bg-red-600 text-white" : "bg-orange-500/20 text-orange-800"}`}>
      {f.text}
    </span>
  );
}

function Why({ T, children }: { T: Theme; children: React.ReactNode }) {
  return (
    <div className={`mt-3 rounded-xl px-4 py-2.5 text-[15px] leading-relaxed ${T.chip}`}>
      <b>為什麼要記錄：</b>
      {children}
    </div>
  );
}
