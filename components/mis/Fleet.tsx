"use client";

import { useEffect, useRef, useState } from "react";
import { lastTouch } from "../touchStore";

type St = "online" | "hung" | "offline" | "warn" | "rebooting";
type Dev = {
  id: string;
  loc: string;
  st: St;
  note: string;
  cpu: number;
  vin: number;
  up: string;
  bios: string;
  image: string;
  touch: string;
  clean: number;
  drift: number;
  prog?: number;
  /** 最後一次臨床觸控距今秒數（觸控控制器經 EC 回報，OS 當機時仍可偵測）；null = 本機，即時偵測 */
  touchAgo: number | null;
  /** 經 COM／USB 連線中的輸液幫浦 */
  pump: string | null;
};

/** 近 30 秒內有臨床觸控 → OOB 硬體重置需雙重確認碼＋值班護理長 PIN */
const TOUCH_GUARD_S = 30;
const LEADERS: Record<string, { id: string; name: string }> = {
  ICU: { id: "N0901", name: "林○慧 護理長" },
  ER: { id: "N0930", name: "陳○君 護理長" },
};
const DEMO_PIN = "135790";
const oneTimeCode = () => String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000));

const DEV0: Dev[] = [
  { id: "ICU-A-01", loc: "ICU-A 護理站", st: "online", note: "正常", cpu: 58, vin: 12.1, up: "21 天", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 14, drift: 2, touchAgo: null, pump: null },
  { id: "ICU-A-02", loc: "ICU-A 推車 1", st: "online", note: "正常", cpu: 54, vin: 12.0, up: "21 天", bios: "1.04", image: "GI-2027.03", touch: "手套", clean: 9, drift: 1, touchAgo: 420, pump: "輸液幫浦 ×1（COM1，Norepinephrine 持續輸注）" },
  { id: "ICU-B-01", loc: "ICU-B 護理站", st: "online", note: "正常", cpu: 61, vin: 12.1, up: "8 天", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 12, drift: 0, touchAgo: 600, pump: null },
  { id: "ICU-B-02", loc: "ICU-B 推車 2", st: "hung", note: "OS 無回應 4 分鐘；OOB 通道正常", cpu: 47, vin: 12.0, up: "—", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 6, drift: 3, touchAgo: 9, pump: "輸液幫浦 ×2（COM1 串接，Heparin＋Propofol）" },
  { id: "ER-01", loc: "急診 檢傷站", st: "warn", note: "CPU 91°C（環境 38°C，靠近暖氣出風口）", cpu: 91, vin: 12.1, up: "3 天", bios: "1.04", image: "GI-2027.03", touch: "濕手", clean: 22, drift: 24, touchAgo: 18, pump: null },
  { id: "ER-02", loc: "急診 留觀區", st: "online", note: "正常", cpu: 63, vin: 12.0, up: "14 天", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 18, drift: 4, touchAgo: 900, pump: null },
  { id: "ER-03", loc: "急診 推車 3", st: "offline", note: "OOB 回報 DC 輸入 0 V：電源線脫落", cpu: 0, vin: 0, up: "—", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 0, drift: 0, touchAgo: 3600, pump: null },
  { id: "ER-04", loc: "急診 急救區", st: "online", note: "正常", cpu: 57, vin: 12.1, up: "30 天", bios: "1.03", image: "GI-2026.11", touch: "手套", clean: 16, drift: 1, touchAgo: 2000, pump: null },
];

const ST: Record<St, { l: string; c: string; dot: string }> = {
  online: { l: "線上", c: "text-emerald-300", dot: "bg-emerald-400" },
  warn: { l: "警告", c: "text-amber-300", dot: "bg-amber-400" },
  hung: { l: "OS 當機", c: "text-red-300", dot: "bg-red-500" },
  offline: { l: "斷電", c: "text-slate-400", dot: "bg-slate-500" },
  rebooting: { l: "重啟中", c: "text-cyan-300", dot: "bg-cyan-400" },
};

const STEPS = ["OOB 送出硬體重置", "BIOS POST", "Windows IoT 開機", "Kiosk 自動登入", "HIS 同步完成"];

