"use client";

import { useEffect, useRef, useState } from "react";
import { bedLight, clockAt, ESC_DOCTOR_S, ESC_LEADER_S, mmss, useDevice, type Light } from "../device";
import { useHold } from "../useHold";
import { theme, type Theme } from "./theme";
import NursingPanel, { type NoteEntry } from "./Nursing";
import ShiftDialog from "./Shift";

import { BEDS0, NOTES0, type Bed, type Med, type MedStatus } from "@/lib/ward";
export type { Bed, Med };

const ROOMS = [
  { no: "801", type: "雙人房", beds: ["801-1", "801-2"] },
  { no: "802", type: "雙人房", beds: ["802-1", "802-2"] },
  { no: "803", type: "單人房（隔離）", beds: ["803-1"] },
  { no: "805", type: "三人房", beds: ["805-1", "805-2", "805-3"] },
];

/** 以示意日期 2026-11-30 計算年齡 */
const TODAY = [2026, 11, 30];
const ageOf = (dob: string) => {
  const [y, m, dd] = dob.split("-").map(Number);
  return TODAY[0] - y - (TODAY[1] < m || (TODAY[1] === m && TODAY[2] < dd) ? 1 : 0);
};
const fmtDob = (dob: string) => dob.replaceAll("-", "/");

/** 同病區同名同姓（或同音）配對：以出生年月日區分 */
const SAME_NAME: Record<string, string> = { "801-1": "805-2", "805-2": "801-1" };

/** 非給藥的護理排程 */
const TASKS = [
  { bed: "805-1", time: "14:15", label: "翻身擺位" },
  { bed: "801-1", time: "14:20", label: "穿刺點檢查" },
  { bed: "803-1", time: "14:30", label: "血液培養第二套" },
  { bed: "802-1", time: "15:00", label: "血糖監測" },
];

/** 藥物－疾病禁忌規則（實務上由院方藥劑部於 HIS 維護，本機只負責顯示與攔截） */
type Rule = { cond: string; match: RegExp; level: "contra" | "caution"; why: string; checks: string[] };
const RULES: Rule[] = [
  { cond: "G6PD 缺乏症（蠶豆症）", match: /TMP-SMX|Sulfamethoxazole|Nitrofurantoin|Primaquine|Dapsone|Rasburicase|Methylene/i, level: "contra", why: "可能誘發急性溶血", checks: [] },
  { cond: "先天性長 QT 症候群", match: /Ondansetron|Haloperidol|Azithromycin|Levofloxacin|Amiodarone/i, level: "contra", why: "延長 QT 間期，可能誘發致命性心律不整（TdP）", checks: [] },
  { cond: "慢性腎病 第 4 期", match: /Digoxin|Enoxaparin|Gentamicin|Vancomycin/i, level: "caution", why: "經腎臟排除，容易蓄積中毒", checks: ["已確認今日 eGFR 與劑量調整", "已確認最近一次血中濃度"] },
  { cond: "消化道出血病史", match: /Clopidogrel|Aspirin|Heparin|Enoxaparin|Ibuprofen/i, level: "caution", why: "出血風險上升", checks: ["已確認併用 PPI 保護胃", "已評估有無黑便／吐血徵象"] },
  { cond: "肝硬化 Child-Pugh B", match: /Acetaminophen/i, level: "caution", why: "肝毒性風險，每日總量需 ≤ 2 g", checks: ["已確認今日累計劑量 ≤ 2 g"] },
];
const rulesFor = (b: Bed, m: Med) => RULES.filter((r) => b.conds?.includes(r.cond) && r.match.test(m.drug));
const isCongenital = (c: string) => /先天|G6PD/.test(c);

const HOLD_REASONS = ["病人外出檢查", "禁食 NPO", "病人拒絕", "醫囑暫停"];
const FALSE_REASONS = ["探頭脫落／接觸不良", "病人活動干擾", "已處置，數值恢復"];

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const LIGHT_CLS: Record<Light, string> = {
  red: "bg-red-500 shadow-[0_0_14px_3px_rgba(239,68,68,0.7)]",
  blue: "bg-blue-500 shadow-[0_0_14px_3px_rgba(59,130,246,0.7)]",
  amber: "bg-amber-400 shadow-[0_0_10px_2px_rgba(251,191,36,0.6)]",
  green: "bg-emerald-500",
};

