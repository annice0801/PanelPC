"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export type Alarm = {
  bed: string;
  level: "high" | "medium";
  msg: string;
  at: number; // 發生時間（秒）
  handler: string | null; // 誰已接手處理
  esc: 0 | 1 | 2; // 0 = 床旁＋中央主機、1 = 已推播組長、2 = 已自動撥值班醫師
};

/** 緊急通報流程 */
export type PageStage =
  | "undo" // 5 秒取消窗（防誤觸）
  | "calling" // 撥值班醫師
  | "backup" // 值班醫師未接 → 二線
  | "rrt" // 二線也未接 → 快速反應小組廣播
  | "answered"
  | "failed" // 電話系統故障
  | "code"; // Code Blue

export type Page = {
  bed: string;
  summary: string; // ISBAR 摘要
  at: number;
  stage: PageStage;
  auto: boolean; // 是否由警報升級自動觸發
  undoUntil: number;
  ringSince: number;
  phoneOk: boolean;
  doctor: { name: string; ext: string };
};

export type DevEvent = { id: number; t: string; m: string; tone?: "red" | "amber" | "green" | "cyan" | "blue" };
export type Nurse = { id: string; name: string };
export const ROSTER: Record<string, Nurse> = {
  N1023: { id: "N1023", name: "陳護理師" },
  N1047: { id: "N1047", name: "林護理師" },
  N1052: { id: "N1052", name: "黃護理師" },
};
export type Sync = "loading" | "saved" | "saving" | "offline";
export type Account = { email: string; name: string; picture: string; canWrite: boolean } | null;
export type Reassess = { id: number; bed: string; due: number; label: string };

/** PRD 參數 */
export const NIGHT_LUX = 20;
export const DAY_LUX = 50;
export const LUX_HOLD_S = 5;
export const CLEAN_S = 30;
export const ESC_LEADER_S = 120; // 未確認 2 分鐘 → 組長
export const ESC_DOCTOR_S = 240; // 未確認 4 分鐘 → 自動撥值班醫師（僅高優先）
export const UNDO_S = 5; // 手動通報取消窗
export const RING_S = 20; // 每位醫師響鈴秒數
export const DUP_S = 600; // 10 分鐘內同床重複通報需二次確認

export const DOCTORS = {
  primary: { name: "王志明 醫師（值班）", ext: "6201" },
  backup: { name: "陳怡君 總醫師（二線）", ext: "6205" },
};
export const LEADER = "林組長 N1002";

const START = 14 * 3600 + 2 * 60;
const pad = (n: number) => String(n).padStart(2, "0");
export const clockAt = (sec: number) => {
  const s = Math.floor(START + sec);
  return `${pad(Math.floor(s / 3600) % 24)}:${pad(Math.floor(s / 60) % 60)}`;
};
export const mmss = (sec: number) => `${Math.floor(sec / 60)}:${pad(Math.floor(sec % 60))}`;

type Ctx = {
  elapsed: number;
  clock: string;
  skip: (sec: number) => void;
  lux: number;
  setLux: (v: number) => void;
  night: boolean;
  nightPending: number | null;
  dayPending: number | null;
  cleaning: boolean;
  cleanLeft: number;
  startClean: (why: string) => void;
  endClean: (why: string) => void;
  alarm: Alarm | null;
  raiseAlarm: (level: Alarm["level"]) => void;
  takeAlarm: () => void;
  resolveAlarm: (how: string, reassess?: boolean) => void;
  call: string | null;
  ringCall: (bed: string) => void;
  answerCall: () => void;
  page: Page | null;
  lastPaged: Record<string, number>;
  requestPage: (bed: string, summary: string, opts?: { force?: boolean }) => "ok" | "dup";
  codeBlue: (bed: string, summary: string) => void;
  cancelPage: () => void;
  demoAnswer: () => void;
  demoNoAnswer: () => void;
  demoPhoneFail: () => void;
  closePage: () => void;
  account: Account;
  accountReady: boolean;
  canWrite: boolean;
  sync: Sync;
  setSync: (s: Sync) => void;
  nurse: Nurse;
  handOver: (to: Nurse, summary: string) => void;
  shiftOpen: boolean;
  setShiftOpen: (v: boolean) => void;
  reassess: Reassess[];
  addFollowUp: (bed: string, minutes: number, label: string) => void;
  events: DevEvent[];
  log: (m: string, tone?: DevEvent["tone"]) => void;
};

const C = createContext<Ctx | null>(null);

export function useDevice() {
  const c = useContext(C);
  if (!c) throw new Error("useDevice must be used inside DeviceProvider");
  return c;
}

