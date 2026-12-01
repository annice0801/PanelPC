"use client";

import { useEffect, useState } from "react";
import {
  bedLight,
  CLEAN_S,
  DeviceProvider,
  LIGHT_LABEL,
  LIGHT_ORDER,
  LUX_HOLD_S,
  NIGHT_LUX,
  RING_S,
  UNDO_S,
  mmss,
  useDevice,
  type Light,
} from "./device";
import { useHold } from "./useHold";
import { markTouch } from "./touchStore";
import Clinical from "./clinical/Clinical";
import Fleet from "./mis/Fleet";
import Procurement from "./mis/Procurement";
import Prd from "./prd/Prd";
import Mrd from "./mrd/Mrd";

/** 實機解析度 1920×1080（16:9），外加機框與 Demo 控制列 */
const SCREEN_W = 1920;
const SCREEN_H = 1080;
const BEZEL = 30;
const W = 2040;
const H = 1236;

export type Tab = "clinical" | "fleet" | "buy" | "prd" | "mrd";
const TABS: { id: Tab; label: string; who: string }[] = [
  { id: "clinical", label: "臨床護理站", who: "護理師" },
  { id: "fleet", label: "MIS 設備監控", who: "資訊室" },
  { id: "buy", label: "採購與長供貨", who: "採購" },
  { id: "prd", label: "PRD 規格書", who: "內部" },
  { id: "mrd", label: "MRD 市場需求", who: "內部" },
];

/** 橫幅高度：桌機 2 行、手機 5 行（文字完整顯示） */
const introH = (w: number) => (w < 768 ? 128 : 60);