export default function Clinical() {
  const d = useDevice();
  const T = theme(d.night);
  const [beds, setBeds] = useState(BEDS0);
  const [sel, setSel] = useState("803-1");
  const [view, setView] = useState<"mar" | "notes">("mar");
  const [assess, setAssess] = useState<string | null>(null);
  const [drugAlert, setDrugAlert] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, NoteEntry[]>>(NOTES0);

  // ── 資料庫：開啟時讀取，之後每次變更自動存檔 ──
  const saved = useRef<Record<string, string>>({});
  const ready = useRef(false);
  useEffect(() => {
    let alive = true;
    fetch("/api/ward")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: { beds: Bed[]; notes: Record<string, NoteEntry[]> }) => {
        if (!alive) return;
        saved.current = Object.fromEntries(data.beds.map((b) => [b.id, JSON.stringify(b)]));
        ready.current = true;
        setBeds(data.beds);
        setNotes(data.notes);
        d.setSync("saved");
      })
      .catch(() => alive && d.setSync("offline"));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!ready.current || !d.canWrite) return;
    const changed = beds.filter((b) => saved.current[b.id] !== JSON.stringify(b));
    if (!changed.length) return;
    const t = setTimeout(() => {
      d.setSync("saving");
      Promise.all(
        changed.map((b) =>
          fetch(`/api/beds/${b.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            saved.current[b.id] = JSON.stringify(b);
          }),
        ),
      )
        .then(() => d.setSync("saved"))
        .catch(() => d.setSync("offline"));
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beds]);

  const bed = beds.find((b) => b.id === sel)!;
  const selRoom = ROOMS.find((r) => r.beds.includes(sel))!;
  const nowMin = toMin(d.clock);

  const patchMed = (bedId: string, medId: string, p: Partial<Med>) =>
    setBeds((bs) => bs.map((b) => (b.id !== bedId ? b : { ...b, meds: b.meds.map((m) => (m.id === medId ? { ...m, ...p } : m)) })));

  const giveMed = (bedId: string, m: Med) => {
    patchMed(bedId, m.id, { status: "done", by: `${d.nurse.id}${m.verifier ? `＋${m.verifier.split(" ")[0]}` : ""} ${d.clock}` });
    d.log(`${bedId} 床給藥確認：${m.drug} ${m.dose} ${m.route}${m.verifier ? `（雙人核對：${m.verifier}）` : ""}，已寫回 HIS`, "green");
  };

  const addNote = (m: string, tone?: NoteEntry["tone"]) => {
    const entry = { t: d.clock, m: `${m} · ${d.nurse.id}`, tone };
    setNotes((n) => ({ ...n, [sel]: [entry, ...(n[sel] ?? [])] }));
    if (!d.canWrite) return; // 訪客：只在畫面上顯示，不寫入資料庫
    d.setSync("saving");
    fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bed: sel, ...entry, nurse: d.nurse.id }),
    })
      .then((r) => d.setSync(r.ok ? "saved" : "offline"))
      .catch(() => d.setSync("offline"));
    d.log(`${sel} 床護理紀錄：${m}`, tone === "red" ? "red" : tone === "amber" ? "amber" : undefined);
  };

  // 接下來 30 分鐘待辦（含逾時）
  type Todo = { key: string; bed: string; time: string; label: string; late: boolean; kind: "med" | "task" };
  const todos: Todo[] = [];
  for (const b of beds)
    for (const m of b.meds)
      if (m.status === "overdue" || (m.status === "due" && toMin(m.time) <= nowMin + 30))
        todos.push({ key: m.id, bed: b.id, time: m.time, label: m.drug, late: m.status === "overdue" || toMin(m.time) < nowMin - 30, kind: "med" });
  for (const t of TASKS)
    if (toMin(t.time) <= nowMin + 30) todos.push({ key: t.bed + t.time, bed: t.bed, time: t.time, label: t.label, late: toMin(t.time) < nowMin - 30, kind: "task" });
  for (const r of d.reassess)
    if (r.due <= d.elapsed + 30 * 60)
      todos.push({ key: `re${r.id}`, bed: r.bed, time: clockAt(r.due), label: r.label, late: r.due < d.elapsed, kind: "task" });
  todos.sort((a, b) => Number(b.late) - Number(a.late) || toMin(a.time) - toMin(b.time));

  const summaryFor = (b: Bed) => {
    const a = d.alarm?.bed === b.id ? d.alarm.msg : "護理師評估病況惡化";
    return `I：${b.id} 床 ${b.name}（${fmtDob(b.dob)}，${ageOf(b.dob)} 歲${b.sex}${b.ids?.includes("未成年") ? "，未成年" : ""}${b.dnr ? "，DNR" : ""}）｜S：${a}｜B：${b.dx}，過敏 ${b.allergy}｜A：HR ${b.hr}、SpO₂ ${b.spo2}、BP ${b.bp}、RR ${b.rr}、T ${b.temp}｜R：請醫師立即到床邊`;
  };

  return (
    <div className={`relative flex h-full flex-col ${T.bg} transition-colors duration-700`}>
      {d.alarm && <AlarmBanner onAssess={(b) => { setSel(b); setAssess(b); }} />}

      {/* 接下來 30 分鐘 */}
      <div className={`flex h-[68px] shrink-0 items-center gap-3 border-b px-5 ${T.divider}`}>
        <span className={`shrink-0 text-[17px] font-semibold ${T.strong}`}>接下來 30 分鐘</span>
        <span className={`shrink-0 rounded-md px-2 py-0.5 text-[14px] ${T.chip}`}>{todos.length} 項</span>
        <div className="flex min-w-0 flex-1 gap-2 overflow-hidden">
          {todos.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setSel(t.bed);
                setView(t.kind === "med" ? "mar" : "notes");
              }}
              className={`flex h-[48px] shrink-0 items-center gap-2 rounded-xl border px-3 text-[16px] ${
                t.late ? "border-red-400 bg-red-500/10 text-red-600" : `${T.btn}`
              }`}
            >
              <span className="font-mono">{t.time}</span>
              <span className="font-semibold">{t.bed}</span>
              <span className="max-w-[170px] truncate">{t.label}</span>
            </button>
          ))}
        </div>
        <span
          className={`shrink-0 rounded-lg px-3 py-1 text-[13px] leading-tight ${T.chip}`}
          title="MedTouch-215 是執行醫院 HIS／NIS 與 eMAR 的終端一體機；生命徵象由中央監視系統經 HL7 拋轉，本機不接 ECG 導線、不屬生理監視器"
        >
          NIS／eMAR 終端
          <br />
          生命徵象：HL7 拋轉 · 非監視器
        </span>
      </div>

      <div className="flex min-h-0 flex-1 gap-5 p-5">
        {/* 病床總覽：依房號分組 */}
        <div className="grid w-[1080px] shrink-0 grid-cols-4 grid-rows-2 gap-4">
          {ROOMS.map((room) => (
            <div
              key={room.no}
              className={`flex flex-col rounded-2xl border-2 border-dashed p-2 ${T.divider}`}
              style={{ gridColumn: `span ${room.beds.length}` }}
            >
              <div className="flex items-baseline gap-2 px-2 pb-2">
                <span className={`font-mono text-[22px] font-semibold ${T.strong}`}>{room.no}</span>
                <span className={`text-[15px] ${T.sub}`}>{room.type}</span>
              </div>
              <div className="grid min-h-0 flex-1 gap-3" style={{ gridTemplateColumns: `repeat(${room.beds.length}, minmax(0, 1fr))` }}>
                {room.beds.map((id) => {
                  const b = beds.find((x) => x.id === id)!;
                  const isAlarm = d.alarm?.bed === b.id;
                  const hi = d.alarm?.level === "high";
                  const due = b.meds.filter((m) => m.status === "due").length;
                  const over = b.meds.filter((m) => m.status === "overdue").length;
                  const light = bedLight(d, b.id, over > 0);
                  const spo2 = isAlarm && hi ? 84 : b.spo2;
                  const hr = isAlarm && !hi ? 124 : b.hr;
                  return (
                    <button
                      key={b.id}
                      onClick={() => setSel(b.id)}
                      className={`relative flex flex-col rounded-2xl border-2 p-3 text-left transition ${T.card} ${T.cardHover} ${
                        isAlarm && !d.alarm?.handler
                          ? hi
                            ? "alarm-flash border-red-500"
                            : "border-amber-400"
                          : d.page?.bed === b.id
                            ? "border-blue-500"
                            : sel === b.id
                              ? T.sel
                              : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`h-[18px] w-[18px] shrink-0 rounded-full ${LIGHT_CLS[light]} ${d.night ? "opacity-70" : ""}`} />
                        <span className={`font-mono text-[22px] font-semibold ${T.strong}`}>{b.id}</span>
                        <span className={`ml-auto text-[18px] ${T.text}`}>{b.name}</span>
                      </div>
                      <div className={`mt-0.5 font-mono text-[14px] ${T.text}`}>
                        {fmtDob(b.dob)} · {ageOf(b.dob)} 歲
                      </div>
                      <div className={`truncate text-[14px] ${T.sub}`}>{b.dx}</div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {b.ids?.includes("未成年") && <Chip c="bg-pink-500/15 text-pink-600">未成年</Chip>}
                        {b.dnr && <Chip c="bg-slate-800 text-white">DNR</Chip>}
                        {(() => {
                          const pend = b.meds.filter((m) => (m.status === "due" || m.status === "overdue") && !m.override && !m.ack).flatMap((m) => rulesFor(b, m));
                          if (pend.some((r) => r.level === "contra")) return <Chip c="bg-red-600 text-white">⛔ 藥物禁忌</Chip>;
                          if (pend.length) return <Chip c="bg-orange-500/20 text-orange-700">⚠ 用藥注意</Chip>;
                          return null;
                        })()}
                        {b.iso && <Chip c="bg-purple-500/15 text-purple-600">{b.iso}</Chip>}
                        {SAME_NAME[b.id] && <Chip c="bg-orange-500/15 text-orange-600">⚠ 同名同姓</Chip>}
                        {b.from && <Chip c={T.chip}>原 {b.from}</Chip>}
                        {d.call === b.id && <Chip c="bg-amber-400 text-black">🔔 呼叫</Chip>}
                        {d.page?.bed === b.id && <Chip c="bg-blue-600 text-white">已通報醫師</Chip>}
                      </div>
                      <div className="mt-auto grid grid-cols-2 gap-2">
                        <Vital T={T} v={spo2} u="SpO₂ %" warn={spo2 < 88} />
                        <Vital T={T} v={hr} u="HR bpm" warn={hr > 120} />
                      </div>
                      <div className="mt-2 flex gap-1.5">
                        {over > 0 && <span className="rounded-md bg-red-500/15 px-2 py-0.5 text-[13px] font-medium text-red-600">逾時 {over}</span>}
                        {due > 0 && <span className={`rounded-md px-2 py-0.5 text-[13px] ${T.chip}`}>待給藥 {due}</span>}
                        {b.meds.some((m) => m.status === "held") && (
                          <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[13px] font-medium text-amber-700">暫停 {b.meds.filter((m) => m.status === "held").length}</span>
                        )}
                        {over + due === 0 && !b.meds.some((m) => m.status === "held") && <span className={`text-[13px] ${T.sub}`}>本班用藥已完成</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* 病人資料 */}
        <div className={`flex min-w-0 flex-1 flex-col rounded-2xl border ${T.card}`}>
          <div className={`border-b px-6 py-4 ${T.divider}`}>
            <div className="flex items-center gap-3">
              <span className={`font-mono text-[28px] font-semibold ${T.strong}`}>{bed.id} 床</span>
              <span className={`text-[24px] font-semibold ${T.strong}`}>{bed.name}</span>
              <span className={`font-mono text-[17px] ${T.text}`}>
                {fmtDob(bed.dob)}（{ageOf(bed.dob)} 歲）· {bed.sex}
              </span>
              <span className={`rounded-lg px-2 py-0.5 text-[14px] ${T.chip}`}>
                {selRoom.no} {selRoom.type}
              </span>
              {bed.allergy !== "無" && (
                <span className="ml-auto rounded-lg bg-red-600 px-3 py-1 text-[16px] font-semibold text-white">過敏：{bed.allergy}</span>
              )}
            </div>
            <div className={`mt-1 text-[17px] ${T.text}`}>
              {bed.dx}
              {bed.iso && <span className="ml-3 text-purple-600">· {bed.iso}：操作後請擦拭螢幕</span>}
              {bed.from && <span className={`ml-3 ${T.sub}`}>· 10:20 由 {bed.from} 轉入</span>}
            </div>
            {(bed.ids?.length || bed.dnr || bed.conds?.length) && (
              <div className="mt-2 flex flex-wrap gap-2">
                {bed.conds?.map((c) => (
                  <span key={c} className="rounded-lg border border-red-400 bg-red-500/10 px-2.5 py-1 text-[15px] font-medium text-red-700">
                    {isCongenital(c) ? "先天疾病" : "病史"}：{c}
                  </span>
                ))}
                {bed.ids?.map((x) => (
                  <span key={x} className={`rounded-lg px-2.5 py-1 text-[15px] font-medium ${x === "未成年" ? "bg-pink-500/15 text-pink-700" : "bg-teal-500/15 text-teal-700"}`}>
                    {x}
                    {x === "未成年" && "：醫療同意由法定代理人簽署"}
                  </span>
                ))}
                {bed.dnr && <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-[15px] font-medium text-white">DNR 不施行心肺復甦（{fmtDob(bed.dnr)} 簽署）</span>}
              </div>
            )}
            {SAME_NAME[bed.id] && (() => {
              const o = beds.find((b) => b.id === SAME_NAME[bed.id])!;
              return (
                <div className="mt-2 rounded-lg bg-orange-500/15 px-3 py-2 text-[16px] font-medium text-orange-700">
                  ⚠ 同名同姓：{o.id} 床 {o.name}（{fmtDob(o.dob)}，{ageOf(o.dob)} 歲）。請以「姓名＋出生年月日」核對並掃描手圈條碼
                </div>
              );
            })()}
            <div className={`mt-2 flex items-center gap-3 rounded-lg px-3 py-1.5 text-[16px] ${T.chip}`}>
              <span>{bed.ids?.includes("未成年") ? "法定代理人" : "照護者"}</span>
              <span className={`font-semibold ${T.strong}`}>
                {bed.cg.name}（{bed.cg.rel}）
              </span>
              <span className="font-mono">{bed.cg.phone}</span>
              <button
                onClick={() => d.log(`經院內電話撥給 ${bed.id} 床${bed.cg.rel} ${bed.cg.name}（號碼不顯示於畫面）`)}
                className={`ml-auto h-[48px] rounded-lg border-2 px-4 text-[15px] font-medium ${T.btn}`}
              >
                ☎ 撥打
              </button>
            </div>
            <div className={`mt-2 text-[13px] ${T.sub}`}>
              生命徵象來源：床邊生理監視器 → 中央監視系統 → HL7 拋轉至 NIS（本機唯讀顯示，不接導線、不做診斷）
            </div>
            <div className="mt-1 grid grid-cols-5 gap-3">
              {[
                ["HR", bed.hr, "bpm"],
                ["SpO₂", bed.spo2, "%"],
                ["BP", bed.bp, "mmHg"],
                ["RR", bed.rr, "/min"],
                ["T", bed.temp, "°C"],
              ].map(([k, v, u]) => (
                <div key={k as string} className={`rounded-xl px-3 py-2 ${T.chip}`}>
                  <div className="text-[13px]">{k}</div>
                  <div className={`font-mono text-[22px] ${T.strong}`}>
                    {v} <span className="text-[13px] opacity-60">{u}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-3">
              {d.call === bed.id && (
                <button onClick={() => d.answerCall()} className="h-[64px] flex-1 rounded-xl bg-amber-400 text-[19px] font-semibold text-black">
                  🔔 回應呼叫鈴
                </button>
              )}
              <button
                onClick={() => setAssess(bed.id)}
                className="h-[64px] flex-1 rounded-xl border-2 border-red-500 bg-red-500/10 text-[19px] font-semibold text-red-600"
              >
                🚨 病況惡化／緊急處置
              </button>
            </div>
          </div>

          <div className={`flex gap-2 border-b px-6 pt-3 ${T.divider}`}>
            {(
              [
                ["mar", "用藥紀錄（MAR）"],
                ["notes", "護理紀錄"],
              ] as const
            ).map(([id, l]) => (
              <button
                key={id}
                onClick={() => setView(id)}
                className={`h-[56px] rounded-t-xl px-6 text-[19px] font-medium ${view === id ? T.primary : T.text}`}
              >
                {l}
              </button>
            ))}
            <span className={`ml-auto self-center text-[14px] ${T.sub}`}>示意資料，非真實病患</span>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden px-6 py-3">
            {view === "mar" ? (
              <div className="flex flex-col gap-2.5">
                {bed.meds.map((m) => (
                  <MedRow
                    key={m.id}
                    m={m}
                    T={T}
                    rules={rulesFor(bed, m)}
                    onAlert={() => setDrugAlert(m.id)}
                    onGive={() => giveMed(bed.id, m)}
                    onVerify={(who) => {
                      patchMed(bed.id, m.id, { verifier: who });
                      d.log(`${bed.id} 床 ${m.drug}：第二核對人 ${who} 刷卡完成`, "cyan");
                    }}
                    onHold={(r) => {
                      patchMed(bed.id, m.id, { status: "held", held: r });
                      d.log(`${bed.id} 床 ${m.drug} 延遲給藥，原因：${r}`, "amber");
                    }}
                  />
                ))}
              </div>
            ) : (
              <NursingPanel
                T={T}
                bed={bed}
                clock={d.clock}
                notes={notes[sel] ?? []}
                onNote={addNote}
                onVitals={(v) => {
                  setBeds((bs) => bs.map((b) => (b.id === bed.id ? { ...b, ...v } : b)));
                }}
                onHoldMeds={(ids, reason) => {
                  for (const id of ids) patchMed(bed.id, id, { status: "held", held: reason });
                  d.log(`${bed.id} 床暫停給藥（${reason}），已推播值班醫師確認`, "amber");
                }}
                onIsolate={(label) => {
                  setBeds((bs) => bs.map((b) => (b.id === bed.id ? { ...b, iso: label } : b)));
                  d.log(`${bed.id} 床設為${label}，已通知感控`, "amber");
                }}
                onFollowUp={(min, label) => d.addFollowUp(bed.id, min, label)}
                onAssess={() => setAssess(bed.id)}
                onNotifyDoctor={(msg) => d.log(`已推播值班醫師（非緊急）：${msg}`, "blue")}
              />
            )}
          </div>
        </div>
      </div>

      {drugAlert && bed.meds.some((m) => m.id === drugAlert) && (() => {
        const m = bed.meds.find((x) => x.id === drugAlert)!;
        return (
          <DrugAlertDialog
            T={T}
            bed={bed}
            m={m}
            rules={rulesFor(bed, m)}
            onClose={() => setDrugAlert(null)}
            onAck={() => {
              patchMed(bed.id, m.id, { ack: true });
              d.log(`${bed.id} 床 ${m.drug}：用藥注意事項已逐項確認 · ${d.nurse.id}`, "amber");
              setDrugAlert(null);
            }}
            onOverride={(why) => {
              patchMed(bed.id, m.id, { override: `王志明醫師（${why}）` });
              d.log(`${bed.id} 床 ${m.drug}：禁忌經 王志明醫師 刷卡覆核放行，原因：${why}`, "red");
              setDrugAlert(null);
            }}
            onStop={() => {
              patchMed(bed.id, m.id, { status: "held", held: "藥物禁忌，待醫師重新開立" });
              d.log(`${bed.id} 床 ${m.drug} 因「${rulesFor(bed, m).map((r) => r.cond).join("、")}」暫停給藥，已推播通知值班醫師重新評估醫囑`, "red");
              setDrugAlert(null);
            }}
          />
        );
      })()}

      {d.shiftOpen && <ShiftDialog T={T} beds={beds} notes={notes} rulesFor={rulesFor} />}

      {assess && (
        <AssessDialog
          T={T}
          bed={beds.find((b) => b.id === assess)!}
          summary={summaryFor(beds.find((b) => b.id === assess)!)}
          onClose={() => setAssess(null)}
        />
      )}
    </div>
  );
}

function Chip({ children, c }: { children: React.ReactNode; c: string }) {
  return <span className={`rounded-md px-1.5 py-0.5 text-[13px] font-medium ${c}`}>{children}</span>;
}

function Vital({ T, v, u, warn }: { T: Theme; v: number; u: string; warn: boolean }) {
  return (
    <div>
      <div className={`font-mono text-[42px] leading-none ${warn ? T.warn : T.num}`}>{v}</div>
      <div className={`mt-1 text-[13px] ${T.sub}`}>{u}</div>
    </div>
  );
}

const STATUS: Record<MedStatus, { l: string; c: string }> = {
  done: { l: "已給藥", c: "bg-emerald-500/15 text-emerald-600" },
  due: { l: "待給藥", c: "bg-sky-500/15 text-sky-600" },
  overdue: { l: "逾時", c: "bg-red-500/15 text-red-600" },
  running: { l: "輸注中", c: "bg-violet-500/15 text-violet-500" },
  sched: { l: "預定", c: "bg-slate-500/10 text-slate-500" },
  held: { l: "延遲", c: "bg-amber-500/15 text-amber-600" },
};

function MedRow({
  m,
  T,
  onGive,
  onVerify,
  onHold,
  rules,
  onAlert,
}: {
  m: Med;
  T: Theme;
  onGive: () => void;
  onVerify: (who: string) => void;
  onHold: (r: string) => void;
  rules: Rule[];
  onAlert: () => void;
}) {
  const d = useDevice();
  const hold = useHold(1000, onGive);
  const [scan, setScan] = useState(false);
  const [reason, setReason] = useState(false);
  const can = m.status === "due" || m.status === "overdue";
  const contra = rules.some((r) => r.level === "contra");
  const needAlert = can && rules.length > 0 && !(contra ? m.override : m.ack || m.override);
  const needVerify = can && m.high && !m.verifier;

  return (
    <div className={`rounded-xl border px-4 py-2.5 ${rules.length && can ? (contra ? "border-2 border-red-500" : "border-2 border-orange-400") : m.high ? "border-red-300" : T.divider}`}>
      <div className="flex items-center gap-3">
        <span className={`w-[68px] font-mono text-[21px] ${m.status === "overdue" ? "text-red-500" : T.strong}`}>{m.time}</span>
        <div className="min-w-0 flex-1">
          <div className={`flex items-center gap-2 truncate text-[20px] font-semibold ${T.strong}`}>
            {m.drug}
            {m.high && <span className="rounded bg-red-600 px-1.5 text-[12px] font-semibold text-white">高警訊</span>}
            {rules.length > 0 && (
              <span className={`rounded px-1.5 text-[12px] font-semibold ${contra ? "bg-black text-red-300" : "bg-orange-500 text-white"}`}>
                {contra ? "⛔ 禁忌" : "⚠ 注意"}：{rules.map((r) => r.cond).join("、")}
              </span>
            )}
          </div>
          <div className={`truncate text-[15px] ${T.sub}`}>
            {m.dose} · {m.route}
            {m.by && ` · ${m.by}`}
            {m.held && ` · 原因：${m.held}`}
            {m.verifier && can && ` · 已核對：${m.verifier}`}
            {m.override && ` · 覆核：${m.override}`}
            {m.ack && !m.override && can && " · 注意事項已確認"}
          </div>
        </div>
        <span className={`rounded-lg px-2.5 py-1 text-[14px] font-medium ${STATUS[m.status].c}`}>{STATUS[m.status].l}</span>
        {m.status === "overdue" && (
          <button onClick={() => setReason(!reason)} className={`h-[56px] rounded-xl border-2 px-3 text-[15px] ${T.btn}`}>
            延遲原因
          </button>
        )}
        {needAlert ? (
          <button
            onClick={onAlert}
            className={`h-[64px] w-[190px] rounded-xl text-[17px] font-semibold ${contra ? "bg-black text-red-300 ring-2 ring-red-500" : "bg-orange-500 text-white"}`}
          >
            {contra ? "⛔ 禁止給藥" : "⚠ 查看警示"}
          </button>
        ) : needVerify ? (
          <button onClick={() => setScan(true)} className="h-[64px] w-[190px] rounded-xl bg-red-600 text-[17px] font-semibold text-white">
            雙人核對
          </button>
        ) : can ? (
          <button
            onPointerDown={() => hold.begin()}
            onPointerUp={() => {
              if (hold.cancel()) d.log("「給藥確認」需長按 1 秒，短按不生效（防誤觸）");
            }}
            onPointerLeave={() => hold.cancel()}
            className={`relative h-[64px] w-[190px] overflow-hidden rounded-xl text-[18px] font-semibold ${T.primary}`}
          >
            <span className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${hold.p * 100}%` }} />
            <span className="relative">長按確認給藥</span>
          </button>
        ) : (
          <div className="w-[190px]" />
        )}
      </div>
      {reason && m.status === "overdue" && (
        <div className="mt-2 flex gap-2">
          {HOLD_REASONS.map((r) => (
            <button
              key={r}
              onClick={() => {
                onHold(r);
                setReason(false);
              }}
              className={`h-[52px] flex-1 rounded-lg border text-[15px] ${T.btn}`}
            >
              {r}
            </button>
          ))}
        </div>
      )}
      {scan && needVerify && (
        <div className="mt-2 flex items-center gap-3 rounded-lg bg-red-500/10 px-3 py-2 text-[15px] text-red-700">
          <span className="flex-1">高警訊藥品：請第二位護理師在側邊 RFID 讀卡器刷員工證（中途離開，回來可從此步驟繼續）</span>
          <button
            onClick={() => {
              onVerify("N1047 林護理師");
              setScan(false);
            }}
            className="h-[48px] rounded-lg border border-fuchsia-400 bg-fuchsia-500/10 px-3 text-[14px] text-fuchsia-700"
          >
            （DEMO）N1047 刷卡
          </button>
        </div>
      )}
    </div>
  );
}

function AlarmBanner({ onAssess }: { onAssess: (bed: string) => void }) {
  const d = useDevice();
  const a = d.alarm!;
  const hold = useHold(1000, () => {
    d.takeAlarm();
    onAssess(a.bed);
  });
  const hi = a.level === "high";
  const dt = d.elapsed - a.at;

  if (a.handler)
    return (
      <div className="flex h-[88px] shrink-0 items-center gap-5 bg-amber-300 px-6 text-black">
        <span className="text-[30px]">◐</span>
        <div className="flex-1">
          <div className="text-[23px] font-semibold">
            {a.bed} 床 · 處理中：{a.handler} · {mmss(dt)}
          </div>
          <div className="text-[17px] opacity-80">{a.msg} · 警報音已停止、不再升級；其他人不必重複前往</div>
        </div>
        <button onClick={() => onAssess(a.bed)} className="h-[64px] w-[240px] rounded-2xl bg-black text-[20px] font-semibold text-amber-200">
          評估病人狀況
        </button>
      </div>
    );

  return (
    <div className={`flex h-[96px] shrink-0 items-center gap-5 px-6 ${hi ? "bg-red-600 text-white" : "bg-amber-400 text-black"}`}>
      <span className="text-[36px]">{hi ? "▲" : "●"}</span>
      <div className="flex-1">
        <div className="text-[25px] font-semibold">
          {hi ? "高優先" : "中優先"}警報 · {a.bed} 床 · {a.msg}
        </div>
        <div className="mt-1 flex items-center gap-3 text-[16px] opacity-95">
          <span className="font-mono">已響 {mmss(dt)}</span>
          <Step on={dt >= ESC_LEADER_S}>2:00 推播組長</Step>
          {hi && <Step on={dt >= ESC_DOCTOR_S}>4:00 自動撥值班醫師</Step>}
        </div>
      </div>
      <button
        onPointerDown={() => hold.begin()}
        onPointerUp={() => {
          if (hold.cancel()) d.log("接手警報需長按 1 秒，短按不生效");
        }}
        onPointerLeave={() => hold.cancel()}
        className={`relative h-[88px] w-[300px] overflow-hidden rounded-2xl border-4 text-[21px] font-semibold ${
          hi ? "border-white/80 bg-red-800" : "border-black/50 bg-amber-200"
        }`}
      >
        <span className="absolute inset-y-0 left-0 bg-white/40" style={{ width: `${hold.p * 100}%` }} />
        <span className="relative">長按 1 秒：我來處理</span>
      </button>
    </div>
  );
}

function Step({ on, children }: { on: boolean; children: React.ReactNode }) {
  return <span className={`rounded-md px-2 py-0.5 ${on ? "bg-black/40 font-semibold" : "bg-black/15 opacity-80"}`}>{on ? "✓ " : ""}{children}</span>;
}

function AssessDialog({ T, bed, summary, onClose }: { T: Theme; bed: Bed; summary: string; onClose: () => void }) {
  const d = useDevice();
  const alarmHere = d.alarm?.bed === bed.id;
  const [falseOpen, setFalseOpen] = useState(false);
  const [dup, setDup] = useState(false);
  const page = useHold(1000, () => {
    if (d.requestPage(bed.id, summary) === "dup") setDup(true);
    else onClose();
  });
  const force = useHold(2000, () => {
    d.requestPage(bed.id, summary, { force: true });
    onClose();
  });
  const code = useHold(bed.dnr ? 3000 : 2000, () => {
    d.codeBlue(bed.id, summary);
    onClose();
  });
  const last = d.lastPaged[bed.id];

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50">
      <div className={`w-[1100px] rounded-3xl border-2 p-7 shadow-2xl ${T.overlay}`}>
        <div className="flex items-center gap-3">
          <span className={`font-mono text-[30px] font-semibold ${T.strong}`}>{bed.id} 床</span>
          <span className={`text-[26px] font-semibold ${T.strong}`}>{bed.name}</span>
          <span className={`text-[20px] ${T.sub}`}>確認病人狀況</span>
          <button onClick={onClose} className={`ml-auto h-[56px] rounded-xl border-2 px-5 text-[17px] ${T.btn}`}>
            返回{alarmHere ? "（保持處理中）" : ""}
          </button>
        </div>
        <div className={`mt-3 rounded-xl px-4 py-3 text-[16px] leading-relaxed ${T.chip}`}>{summary}</div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          {alarmHere && (
            <>
              <button onClick={() => setFalseOpen(!falseOpen)} className={`h-[96px] rounded-2xl border-2 text-[22px] font-semibold ${T.btn}`}>
                誤報／已排除
                <span className={`block text-[15px] font-normal ${T.sub}`}>選擇原因後結案</span>
              </button>
              <button
                onClick={() => {
                  d.resolveAlarm("狀況穩定，持續觀察", true);
                  onClose();
                }}
                className={`h-[96px] rounded-2xl border-2 text-[22px] font-semibold ${T.btn}`}
              >
                穩定，持續觀察
                <span className={`block text-[15px] font-normal ${T.sub}`}>自動排 15 分鐘後再評估</span>
              </button>
            </>
          )}
          {falseOpen && (
            <div className="col-span-2 flex gap-3">
              {FALSE_REASONS.map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    d.resolveAlarm(`誤報／已排除（${r}）`);
                    onClose();
                  }}
                  className={`h-[64px] flex-1 rounded-xl border-2 text-[18px] ${T.btn}`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
          <button
            onPointerDown={() => page.begin()}
            onPointerUp={() => {
              if (page.cancel()) d.log("緊急通報需長按 1 秒（防誤撥）");
            }}
            onPointerLeave={() => page.cancel()}
            className="relative h-[120px] overflow-hidden rounded-2xl bg-red-600 text-[24px] font-semibold text-white"
          >
            <span className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${page.p * 100}%` }} />
            <span className="relative">
              緊急：通知值班醫師
              <span className="block text-[15px] font-normal opacity-90">長按 1 秒 · 推播中央主機＋醫師手機＋自動撥號</span>
            </span>
          </button>
          <button
            onPointerDown={() => code.begin()}
            onPointerUp={() => {
              if (code.cancel()) d.log(bed.dnr ? "此病人已簽 DNR：Code Blue 需長按 3 秒確認" : "Code Blue 需長按 2 秒");
            }}
            onPointerLeave={() => code.cancel()}
            className="relative h-[120px] overflow-hidden rounded-2xl border-4 border-red-600 bg-black text-[24px] font-semibold text-red-400"
          >
            <span className="absolute inset-y-0 left-0 bg-red-600/40" style={{ width: `${code.p * 100}%` }} />
            <span className="relative">
              CODE BLUE 急救
              <span className="block text-[15px] font-normal opacity-90">
                {bed.dnr ? `⚠ 已簽 DNR（${fmtDob(bed.dnr)}）· 請確認後長按 3 秒` : "長按 2 秒 · 心跳停止／呼吸停止，立即全院廣播"}
              </span>
            </span>
          </button>
        </div>

        {dup && (
          <div className="mt-4 flex items-center gap-4 rounded-xl bg-blue-500/10 px-4 py-3 text-[17px] text-blue-700">
            <span className="flex-1">
              {d.page ? `目前已有進行中的通報（${d.page.bed} 床）。` : `${bed.id} 床於 ${last !== undefined ? clockAt(last) : ""} 已通報過醫師（10 分鐘內）。`}
              為避免重複撥號，確定要再次通報請長按 2 秒。
            </span>
            {!d.page && (
              <button
                onPointerDown={() => force.begin()}
                onPointerUp={() => force.cancel()}
                onPointerLeave={() => force.cancel()}
                className="relative h-[64px] w-[220px] overflow-hidden rounded-xl bg-blue-700 text-[17px] font-semibold text-white"
              >
                <span className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${force.p * 100}%` }} />
                <span className="relative">長按 2 秒再次通報</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const OVERRIDE_REASONS = ["無替代藥物，效益大於風險", "已安排監測（心電圖／血色素）", "依會診建議"];

function DrugAlertDialog({
  T,
  bed,
  m,
  rules,
  onClose,
  onAck,
  onOverride,
  onStop,
}: {
  T: Theme;
  bed: Bed;
  m: Med;
  rules: Rule[];
  onClose: () => void;
  onAck: () => void;
  onOverride: (why: string) => void;
  onStop: () => void;
}) {
  const contra = rules.some((r) => r.level === "contra");
  const checks = rules.flatMap((r) => r.checks);
  const [ok, setOk] = useState<boolean[]>(checks.map(() => false));
  const [doc, setDoc] = useState(false);
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55">
      <div className={`w-[1000px] overflow-hidden rounded-3xl border-2 shadow-2xl ${T.overlay}`}>
        <div className={`px-7 py-5 ${contra ? "bg-red-700 text-white" : "bg-orange-500 text-white"}`}>
          <div className="text-[16px] opacity-90">
            {bed.id} 床 {bed.name}（{fmtDob(bed.dob)}）· {m.drug} {m.dose} {m.route}
          </div>
          <div className="mt-1 text-[30px] font-bold">{contra ? "⛔ 藥物禁忌：系統已攔截給藥" : "⚠ 用藥注意：請確認後再給藥"}</div>
        </div>
        <div className="space-y-3 px-7 py-5">
          {rules.map((r) => (
            <div key={r.cond} className={`rounded-xl px-4 py-3 text-[19px] ${T.chip}`}>
              <b className={T.strong}>
                {isCongenital(r.cond) ? "先天疾病" : "病史"}「{r.cond}」
              </b>
              ：{m.drug} {r.why}。
            </div>
          ))}

          {!contra && (
            <div className="space-y-2">
              {checks.map((c, i) => (
                <label key={c} className={`flex h-[56px] cursor-pointer items-center gap-3 rounded-xl border-2 px-4 text-[18px] ${T.btn}`}>
                  <input
                    type="checkbox"
                    checked={ok[i]}
                    onChange={(e) => setOk(ok.map((v, k) => (k === i ? e.target.checked : v)))}
                    className="h-6 w-6 accent-orange-500"
                  />
                  {c}
                </label>
              ))}
            </div>
          )}

          {contra && doc && (
            <div className="rounded-xl border-2 border-red-300 px-4 py-3">
              <div className={`text-[16px] ${T.text}`}>醫師已在側邊 RFID 刷卡：王志明 醫師（值班）。請選擇放行原因（將記錄於病歷並通知藥劑部）：</div>
              <div className="mt-2 flex gap-2">
                {OVERRIDE_REASONS.map((r) => (
                  <button key={r} onClick={() => onOverride(r)} className={`h-[60px] flex-1 rounded-xl border-2 text-[16px] ${T.btn}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-3 px-7 pb-6">
          {contra ? (
            <>
              <button onClick={onStop} className="h-[80px] flex-[2] rounded-2xl bg-red-700 text-[21px] font-semibold text-white">
                暫停給藥，通知醫師重新開立（建議）
              </button>
              {!doc && (
                <button onClick={() => setDoc(true)} className="h-[80px] flex-1 rounded-2xl border-2 border-fuchsia-400 bg-fuchsia-500/10 text-[16px] text-fuchsia-700">
                  （DEMO）醫師刷卡覆核
                </button>
              )}
            </>
          ) : (
            <button
              disabled={!ok.every(Boolean)}
              onClick={onAck}
              className="h-[72px] flex-[2] rounded-2xl bg-orange-500 text-[20px] font-semibold text-white disabled:opacity-35"
            >
              {ok.every(Boolean) ? "已逐項確認，繼續給藥" : `請逐項勾選（${ok.filter(Boolean).length}/${checks.length}）`}
            </button>
          )}
          <button onClick={onClose} className={`h-[72px] flex-1 rounded-2xl border-2 text-[18px] ${T.btn}`}>
            返回
          </button>
        </div>
      </div>
    </div>
  );
}