export function DeviceProvider({ children }: { children: ReactNode }) {
  const [elapsed, setElapsed] = useState(0);
  const [lux, setLuxS] = useState(320);
  const [night, setNight] = useState(false);
  const [below, setBelow] = useState<number | null>(null);
  const [above, setAbove] = useState<number | null>(null);
  const [cleanUntil, setCleanUntil] = useState<number | null>(null);
  const [alarm, setAlarmS] = useState<Alarm | null>(null);
  const [call, setCall] = useState<string | null>(null);
  const [page, setPageS] = useState<Page | null>(null);
  const [lastPaged, setLastPaged] = useState<Record<string, number>>({});
  const [reassess, setReassess] = useState<Reassess[]>([]);
  const [events, setEvents] = useState<DevEvent[]>([]);
  const [nurse, setNurseS] = useState<Nurse>(ROSTER.N1023);
  const [shiftOpen, setShiftOpen] = useState(false);
  const [sync, setSync] = useState<Sync>("loading");
  const [account, setAccount] = useState<Account>(null);
  const [accountReady, setAccountReady] = useState(false);

  const R = useRef({
    start: 0,
    offset: 0,
    seq: 0,
    night: false,
    below: null as number | null,
    above: null as number | null,
    cleanUntil: null as number | null,
    alarm: null as Alarm | null,
    page: null as Page | null,
    lastPaged: {} as Record<string, number>,
    nurse: ROSTER.N1023 as Nurse,
    canWrite: false,
  });
  const who = () => `${R.current.nurse.id} ${R.current.nurse.name}`;

  const sec = () => (performance.now() - R.current.start) / 1000 + R.current.offset;

  const log = (m: string, tone?: DevEvent["tone"]) => {
    R.current.seq += 1;
    const ev = { id: R.current.seq, t: clockAt(sec()), m, tone };
    setEvents((e) => [ev, ...e].slice(0, 60));
    // 稽核紀錄寫入資料庫（僅有寫入權限的登入者；失敗不影響臨床操作）
    if (!R.current.canWrite) return;
    fetch("/api/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ t: ev.t, m, tone, nurse: R.current.nurse.id }),
    }).catch(() => {});
  };
  const setAlarm = (a: Alarm | null) => {
    R.current.alarm = a;
    setAlarmS(a);
  };
  const setPage = (p: Page | null) => {
    R.current.page = p;
    setPageS(p);
  };
  const markPaged = (bed: string, at: number) => {
    R.current.lastPaged = { ...R.current.lastPaged, [bed]: at };
    setLastPaged(R.current.lastPaged);
  };

  /** 撥號開始：同時推播中央主機＋醫師手機，並撥打電話 */
  const dial = (p: Page, s: number): Page => {
    log(`已推播護理站中央主機與醫師手機（ISBAR 摘要）；撥打 ${DOCTORS.primary.name} 分機 ${DOCTORS.primary.ext}`, "blue");
    markPaged(p.bed, s);
    return { ...p, stage: "calling", ringSince: s, doctor: DOCTORS.primary };
  };

  const toBackup = (p: Page, s: number): Page => {
    log(`${DOCTORS.primary.name} ${RING_S} 秒未接 → 自動改撥 ${DOCTORS.backup.name} 分機 ${DOCTORS.backup.ext}`, "amber");
    return { ...p, stage: "backup", ringSince: s, doctor: DOCTORS.backup };
  };
  const toRrt = (p: Page): Page => {
    log(`二線亦未接 → 啟動快速反應小組（RRT）廣播至 ${p.bed} 床，並通知護理長`, "red");
    return { ...p, stage: "rrt" };
  };

  useEffect(() => {
    let alive = true;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j: { user: Account }) => {
        if (!alive) return;
        R.current.canWrite = !!j.user?.canWrite;
        setAccount(j.user);
      })
      .catch(() => {})
      .finally(() => alive && setAccountReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    R.current.start = performance.now();
    const id = setInterval(() => {
      const S = R.current;
      const s = (performance.now() - S.start) / 1000 + S.offset;
      setElapsed(s);
      if (!S.night && S.below !== null && s - S.below >= LUX_HOLD_S) {
        S.night = true;
        setNight(true);
        log(`照度 < ${NIGHT_LUX} lux 持續 ${LUX_HOLD_S} 秒 → 自動切換夜間低藍光模式`, "cyan");
      }
      if (S.night && S.above !== null && s - S.above >= LUX_HOLD_S) {
        S.night = false;
        setNight(false);
        log(`照度 ≥ ${DAY_LUX} lux 持續 ${LUX_HOLD_S} 秒 → 回到日間模式`);
      }
      if (S.cleanUntil !== null && s >= S.cleanUntil) {
        S.cleanUntil = null;
        setCleanUntil(null);
        log(`清潔鎖定 ${CLEAN_S} 秒結束，觸控自動恢復`, "green");
      }
      // 警報升級：無人接手時逐級通知
      const A = S.alarm;
      if (A && !A.handler) {
        const dt = s - A.at;
        if (A.esc < 1 && dt >= ESC_LEADER_S) {
          setAlarm({ ...A, esc: 1 });
          log(`${A.bed} 床警報 2 分鐘無人確認 → 推播護理組長（${LEADER}）手機`, "amber");
        } else if (A.esc < 2 && A.level === "high" && dt >= ESC_DOCTOR_S) {
          setAlarm({ ...A, esc: 2 });
          log(`${A.bed} 床高優先警報 4 分鐘無人確認 → 自動通報值班醫師`, "red");
          if (!S.page) {
            const p: Page = {
              bed: A.bed,
              summary: `【自動升級】${A.bed} 床 ${A.msg}，警報 4 分鐘無人確認`,
              at: s,
              stage: "calling",
              auto: true,
              undoUntil: s,
              ringSince: s,
              phoneOk: true,
              doctor: DOCTORS.primary,
            };
            setPage(dial(p, s));
          }
        }
      }
      // 通報流程
      const P = S.page;
      if (P) {
        if (P.stage === "undo" && s >= P.undoUntil) setPage(dial(P, s));
        else if (P.stage === "calling" && s - P.ringSince >= RING_S) setPage(toBackup(P, s));
        else if (P.stage === "backup" && s - P.ringSince >= RING_S) setPage(toRrt(P));
      }
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skip = (n: number) => {
    R.current.offset += n;
    log(`（DEMO）時間快轉 ${n} 秒`);
  };

  const setLux = (v: number) => {
    const S = R.current;
    const s = sec();
    setLuxS(v);
    S.below = v < NIGHT_LUX ? (S.below ?? s) : null;
    S.above = v >= DAY_LUX ? (S.above ?? s) : null;
    setBelow(S.below);
    setAbove(S.above);
  };

  const startClean = (why: string) => {
    if (R.current.cleanUntil !== null) return;
    const u = sec() + CLEAN_S;
    R.current.cleanUntil = u;
    setCleanUntil(u);
    log(why, "cyan");
  };
  const endClean = (why: string) => {
    R.current.cleanUntil = null;
    setCleanUntil(null);
    log(why, "green");
  };

  const raiseAlarm = (level: Alarm["level"]) => {
    const base =
      level === "high"
        ? { bed: "803-1", msg: "SpO₂ 84%（< 88%）持續 30 秒" }
        : { bed: "805-1", msg: "HR 124 bpm（> 120）持續 60 秒" };
    setAlarm({ ...base, level, at: sec(), handler: null, esc: 0 });
    log(
      `HIS 推送${level === "high" ? "高" : "中"}優先警報：${base.bed} 床 ${base.msg}；床旁燈號＋中央主機同步顯示` +
        (R.current.cleanUntil !== null ? "（清潔鎖定中：照常顯示與發聲，觸控維持鎖定）" : ""),
      level === "high" ? "red" : "amber",
    );
  };
  const takeAlarm = () => {
    const a = R.current.alarm;
    if (!a || a.handler) return;
    setAlarm({ ...a, handler: who() });
    log(`${a.bed} 床警報由 ${who()} 接手處理（警報音停止、停止升級）`, "green");
  };
  const resolveAlarm = (how: string, re?: boolean) => {
    const a = R.current.alarm;
    if (!a) return;
    setAlarm(null);
    log(`${a.bed} 床警報結案：${how} · ${R.current.nurse.id}`, "green");
    if (re) {
      R.current.seq += 1;
      const item = { id: R.current.seq, bed: a.bed, due: sec() + 15 * 60, label: "警報後再評估" };
      setReassess((r) => [...r, item]);
      log(`已排定 ${a.bed} 床 15 分鐘後再評估（${clockAt(item.due)}）`);
    }
  };

  const handOver = (to: Nurse, summary: string) => {
    const from = R.current.nurse;
    R.current.nurse = to;
    setNurseS(to);
    setShiftOpen(false);
    log(`交班完成：${from.id} ${from.name} → ${to.id} ${to.name}；交班摘要已寫回 HIS（${summary}）`, "green");
  };

  const addFollowUp = (bed: string, minutes: number, label: string) => {
    R.current.seq += 1;
    const item = { id: R.current.seq, bed, due: sec() + minutes * 60, label };
    setReassess((r) => [...r, item]);
    log(`已排定 ${bed} 床「${label}」於 ${clockAt(item.due)}`);
  };

  const ringCall = (bed: string) => {
    setCall(bed);
    log(`${bed} 床按下呼叫鈴`, "amber");
  };
  const answerCall = () => {
    if (!call) return;
    log(`${call} 床呼叫鈴已回應 · ${R.current.nurse.id}`, "green");
    setCall(null);
  };

  const requestPage: Ctx["requestPage"] = (bed, summary, opts) => {
    const s = sec();
    const last = R.current.lastPaged[bed];
    if (!opts?.force && last !== undefined && s - last < DUP_S) return "dup";
    if (R.current.page && R.current.page.stage !== "answered") return "dup";
    const p: Page = {
      bed,
      summary,
      at: s,
      stage: "undo",
      auto: false,
      undoUntil: s + UNDO_S,
      ringSince: s,
      phoneOk: true,
      doctor: DOCTORS.primary,
    };
    setPage(p);
    log(`${R.current.nurse.id} 判定 ${bed} 床緊急 → ${UNDO_S} 秒後通報值班醫師（可取消）`, "red");
    const a = R.current.alarm;
    if (a && a.bed === bed) setAlarm(null);
    return "ok";
  };
  const codeBlue = (bed: string, summary: string) => {
    const s = sec();
    setPage({ bed, summary, at: s, stage: "code", auto: false, undoUntil: s, ringSince: s, phoneOk: true, doctor: DOCTORS.primary });
    markPaged(bed, s);
    const a = R.current.alarm;
    if (a && a.bed === bed) setAlarm(null);
    log(`🚨 CODE BLUE ${bed} 床：已全院廣播、通知急救小組與值班醫師`, "red");
  };
  const cancelPage = () => {
    const p = R.current.page;
    if (!p || p.stage !== "undo") return;
    setPage(null);
    log(`${p.bed} 床通報已在 ${UNDO_S} 秒內取消，未撥出`);
  };
  const demoAnswer = () => {
    const p = R.current.page;
    if (!p || !["calling", "backup"].includes(p.stage)) return;
    setPage({ ...p, stage: "answered" });
    log(`${p.doctor.name} 已接聽，預計 3 分鐘內到 ${p.bed} 床`, "green");
  };
  const demoNoAnswer = () => {
    const p = R.current.page;
    if (!p) return;
    if (p.stage === "calling") setPage(toBackup(p, sec()));
    else if (p.stage === "backup") setPage(toRrt(p));
  };
  const demoPhoneFail = () => {
    const p = R.current.page;
    if (!p || !["calling", "backup"].includes(p.stage)) return;
    setPage({ ...p, stage: "failed", phoneOk: false });
    log(`電話系統（PBX）無回應：推播已送達，畫面改顯示「請立即以護理站電話撥 ${p.doctor.ext}」`, "red");
  };
  const closePage = () => {
    const p = R.current.page;
    if (!p) return;
    setPage(null);
    log(`${p.bed} 床緊急通報結案 · ${R.current.nurse.id}`);
  };

  const v: Ctx = {
    elapsed,
    clock: clockAt(elapsed),
    skip,
    lux,
    setLux,
    night,
    nightPending: !night && below !== null ? Math.min(LUX_HOLD_S, elapsed - below) : null,
    dayPending: night && above !== null ? Math.min(LUX_HOLD_S, elapsed - above) : null,
    cleaning: cleanUntil !== null,
    cleanLeft: cleanUntil !== null ? Math.max(0, cleanUntil - elapsed) : 0,
    startClean,
    endClean,
    alarm,
    raiseAlarm,
    takeAlarm,
    resolveAlarm,
    call,
    ringCall,
    answerCall,
    page,
    lastPaged,
    requestPage,
    codeBlue,
    cancelPage,
    demoAnswer,
    demoNoAnswer,
    demoPhoneFail,
    closePage,
    account,
    accountReady,
    canWrite: !!account?.canWrite,
    sync,
    setSync,
    nurse,
    handOver,
    shiftOpen,
    setShiftOpen,
    reassess,
    addFollowUp,
    events,
    log,
  };
  return <C.Provider value={v}>{children}</C.Provider>;
}

/** 燈號：紅（高優先未處理／Code Blue）> 藍（已通報醫師）> 黃（中優先、已接手、呼叫鈴、逾時）> 綠 */
export type Light = "red" | "blue" | "amber" | "green";
export function bedLight(
  d: Pick<Ctx, "alarm" | "page" | "call">,
  bed: string,
  overdue: boolean,
): Light {
  const a = d.alarm?.bed === bed ? d.alarm : null;
  const p = d.page?.bed === bed ? d.page : null;
  if ((a && a.level === "high" && !a.handler) || p?.stage === "code" || p?.stage === "rrt" || p?.stage === "failed") return "red";
  if (p) return "blue";
  if (a || d.call === bed || overdue) return "amber";
  return "green";
}
export const LIGHT_ORDER: Light[] = ["red", "blue", "amber", "green"];
export const LIGHT_LABEL: Record<Light, string> = {
  red: "緊急",
  blue: "已通報醫師",
  amber: "需注意",
  green: "正常",
};