export default function Stage() {
  const [scale, setScale] = useState(0);
  const [intro, setIntro] = useState(true);
  const [bannerH, setBannerH] = useState(60);
  useEffect(() => {
    const fit = () => {
      const h = introH(window.innerWidth);
      setBannerH(h);
      setScale(Math.min(window.innerWidth / W, (window.innerHeight - (intro ? h : 0)) / H));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [intro]);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#05080b]">
      {intro ? (
        <ContextBar height={bannerH} onClose={() => setIntro(false)} />
      ) : (
        <button
          onClick={() => setIntro(true)}
          className="absolute left-3 top-2 z-10 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[12px] text-slate-300 hover:bg-white/10"
        >
          ⓘ 作品說明
        </button>
      )}
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div
          style={{
            width: W * scale,
            height: H * scale,
            opacity: scale ? 1 : 0,
          }}
        >
          <div
            style={{
              width: W,
              height: H,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
            className="relative"
          >
            <DeviceProvider>
              <Device />
            </DeviceProvider>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 作品導覽橫幅：讓審閱者 3 秒內知道這是 IPC 硬體的產品企劃，而不是醫院軟體 */
function ContextBar({ height, onClose }: { height: number; onClose: () => void }) {
  const go = (h: string) => {
    history.replaceState(null, "", "#" + h);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };
  return (
    <div
      className="flex shrink-0 items-center gap-4 border-b border-white/10 bg-[#0c1117] px-5 text-slate-300"
      style={{ height }}
    >
      <p className="line-clamp-5 min-w-0 flex-1 text-[13.5px] leading-[1.45] md:line-clamp-2">
        <span className="mr-2 inline-block rounded bg-cyan-400/15 px-2 py-0.5 text-[12px] font-medium text-cyan-200">
          求職用 · 以 IPC Panel PC 產品專員模擬企劃
        </span>
        本專案為針對智慧醫療護理站場景規劃之完整商業與規格提案（涵蓋 MRD 損益、PRD 規格取捨、5
        年長供貨與雙視角互動原型），用以展示跨領域產品定義與落地能力。
      </p>
      <div className="hidden shrink-0 items-center gap-1.5 text-[13px] lg:flex">
        {[
          ["mrd0", "MRD 市場與損益"],
          ["prd1", "PRD 規格取捨"],
          ["fleet", "OOB 遠端維運"],
          ["clinical", "臨床 HMI 原型"],
        ].map(([h, l]) => (
          <button
            key={h}
            onClick={() => go(h)}
            className="rounded-md border border-white/15 px-2.5 py-1 hover:bg-white/10"
          >
            {l}
          </button>
        ))}
      </div>
      <button
        onClick={onClose}
        className="shrink-0 rounded-md px-2 py-1 text-slate-400 hover:bg-white/10"
        title="關閉"
        aria-label="關閉橫幅"
      >
        ✕
      </button>
    </div>
  );
}

function Device() {
  const d = useDevice();
  const [tab, setTab] = useState<Tab>("clinical");
  const side = useHold(2000, () =>
    d.cleaning
      ? d.endClean("再次長按側邊清潔鍵 2 秒 → 提前解鎖")
      : d.startClean(`長按側邊清潔鍵 2 秒 → 觸控鎖定 ${CLEAN_S} 秒`),
  );

  // 可用網址 #fleet、#buy、#prd、#prd3 直接開到指定分頁
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      const t = h.startsWith("prd") ? "prd" : h.startsWith("mrd") ? "mrd" : h;
      if (TABS.some((x) => x.id === t)) setTab(t as Tab);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const dark = d.night && tab === "clinical";

  return (
    <>
      {/* 機框 */}
      <div
        className="absolute rounded-[40px] bg-gradient-to-b from-[#3a4552] to-[#1c232b] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
        style={{
          left: 30,
          top: 20,
          width: SCREEN_W + BEZEL * 2,
          height: SCREEN_H + BEZEL * 2,
        }}
      >
        <LedBar />
        {/* 環境光感測器 */}
        <div className="absolute left-[200px] top-[11px] flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${d.night ? "bg-indigo-400/70" : "bg-slate-900"}`}
          />
          <span className="font-mono text-[10px] tracking-widest text-slate-500">
            ALS
          </span>
        </div>
        <div className="absolute bottom-[9px] left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.3em] text-slate-500">
          MEDTOUCH-215
        </div>

        {/* 螢幕 */}
        <div
          className={`absolute overflow-hidden rounded-[6px] ${dark ? "bg-[#05070a]" : "bg-[#eef2f6]"}`}
          style={{ left: BEZEL, top: BEZEL, width: SCREEN_W, height: SCREEN_H }}
        >
          <TopBar tab={tab} setTab={setTab} dark={dark} />
          <div className="relative" style={{ height: SCREEN_H - 72 }}>
            <Pane show={tab === "clinical"}>
              <div className="h-full" onPointerDownCapture={markTouch}>
                <Clinical />
              </div>
            </Pane>
            <Pane show={tab === "fleet"}>
              <Fleet />
            </Pane>
            <Pane show={tab === "buy"}>
              <Procurement />
            </Pane>
            <Pane show={tab === "mrd"}>
              <Mrd />
            </Pane>
            <Pane show={tab === "prd"}>
              <Prd goClinical={() => setTab("clinical")} />
            </Pane>
          </div>
          {d.page && <CallPanel />}
          {d.cleaning && <CleanOverlay />}
        </div>
      </div>

      {/* 側邊實體清潔鍵 */}
      <div
        className="absolute flex flex-col items-center gap-2"
        style={{ left: 30 + SCREEN_W + BEZEL * 2 - 2, top: 360 }}
      >
        <button
          onPointerDown={() => side.begin()}
          onPointerUp={() => {
            if (side.cancel())
              d.log("清潔鍵需長按 2 秒（短按不動作，避免誤觸）");
          }}
          onPointerLeave={() => side.cancel()}
          className="relative h-[150px] w-[18px] overflow-hidden rounded-r-lg border border-l-0 border-white/20 bg-[#2a333d] hover:bg-[#34404c]"
          title="清潔鍵：長按 2 秒"
        >
          <span
            className="absolute inset-x-0 bottom-0 bg-cyan-400/70"
            style={{ height: `${side.p * 100}%` }}
          />
        </button>
        <span className="text-[13px] text-slate-500 [writing-mode:vertical-rl]">
          清潔鍵 · 長按 2 秒
        </span>
      </div>

      <DemoBar />
    </>
  );
}

function Pane({
  show,
  children,
}: {
  show: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`absolute inset-0 ${show ? "" : "invisible"}`}>
      {children}
    </div>
  );
}

function TopBar({
  tab,
  setTab,
  dark,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  dark: boolean;
}) {
  const d = useDevice();
  return (
    <div
      className={`flex h-[72px] items-center gap-6 px-6 ${
        dark ? "bg-black text-slate-500" : "bg-[#0f1720] text-slate-200"
      }`}
    >
      <div className="w-[220px]">
        <div className="text-[20px] font-semibold tracking-tight">
          ICU-A 護理站
        </div>
        <div className="text-[13px] text-slate-500">
          HIS／NIS 終端 · 4 房 8 床
        </div>
      </div>
      <nav className="flex h-full items-end gap-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex h-[60px] min-w-[150px] flex-col items-center justify-center rounded-t-xl px-5 transition ${
              tab === t.id
                ? dark
                  ? "bg-[#05070a] text-amber-200/80"
                  : t.id === "clinical"
                    ? "bg-[#eef2f6] text-slate-900"
                    : "bg-[#0b1117] text-white"
                : "text-slate-400 hover:bg-white/5"
            }`}
          >
            <span className="text-[19px] font-medium">{t.label}</span>
            <span className="text-[12px] opacity-60">{t.who}</span>
          </button>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-6 text-[16px]">
        <span
          className={`rounded-full px-3 py-1 text-[14px] ${d.night ? "bg-indigo-500/20 text-indigo-200" : "bg-amber-400/15 text-amber-200"}`}
        >
          {d.night ? "☾ 夜間低藍光" : "☀ 日間"} · {d.lux} lux
        </span>
        <SyncBadge />
        <span className="font-mono text-[24px] tabular-nums">{d.clock}</span>
        <button
          onClick={() => {
            setTab("clinical");
            d.setShiftOpen(true);
          }}
          className="flex h-[52px] items-center gap-2 rounded-xl border border-white/15 px-4 text-slate-200 hover:bg-white/10"
          title="點選以掃描員工證換班"
        >
          <span className="text-[18px]">👤</span>
          {d.nurse.id} {d.nurse.name}
          <span className="text-[13px] text-slate-500">· 換班</span>
        </button>
      </div>
    </div>
  );
}

function CleanOverlay() {
  const d = useDevice();
  const R = 120;
  const L = 2 * Math.PI * R;
  const frac = d.cleanLeft / CLEAN_S;
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#04121a]/92 backdrop-blur-sm">
      {d.alarm && (
        <div
          className={`absolute inset-x-0 top-0 flex h-[96px] items-center gap-4 px-8 text-[24px] font-semibold ${
            d.alarm.level === "high"
              ? "bg-red-600 text-white"
              : "bg-amber-400 text-black"
          }`}
        >
          ▲ {d.alarm.bed} 床 · {d.alarm.msg}
          <span className="ml-auto text-[18px] font-normal opacity-80">
            清潔鎖定中，解鎖後才能確認
          </span>
        </div>
      )}
      <svg width={300} height={300} viewBox="0 0 300 300">
        <circle
          cx={150}
          cy={150}
          r={R}
          fill="none"
          stroke="#123040"
          strokeWidth={16}
        />
        <circle
          cx={150}
          cy={150}
          r={R}
          fill="none"
          stroke="#22d3ee"
          strokeWidth={16}
          strokeLinecap="round"
          strokeDasharray={L}
          strokeDashoffset={L * (1 - frac)}
          transform="rotate(-90 150 150)"
        />
        <text
          x={150}
          y={168}
          textAnchor="middle"
          fill="#fff"
          fontSize={64}
          fontFamily="monospace"
        >
          {Math.ceil(d.cleanLeft)}
        </text>
      </svg>
      <div className="mt-6 text-[40px] font-semibold text-white">
        清潔鎖定中 · 觸控已停用
      </div>
      <div className="mt-3 text-[22px] text-slate-400">
        可放心擦拭螢幕，不會誤觸「給藥確認」或「呼叫鈴」
      </div>
      <div className="mt-2 text-[18px] text-slate-500">
        倒數結束自動解鎖 · 再次長按側邊清潔鍵 2 秒可提前解鎖
      </div>
    </div>
  );
}

function DemoBar() {
  const d = useDevice();
  const last = d.events[0];
  return (
    <div
      className="absolute flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.03] px-5 text-[15px] text-slate-300"
      style={{
        left: 30,
        top: 20 + SCREEN_H + BEZEL * 2 + 16,
        width: SCREEN_W + BEZEL * 2,
        height: 72,
      }}
    >
      <span className="shrink-0 rounded bg-fuchsia-500/20 px-2 py-1 font-mono text-[12px] text-fuchsia-200">
        DEMO 情境控制（非產品畫面）
      </span>
      <label className="flex shrink-0 items-center gap-3">
        環境照度
        <input
          type="range"
          min={0}
          max={500}
          step={5}
          value={d.lux}
          onChange={(e) => d.setLux(Number(e.target.value))}
          className="w-[220px] accent-indigo-400"
        />
        <span className="w-[70px] font-mono">{d.lux} lux</span>
        {d.nightPending !== null && (
          <span className="text-indigo-300">
            &lt; {NIGHT_LUX} lux {d.nightPending.toFixed(1)}/{LUX_HOLD_S}s
          </span>
        )}
        {d.dayPending !== null && (
          <span className="text-amber-300">
            回日間 {d.dayPending.toFixed(1)}/{LUX_HOLD_S}s
          </span>
        )}
      </label>
      <Btn onClick={() => d.setLux(d.lux < 20 ? 320 : 8)}>
        {d.lux < 20 ? "開燈" : "關燈（8 lux）"}
      </Btn>
      <Btn tone="red" onClick={() => d.raiseAlarm("high")}>
        高優先警報
      </Btn>
      <Btn tone="amber" onClick={() => d.raiseAlarm("medium")}>
        中優先警報
      </Btn>
      <Btn onClick={() => d.ringCall("802-1")}>802-1 床呼叫鈴</Btn>
      <Btn onClick={() => d.skip(60)}>快轉 1 分鐘</Btn>
      <AccountBtn />
      <Btn
        onClick={async () => {
          if (!d.canWrite)
            return window.alert("需以有寫入權限的帳號登入才能重置資料");
          if (
            !window.confirm(
              "重置示範資料？病人與用藥會回到初始狀態（已寫入的護理與稽核紀錄會保留在資料庫，但不再顯示）",
            )
          )
            return;
          await fetch("/api/ward", { method: "POST" }).catch(() => {});
          window.location.reload();
        }}
      >
        重置示範資料
      </Btn>
      <div className="min-w-0 flex-1 truncate text-right text-[14px] text-slate-400">
        {last ? (
          <>
            <span className="font-mono text-slate-500">{last.t}</span> {last.m}
          </>
        ) : (
          "提示：長按機身右側「清潔鍵」2 秒可鎖定觸控"
        )}
      </div>
    </div>
  );
}

function Btn({
  children,
  onClick,
  tone,
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone?: "red" | "amber";
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-lg border px-3 py-2 text-[14px] ${
        tone === "red"
          ? "border-red-500/40 bg-red-500/10 text-red-200 hover:bg-red-500/20"
          : tone === "amber"
            ? "border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
            : "border-white/15 bg-white/5 hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}

/** 機身上緣 LED 狀態燈條：走廊遠處也看得到，顯示全區最嚴重的燈號 */
function LedBar() {
  const d = useDevice();
  const lights: Light[] = [
    "801-1",
    "801-2",
    "802-1",
    "802-2",
    "803-1",
    "805-1",
    "805-2",
    "805-3",
  ].map((b) => bedLight(d, b, false));
  const top = LIGHT_ORDER.find((l) => lights.includes(l)) ?? "green";
  const C: Record<Light, string> = {
    red: "bg-red-500 shadow-[0_0_24px_6px_rgba(239,68,68,0.8)] animate-pulse",
    blue: "bg-blue-500 shadow-[0_0_20px_5px_rgba(59,130,246,0.7)]",
    amber: "bg-amber-400 shadow-[0_0_16px_4px_rgba(251,191,36,0.6)]",
    green: "bg-emerald-500/80",
  };
  return (
    <div className="absolute left-1/2 top-[9px] flex -translate-x-1/2 items-center gap-3">
      <span className="font-mono text-[10px] tracking-widest text-slate-500">
        LED
      </span>
      <span
        className={`h-[10px] w-[360px] rounded-full ${C[top]} ${d.night ? "opacity-50" : ""}`}
      />
      <span className="w-[80px] text-[11px] text-slate-400">
        {LIGHT_LABEL[top]}
      </span>
    </div>
  );
}

/** 緊急通報面板：推播中央主機＋醫師手機＋撥號，含未接、故障備援 */
function CallPanel() {
  const d = useDevice();
  const p = d.page!;
  const ring = d.elapsed - p.ringSince;
  const head: Record<string, { t: string; c: string }> = {
    undo: {
      t: `${Math.ceil(Math.max(0, p.undoUntil - d.elapsed))} 秒後通報值班醫師`,
      c: "bg-red-600",
    },
    calling: { t: `撥號中 · ${p.doctor.name}`, c: "bg-blue-700" },
    backup: { t: `改撥二線 · ${p.doctor.name}`, c: "bg-orange-600" },
    answered: {
      t: `✓ ${p.doctor.name} 已接聽 · 3 分鐘內到床邊`,
      c: "bg-emerald-600",
    },
    rrt: { t: "二線未接 · 已啟動快速反應小組（RRT）", c: "bg-red-700" },
    failed: {
      t: `自動撥號失敗 · 請立即用護理站電話撥 ${p.doctor.ext}`,
      c: "bg-red-700",
    },
    code: {
      t: `CODE BLUE · ${p.bed} 床 · 已全院廣播`,
      c: "bg-red-700 animate-pulse",
    },
  };
  const H = head[p.stage];
  const sent = p.stage !== "undo";
  const terminal = ["answered", "rrt", "failed", "code"].includes(p.stage);
  return (
    <div className="absolute bottom-6 right-6 z-40 w-[640px] overflow-hidden rounded-3xl border border-white/20 bg-[#0d141b] text-slate-100 shadow-[0_30px_80px_-10px_rgba(0,0,0,0.8)]">
      <div className={`px-6 py-4 ${H.c}`}>
        <div className="text-[14px] opacity-80">
          {p.bed} 床緊急通報{p.auto ? "（警報 4 分鐘無人確認，自動升級）" : ""}
        </div>
        <div className="text-[24px] font-semibold leading-tight">{H.t}</div>
        {p.stage === "failed" && (
          <div className="mt-1 font-mono text-[48px] font-bold">
            ☎ {p.doctor.ext}
          </div>
        )}
      </div>
      <div className="space-y-2 px-6 py-4 text-[17px]">
        <Ch ok={sent}>護理站中央主機：顯示 {p.bed} 床緊急事件</Ch>
        <Ch ok={sent}>醫師手機推播：附 ISBAR 摘要</Ch>
        <Ch
          ok={
            p.stage === "answered" ? true : p.stage === "failed" ? false : null
          }
        >
          電話：{p.doctor.name} 分機 {p.doctor.ext}
          {(p.stage === "calling" || p.stage === "backup") &&
            ` · 響鈴 ${mmss(ring)} / 0:${RING_S}`}
        </Ch>
        <div className="rounded-xl bg-white/5 px-3 py-2 text-[14px] leading-relaxed text-slate-400">
          {p.summary}
        </div>
      </div>
      <div className="flex gap-3 px-6 pb-5">
        {p.stage === "undo" && (
          <button
            onClick={d.cancelPage}
            className="h-[72px] flex-1 rounded-2xl border-2 border-white/40 text-[20px] font-semibold"
          >
            取消（{UNDO_S} 秒內，防誤撥）
          </button>
        )}
        {(p.stage === "calling" || p.stage === "backup") && (
          <>
            <Demo onClick={d.demoAnswer}>醫師接聽</Demo>
            <Demo onClick={d.demoNoAnswer}>無人接聽</Demo>
            <Demo onClick={d.demoPhoneFail}>電話系統故障</Demo>
          </>
        )}
        {terminal && (
          <button
            onClick={d.closePage}
            className="h-[64px] flex-1 rounded-2xl bg-white/10 text-[18px] font-semibold hover:bg-white/20"
          >
            醫師已到床邊 · 結束通報
          </button>
        )}
      </div>
    </div>
  );
}

function Ch({
  ok,
  children,
}: {
  ok: boolean | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full text-[14px] ${ok === true ? "bg-emerald-500 text-black" : ok === false ? "bg-red-500" : "bg-white/15"}`}
      >
        {ok === true ? "✓" : ok === false ? "✕" : "…"}
      </span>
      <span>{children}</span>
    </div>
  );
}

function Demo({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="h-[60px] flex-1 rounded-xl border border-fuchsia-400/60 bg-fuchsia-500/10 text-[15px] text-fuchsia-200"
    >
      （DEMO）{children}
    </button>
  );
}

function SyncBadge() {
  const { sync, canWrite, accountReady } = useDevice();
  if (accountReady && !canWrite && sync !== "offline")
    return <span className="text-amber-300">◌ 訪客模式：不存檔</span>;
  const M = {
    loading: ["text-slate-400", "○ 讀取資料庫…"],
    saved: ["text-emerald-400", "● 已存檔"],
    saving: ["text-cyan-300", "◐ 儲存中…"],
    offline: ["text-red-400", "⚠ 離線：未存檔"],
  } as const;
  const [c, t] = M[sync];
  return <span className={c}>{t}</span>;
}

/** 存檔權限登入（Google）：與機台上的護理師換班身分是兩回事 */
function AccountBtn() {
  const d = useDevice();
  const [err] = useState(() =>
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get("login_error"),
  );
  if (!d.accountReady) return null;
  if (!d.account)
    return (
      <a
        href="/api/auth/google"
        title={err ? `上次登入失敗：${err}` : "登入後才會寫入資料庫"}
        className="shrink-0 rounded-lg border border-emerald-400/50 bg-emerald-500/10 px-3 py-2 text-[14px] text-emerald-200 hover:bg-emerald-500/20"
      >
        {err ? "⚠ 登入失敗，重試" : "Google 登入（存檔）"}
      </a>
    );
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
        window.location.reload();
      }}
      title={d.account.email}
      className={`shrink-0 rounded-lg border px-3 py-2 text-[14px] ${
        d.account.canWrite
          ? "border-emerald-400/40 text-emerald-200"
          : "border-amber-400/40 text-amber-200"
      } hover:bg-white/10`}
    >
      {d.account.name || d.account.email}（
      {d.account.canWrite ? "可存檔" : "唯讀"}）· 登出
    </button>
  );
}
