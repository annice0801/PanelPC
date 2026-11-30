"use client";

import { useEffect, useRef, useState } from "react";
import { ROSTER, useDevice, type Nurse } from "../device";
import { useHold } from "../useHold";
import type { Bed, Med } from "./Clinical";
import type { NoteEntry } from "./Nursing";
import type { Theme } from "./theme";

type Rule = { cond: string; level: "contra" | "caution" };

/** 換班：掃描接班護理師員工證 → 自動產生交班摘要 → 雙方確認 */
export default function ShiftDialog({
  T,
  beds,
  notes,
  rulesFor,
}: {
  T: Theme;
  beds: Bed[];
  notes: Record<string, NoteEntry[]>;
  rulesFor: (b: Bed, m: Med) => Rule[];
}) {
  const d = useDevice();
  const [mode, setMode] = useState<"camera" | "rfid" | "pin">("camera");
  const [to, setTo] = useState<Nurse | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const accept = (code: string) => {
    const n = ROSTER[code.trim().toUpperCase()];
    if (!n) return setErr(`無法辨識「${code}」：非本院有效員工證`);
    if (n.id === d.nurse.id) return setErr("接班人員不可與交班人員相同");
    setErr(null);
    setTo(n);
    d.log(`員工證辨識成功：${n.id} ${n.name}（${mode === "camera" ? "相機掃描" : mode === "rfid" ? "RFID" : "工號＋PIN"}）`, "cyan");
  };

  // 自動交班摘要
  const items = beds.map((b) => {
    const lines: { t: string; red?: boolean }[] = [];
    const over = b.meds.filter((m) => m.status === "overdue");
    const held = b.meds.filter((m) => m.status === "held");
    const conflict = b.meds.filter((m) => (m.status === "due" || m.status === "overdue") && rulesFor(b, m).length && !m.ack && !m.override);
    if (d.alarm?.bed === b.id) lines.push({ t: `警報進行中：${d.alarm.msg}`, red: true });
    if (d.page?.bed === b.id) lines.push({ t: "已通報醫師，等待到床", red: true });
    if (over.length) lines.push({ t: `逾時給藥：${over.map((m) => m.drug).join("、")}`, red: true });
    if (conflict.length) lines.push({ t: `用藥禁忌／注意待處理：${conflict.map((m) => m.drug).join("、")}`, red: true });
    if (held.length) lines.push({ t: `暫停給藥：${held.map((m) => `${m.drug}（${m.held}）`).join("、")}` });
    for (const r of d.reassess.filter((x) => x.bed === b.id)) lines.push({ t: `待辦：${r.label}` });
    const flagged = (notes[b.id] ?? []).filter((n) => n.tone).sort((x, y) => Number(y.tone === "red") - Number(x.tone === "red"));
    if (flagged[0]) lines.push({ t: `本班異常：${flagged[0].m.replace(/ · N\d+$/, "")}`, red: flagged[0].tone === "red" });
    const tags = [b.dnr && "DNR", b.ids?.includes("未成年") && "未成年", b.iso, ...(b.conds ?? [])].filter(Boolean) as string[];
    return { b, lines, tags };
  });
  const keyCount = items.reduce((s, x) => s + x.lines.filter((l) => l.red).length, 0);

  const confirm = useHold(1000, () => {
    if (!to) return;
    d.handOver(to, `${items.filter((x) => x.lines.length).length} 床有交班重點、${keyCount} 項需優先處理`);
  });

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55">
      <div className={`w-[1500px] rounded-3xl border-2 p-7 shadow-2xl ${T.overlay}`}>
        <div className="mb-4 flex items-center gap-4">
          <div className="flex-1">
            <div className={`text-[28px] font-semibold ${T.strong}`}>換班交接</div>
            <div className={`text-[16px] ${T.sub}`}>
              交班：{d.nurse.id} {d.nurse.name} · {d.clock}
              {to && ` → 接班：${to.id} ${to.name}`}
            </div>
          </div>
          <button onClick={() => d.setShiftOpen(false)} className={`h-[56px] rounded-xl border-2 px-5 text-[17px] ${T.btn}`}>
            取消
          </button>
        </div>

        {!to ? (
          <div className="flex gap-6">
            <div className="w-[640px] shrink-0">
              <div className="mb-3 flex gap-2">
                {(
                  [
                    ["camera", "📷 相機掃描"],
                    ["rfid", "🪪 RFID 刷卡"],
                    ["pin", "🔢 工號＋PIN"],
                  ] as const
                ).map(([k, l]) => (
                  <button
                    key={k}
                    onClick={() => setMode(k)}
                    className={`h-[56px] flex-1 rounded-xl border-2 text-[17px] font-medium ${mode === k ? "border-sky-600 bg-sky-600 text-white" : T.btn}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {mode === "camera" && <Camera onCode={accept} />}
              {mode === "rfid" && (
                <div className={`flex h-[360px] flex-col items-center justify-center rounded-2xl ${T.chip}`}>
                  <div className="text-[64px]">🪪</div>
                  <div className={`mt-2 text-[22px] ${T.strong}`}>請將員工證靠近機身側邊 RFID 讀卡器</div>
                  <div className={`text-[15px] ${T.sub}`}>需選配 RFID 讀卡模組</div>
                </div>
              )}
              {mode === "pin" && <PinPad T={T} onDone={(code) => accept(code)} />}
              {err && <div className="mt-3 rounded-xl bg-red-500/15 px-4 py-2 text-[16px] text-red-700">{err}</div>}
            </div>
            <div className="flex flex-1 flex-col">
              <div className={`text-[20px] font-semibold ${T.strong}`}>請接班護理師出示員工證</div>
              <ul className={`mt-3 space-y-2 text-[17px] leading-relaxed ${T.text}`}>
                <li>• 將員工證上的 QR Code 對準螢幕上方的掃描相機，約 20–30 cm</li>
                <li>• 辨識成功後，系統自動產生 8 床交班摘要，雙方確認後完成換班</li>
                <li>• 換班後，所有給藥、紀錄、通報都會記在接班護理師名下</li>
              </ul>
              <div className={`mt-4 rounded-xl px-4 py-3 text-[14px] leading-relaxed ${T.chip}`}>
                🔒 隱私設計：相機只在本畫面開啟，影像僅於本機即時解碼，不錄影、不儲存、不上傳；機身無麥克風。
                <br />
                未安裝前置掃描相機（選配）的機台，可改用 RFID 刷卡或工號＋PIN。
              </div>
              <div className="mt-auto flex gap-2 pt-4">
                {["N1047", "N1052"].map((c) => (
                  <button
                    key={c}
                    onClick={() => accept(c)}
                    className="h-[60px] flex-1 rounded-xl border-2 border-fuchsia-400 bg-fuchsia-500/10 text-[16px] text-fuchsia-700"
                  >
                    （DEMO）模擬掃到 {c} {ROSTER[c].name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <span className={`text-[20px] font-semibold ${T.strong}`}>交班摘要（系統自動產生）</span>
              <span className="rounded-lg bg-red-600 px-2.5 py-0.5 text-[15px] font-semibold text-white">優先處理 {keyCount} 項</span>
              <span className={`text-[14px] ${T.sub}`}>依 ISBAR 整理；紅字為接班後需優先處理</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {items.map(({ b, lines, tags }) => (
                <div key={b.id} className={`rounded-xl border-2 px-3 py-2 ${lines.some((l) => l.red) ? "border-red-400" : T.divider}`}>
                  <div className="flex items-baseline gap-2">
                    <span className={`font-mono text-[18px] font-semibold ${T.strong}`}>{b.id}</span>
                    <span className={`text-[16px] ${T.strong}`}>{b.name}</span>
                  </div>
                  {tags.length > 0 && <div className={`truncate text-[12px] ${T.sub}`}>{tags.join("・")}</div>}
                  <ul className="mt-1 space-y-0.5 text-[13.5px] leading-snug">
                    {lines.length === 0 && <li className={T.sub}>穩定，無特殊交班事項</li>}
                    {lines.slice(0, 4).map((l) => (
                      <li key={l.t} className={l.red ? "font-medium text-red-600" : T.text}>
                        • {l.t}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-3">
              <button onClick={() => setTo(null)} className={`h-[76px] w-[220px] rounded-2xl border-2 text-[18px] ${T.btn}`}>
                ← 重新掃描
              </button>
              <button
                onPointerDown={() => confirm.begin()}
                onPointerUp={() => {
                  if (confirm.cancel()) d.log("交班確認需長按 1 秒");
                }}
                onPointerLeave={() => confirm.cancel()}
                className="relative h-[76px] flex-1 overflow-hidden rounded-2xl bg-emerald-600 text-[21px] font-semibold text-white"
              >
                <span className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${confirm.p * 100}%` }} />
                <span className="relative">
                  雙方已核對交班內容 · 長按 1 秒完成換班（{d.nurse.id} → {to.id}）
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

/** 相機預覽：可用時開啟裝置相機；瀏覽器支援 BarcodeDetector 時會真的解碼 QR Code */
function Camera({ onCode }: { onCode: (code: string) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"init" | "live" | "none">("init");
  const cb = useRef(onCode);
  useEffect(() => {
    cb.current = onCode;
  });

  useEffect(() => {
    let alive = true;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    const req = navigator.mediaDevices?.getUserMedia({ video: { facingMode: "user" }, audio: false }) ?? Promise.reject(new Error("no camera"));
    req
      .then((s) => {
        if (!alive) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (ref.current) ref.current.srcObject = s;
        setState("live");
        const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
        if (BD) {
          const det = new BD({ formats: ["qr_code", "code_128"] });
          timer = setInterval(async () => {
            if (!ref.current || ref.current.readyState < 2) return;
            const r = await det.detect(ref.current).catch(() => []);
            if (r[0]?.rawValue) cb.current(r[0].rawValue);
          }, 500);
        }
      })
      .catch(() => alive && setState("none"));
    return () => {
      alive = false;
      if (timer) clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="relative h-[360px] overflow-hidden rounded-2xl bg-black">
      <video ref={ref} autoPlay muted playsInline className={`h-full w-full scale-x-[-1] object-cover ${state === "live" ? "" : "hidden"}`} />
      {state !== "live" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-slate-800 to-slate-950 text-slate-400">
          <div className="text-[56px]">📷</div>
          <div className="text-[17px]">{state === "init" ? "相機啟動中…" : "此裝置未偵測到相機（示範模式）"}</div>
        </div>
      )}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border-4 border-cyan-400/80">
        <div className="scan-line absolute inset-x-2 h-0.5 bg-cyan-300 shadow-[0_0_12px_2px_rgba(34,211,238,0.8)]" />
      </div>
      <div className="absolute inset-x-0 bottom-3 text-center text-[15px] text-white/80">將員工證 QR Code 放入框內</div>
    </div>
  );
}

function PinPad({ T, onDone }: { T: Theme; onDone: (code: string) => void }) {
  const [id, setId] = useState("");
  const [pin, setPin] = useState("");
  const stage = id.length < 4 ? "id" : "pin";
  const press = (k: string) => {
    if (stage === "id") setId((v) => (v + k).slice(0, 4));
    else {
      const p = (pin + k).slice(0, 4);
      setPin(p);
      if (p.length === 4) onDone(`N${id}`);
    }
  };
  return (
    <div className={`rounded-2xl p-4 ${T.chip}`}>
      <div className="mb-3 flex gap-4 font-mono text-[24px]">
        <span className={stage === "id" ? "text-sky-600" : T.strong}>工號 N{id.padEnd(4, "_")}</span>
        <span className={stage === "pin" ? "text-sky-600" : T.sub}>PIN {"•".repeat(pin.length).padEnd(4, "_")}</span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((k) => (
          <button key={k} onClick={() => press(k)} className={`h-[60px] rounded-xl border-2 font-mono text-[24px] ${T.btn}`}>
            {k}
          </button>
        ))}
      </div>
      <button
        onClick={() => {
          setId("");
          setPin("");
        }}
        className={`mt-2 h-[48px] w-full rounded-xl border-2 text-[16px] ${T.btn}`}
      >
        清除
      </button>
    </div>
  );
}