export default function Fleet() {
  const [devs, setDevs] = useState(DEV0);
  const [sel, setSel] = useState("ICU-B-02");
  const [audit, setAudit] = useState<string[]>(["14:01 系統 · ICU-B-02 看門狗未觸發，OS 心跳中斷，已發 Email／LINE 通知值班 MIS"]);
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});
  const dev = devs.find((x) => x.id === sel)!;
  const [el, setEl] = useState(0); // 開啟頁面後經過秒數
  const [localAt, setLocalAt] = useState(0); // 本機最後觸控時間
  const [nowMs, setNowMs] = useState(0);
  const [guard, setGuard] = useState<{ id: string; code: string } | null>(null);
  useEffect(() => {
    const t = setInterval(() => {
      setEl((e) => e + 1);
      setLocalAt(lastTouch());
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(t);
  }, []);
  const agoOf = (x: Dev) =>
    x.touchAgo === null ? (localAt && nowMs ? Math.max(0, Math.round((nowMs - localAt) / 1000)) : Infinity) : x.touchAgo + el;
  const risksOf = (x: Dev) => {
    const out: string[] = [];
    const a = agoOf(x);
    if (a <= TOUCH_GUARD_S) out.push(`${a} 秒前仍有臨床觸控操作（護理師可能正在床邊使用）`);
    if (x.pump) out.push(`${x.pump} 連線中：重置會中斷幫浦資料連線，給藥紀錄無法回寫 HIS`);
    return out;
  };
  const requestHard = (x: Dev) => {
    if (risksOf(x).length === 0) return oobReset(x.id, "hard");
    const code = oneTimeCode();
    setGuard({ id: x.id, code });
    addAudit(`14:05 系統 · ${x.id} OOB 硬體重置觸發防呆：${risksOf(x).length} 項風險，需雙重確認＋護理長授權`);
  };

  const patch = (id: string, p: Partial<Dev>) => setDevs((ds) => ds.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const addAudit = (m: string) => setAudit((a) => [m, ...a].slice(0, 6));

  const oobReset = (id: string, kind: "soft" | "hard") => {
    if (timers.current[id]) return;
    patch(id, { st: "rebooting", prog: 0, note: kind === "hard" ? "OOB 硬體重置中…" : "OS 重新啟動中…" });
    addAudit(`14:05 MIS 王工程師 · 對 ${id} 執行${kind === "hard" ? " OOB 硬體重置" : " OS 重新啟動"}`);
    let p = 0;
    timers.current[id] = setInterval(() => {
      p += 4;
      if (p >= 100) {
        clearInterval(timers.current[id]);
        delete timers.current[id];
        patch(id, { st: "online", prog: undefined, note: "正常", up: "0 分", cpu: 52 });
        addAudit(`14:05 系統 · ${id} 恢復上線（28 秒），HIS 已重新同步`);
        return;
      }
      patch(id, { prog: p });
    }, 220);
  };

  const count = (s: St) => devs.filter((x) => x.st === s).length;

  return (
    <div className="relative flex h-full flex-col bg-[#0b1117] p-6 text-slate-200">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-[30px] font-semibold text-white">設備監控（Out-of-Band 管理）</h1>
          <p className="text-[17px] text-slate-400">
            機板上的 EC 管理晶片獨立於作業系統運作；Windows 當機時，仍可經 LAN2 管理網段回報狀態並遠端重置。
          </p>
        </div>
        <div className="flex gap-3">
          {(
            [
              ["online", "線上"],
              ["warn", "警告"],
              ["hung", "OS 當機"],
              ["offline", "斷電"],
            ] as const
          ).map(([s, l]) => (
            <div key={s} className="w-[120px] rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2">
              <div className="text-[14px] text-slate-400">{l}</div>
              <div className={`font-mono text-[30px] ${ST[s].c}`}>{count(s)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex min-h-0 flex-1 gap-5">
        <div className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-white/10">
          <div className="grid grid-cols-[150px_190px_130px_1fr_100px_110px_90px] gap-3 bg-white/[0.04] px-5 py-3 text-[14px] text-slate-400">
            <span>設備</span>
            <span>位置</span>
            <span>狀態</span>
            <span>說明</span>
            <span>CPU 溫度</span>
            <span>DC 輸入</span>
            <span>BIOS</span>
          </div>
          {devs.map((x) => (
            <button
              key={x.id}
              onClick={() => setSel(x.id)}
              className={`grid h-[72px] w-full grid-cols-[150px_190px_130px_1fr_100px_110px_90px] items-center gap-3 border-t border-white/5 px-5 text-left text-[17px] ${
                sel === x.id ? "bg-cyan-500/10" : "hover:bg-white/[0.03]"
              }`}
            >
              <span className="font-mono text-white">{x.id}</span>
              <span className="text-slate-300">{x.loc}</span>
              <span className={`flex items-center gap-2 ${ST[x.st].c}`}>
                <span className={`h-2.5 w-2.5 rounded-full ${ST[x.st].dot}`} />
                {ST[x.st].l}
              </span>
              <span className="truncate text-[15px] text-slate-400">
                {x.st === "rebooting" ? `${STEPS[Math.min(4, Math.floor((x.prog ?? 0) / 20))]}… ${x.prog}%` : x.note}
              </span>
              <span className={`font-mono ${x.cpu > 85 ? "text-amber-300" : "text-slate-300"}`}>{x.cpu ? `${x.cpu}°C` : "—"}</span>
              <span className={`font-mono ${x.vin === 0 ? "text-red-300" : "text-slate-300"}`}>{x.vin.toFixed(1)} V</span>
              <span className={`font-mono ${x.bios !== "1.04" ? "text-amber-300" : "text-slate-400"}`}>{x.bios}</span>
            </button>
          ))}
        </div>

        <div className="flex w-[560px] shrink-0 flex-col gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[26px] text-white">{dev.id}</span>
              <span className={`text-[18px] ${ST[dev.st].c}`}>● {ST[dev.st].l}</span>
            </div>
            <div className="text-[16px] text-slate-400">{dev.loc}</div>
            {dev.st === "rebooting" && (
              <div className="mt-3 h-2 rounded-full bg-white/10">
                <div className="h-2 rounded-full bg-cyan-400 transition-all" style={{ width: `${dev.prog}%` }} />
              </div>
            )}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                ["開機時間", dev.up],
                ["映像版本", dev.image],
                ["觸控模式", dev.touch],
                ["今日清潔鎖定", `${dev.clean} 次`],
                ["7 天觸控漂移", `${dev.drift} 次`],
                ["看門狗", "60 s 啟用"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-black/30 px-2 py-2">
                  <div className="text-[13px] text-slate-500">{k}</div>
                  <div className={`font-mono text-[17px] ${k === "7 天觸控漂移" && dev.drift > 20 ? "text-amber-300" : "text-slate-200"}`}>{v}</div>
                </div>
              ))}
            </div>
            {dev.drift > 20 && <div className="mt-2 text-[14px] text-amber-300">7 天漂移 &gt; 20 次 → 已自動開立維修單 #RMA-2041</div>}
            <div className="mt-3 grid grid-cols-2 gap-2 text-[14px]">
              <div className={`rounded-xl px-3 py-2 ${agoOf(dev) <= TOUCH_GUARD_S ? "bg-amber-500/15 text-amber-200" : "bg-black/30 text-slate-400"}`}>
                最後臨床觸控：
                {agoOf(dev) === Infinity ? "本次未偵測" : agoOf(dev) < 3600 ? `${agoOf(dev)} 秒前` : "> 1 小時"}
                {dev.touchAgo === null && <span className="block text-[12px] opacity-70">本機：點臨床畫面即更新</span>}
              </div>
              <div className={`rounded-xl px-3 py-2 ${dev.pump ? "bg-amber-500/15 text-amber-200" : "bg-black/30 text-slate-400"}`}>
                輸液幫浦：{dev.pump ?? "無連線"}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-3 text-[18px] font-medium text-white">遠端操作</div>
            <div className="grid grid-cols-2 gap-3">
              <Act
                disabled={dev.st !== "online" && dev.st !== "warn"}
                hint={dev.st === "hung" ? "OS 無回應，請改用 OOB" : undefined}
                onClick={() => oobReset(dev.id, "soft")}
              >
                OS 重新啟動
              </Act>
              <Act
                tone="cyan"
                disabled={dev.st === "offline" || dev.st === "rebooting"}
                hint={
                  dev.st === "offline"
                    ? "無電源輸入，需現場處理"
                    : risksOf(dev).length
                      ? "🔒 需確認碼＋護理長 PIN"
                      : "OS 當機時仍可用"
                }
                onClick={() => requestHard(dev)}
              >
                OOB 硬體重置
              </Act>
              <Act
                disabled={dev.st === "offline" || dev.st === "rebooting"}
                onClick={() => {
                  patch(dev.id, { touch: "手套" });
                  addAudit(`14:06 MIS 王工程師 · ${dev.id} 觸控模式鎖定為「手套」`);
                }}
              >
                鎖定手套模式
              </Act>
              <Act
                disabled={dev.bios === "1.04" || dev.st !== "online"}
                hint={dev.bios !== "1.04" ? "與病區基準版本不符" : "已是基準版本"}
                onClick={() => {
                  patch(dev.id, { bios: "1.04", image: "GI-2027.03" });
                  addAudit(`14:06 MIS 王工程師 · ${dev.id} 排程夜間更新 BIOS 1.04／映像 GI-2027.03`);
                }}
              >
                對齊基準版本
              </Act>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-2 text-[18px] font-medium text-white">稽核紀錄</div>
            <ul className="space-y-2">
              {audit.map((a, i) => (
                <li key={i} className="text-[15px] leading-snug text-slate-400">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {guard && (
        <ResetGuard
          key={guard.id + guard.code}
          dev={devs.find((x) => x.id === guard.id)!}
          code={guard.code}
          risks={risksOf(devs.find((x) => x.id === guard.id)!)}
          onAudit={addAudit}
          onCancel={() => {
            addAudit(`14:05 MIS 王工程師 · 取消 ${guard.id} OOB 硬體重置`);
            setGuard(null);
          }}
          onConfirm={(leader) => {
            addAudit(`14:05 ${leader} 授權 · MIS 王工程師 對 ${guard.id} 執行 OOB 硬體重置（已通知床邊）`);
            setGuard(null);
            oobReset(guard.id, "hard");
          }}
        />
      )}
    </div>
  );
}

function ResetGuard({
  dev,
  code,
  risks,
  onAudit,
  onCancel,
  onConfirm,
}: {
  dev: Dev;
  code: string;
  risks: string[];
  onAudit: (m: string) => void;
  onCancel: () => void;
  onConfirm: (leader: string) => void;
}) {
  const leader = LEADERS[dev.id.startsWith("ER") ? "ER" : "ICU"];
  const [idIn, setIdIn] = useState("");
  const [codeIn, setCodeIn] = useState("");
  const [called, setCalled] = useState(false);
  const [pin, setPin] = useState("");
  const [fails, setFails] = useState(0);
  const [err, setErr] = useState("");
  const locked = fails >= 3;
  const step1 = idIn.trim().toUpperCase() === dev.id && codeIn === code;
  const ready = step1 && called && pin.length === 6 && !locked;

  const submit = () => {
    if (!ready) return;
    if (pin !== DEMO_PIN) {
      const n = fails + 1;
      setFails(n);
      setPin("");
      setErr(n >= 3 ? "PIN 連續錯誤 3 次：授權鎖定 5 分鐘，並已通知資安與護理部" : `PIN 錯誤（剩 ${3 - n} 次）`);
      onAudit(`14:05 系統 · ${dev.id} 護理長授權 PIN 錯誤（第 ${n} 次）`);
      return;
    }
    onConfirm(`${leader.id} ${leader.name}`);
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-[860px] rounded-2xl border border-amber-400/40 bg-[#111a22] p-7 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-amber-400 px-2.5 py-1 text-[15px] font-semibold text-black">防呆攔截</span>
          <span className="text-[24px] font-semibold text-white">OOB 硬體重置 {dev.id}</span>
          <span className="text-[16px] text-slate-400">{dev.loc}</span>
        </div>
        <ul className="mt-4 space-y-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-[16px] text-amber-100">
          {risks.map((r) => (
            <li key={r}>⚠ {r}</li>
          ))}
          <li className="text-[14px] text-amber-200/70">硬體重置等同拔電重開：畫面上未送出的紀錄會遺失，請先聯繫床邊。</li>
        </ul>

        <div className="mt-5 grid grid-cols-2 gap-5">
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-[16px] font-medium text-white">① 雙重確認碼</div>
            <div className="mt-1 text-[13px] text-slate-400">輸入設備編號＋本次一次性確認碼，避免選錯設備</div>
            <div className="mt-3 flex items-center gap-2 text-[14px] text-slate-400">
              一次性確認碼
              <span className="rounded-md bg-white/10 px-3 py-1 font-mono text-[22px] tracking-[0.3em] text-white">{code}</span>
            </div>
            <input
              value={idIn}
              onChange={(e) => setIdIn(e.target.value)}
              placeholder={`輸入設備編號（${dev.id}）`}
              className="mt-3 h-[48px] w-full rounded-lg border border-white/15 bg-black/40 px-3 font-mono text-[18px] text-white outline-none focus:border-cyan-400"
            />
            <input
              value={codeIn}
              onChange={(e) => setCodeIn(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="輸入 4 位確認碼"
              inputMode="numeric"
              className="mt-2 h-[48px] w-full rounded-lg border border-white/15 bg-black/40 px-3 font-mono text-[18px] tracking-[0.3em] text-white outline-none focus:border-cyan-400"
            />
            <div className={`mt-2 text-[14px] ${step1 ? "text-emerald-300" : "text-slate-500"}`}>{step1 ? "✓ 設備與確認碼相符" : "尚未相符"}</div>
          </div>

          <div className={`rounded-xl border border-white/10 bg-black/30 p-4 ${step1 ? "" : "pointer-events-none opacity-40"}`}>
            <div className="text-[16px] font-medium text-white">② 值班護理長授權</div>
            <div className="mt-1 text-[13px] text-slate-400">由 {leader.id} {leader.name} 在旁輸入個人 PIN（MIS 不得代輸）</div>
            <label className="mt-3 flex cursor-pointer items-start gap-2 text-[15px] text-slate-200">
              <input type="checkbox" checked={called} onChange={(e) => setCalled(e.target.checked)} className="mt-1 h-5 w-5 accent-cyan-400" />
              已電話聯繫床邊護理師：病人安全、紀錄已送出{dev.pump ? "、幫浦已確認可獨立運作" : ""}
            </label>
            <input
              type="password"
              value={pin}
              disabled={locked}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, "").slice(0, 6));
                setErr("");
              }}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="護理長 PIN（6 位）"
              inputMode="numeric"
              className="mt-3 h-[48px] w-full rounded-lg border border-white/15 bg-black/40 px-3 font-mono text-[20px] tracking-[0.4em] text-white outline-none focus:border-cyan-400 disabled:opacity-40"
            />
            <div className="mt-2 min-h-[20px] text-[14px] text-red-300">{err}</div>
            <div className="text-[12px] text-slate-500">DEMO PIN：{DEMO_PIN}</div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="h-[56px] rounded-xl border border-white/15 px-6 text-[18px] text-slate-200 hover:bg-white/10">
            取消
          </button>
          <button
            onClick={submit}
            disabled={!ready}
            className="h-[56px] rounded-xl bg-red-600 px-8 text-[18px] font-semibold text-white hover:bg-red-500 disabled:opacity-30"
          >
            授權並執行硬體重置
          </button>
        </div>
      </div>
    </div>
  );
}

function Act({
  children,
  onClick,
  disabled,
  hint,
  tone,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  hint?: string;
  tone?: "cyan";
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-[76px] flex-col items-center justify-center rounded-xl border text-[18px] font-medium transition disabled:opacity-35 ${
        tone === "cyan"
          ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100 hover:bg-cyan-500/25"
          : "border-white/15 bg-white/5 text-slate-100 hover:bg-white/10"
      }`}
    >
      {children}
      {hint && <span className="text-[12px] font-normal text-slate-400">{hint}</span>}
    </button>
  );
}
