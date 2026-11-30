"use client";

import { useRef, useState } from "react";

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
};

const DEV0: Dev[] = [
  { id: "ICU-A-01", loc: "ICU-A 護理站", st: "online", note: "正常", cpu: 58, vin: 12.1, up: "21 天", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 14, drift: 2 },
  { id: "ICU-A-02", loc: "ICU-A 推車 1", st: "online", note: "正常", cpu: 54, vin: 12.0, up: "21 天", bios: "1.04", image: "GI-2027.03", touch: "手套", clean: 9, drift: 1 },
  { id: "ICU-B-01", loc: "ICU-B 護理站", st: "online", note: "正常", cpu: 61, vin: 12.1, up: "8 天", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 12, drift: 0 },
  { id: "ICU-B-02", loc: "ICU-B 推車 2", st: "hung", note: "OS 無回應 4 分鐘；OOB 通道正常", cpu: 47, vin: 12.0, up: "—", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 6, drift: 3 },
  { id: "ER-01", loc: "急診 檢傷站", st: "warn", note: "CPU 91°C（環境 38°C，靠近暖氣出風口）", cpu: 91, vin: 12.1, up: "3 天", bios: "1.04", image: "GI-2027.03", touch: "濕手", clean: 22, drift: 24 },
  { id: "ER-02", loc: "急診 留觀區", st: "online", note: "正常", cpu: 63, vin: 12.0, up: "14 天", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 18, drift: 4 },
  { id: "ER-03", loc: "急診 推車 3", st: "offline", note: "OOB 回報 DC 輸入 0 V：電源線脫落", cpu: 0, vin: 0, up: "—", bios: "1.04", image: "GI-2027.03", touch: "自動", clean: 0, drift: 0 },
  { id: "ER-04", loc: "急診 急救區", st: "online", note: "正常", cpu: 57, vin: 12.1, up: "30 天", bios: "1.03", image: "GI-2026.11", touch: "手套", clean: 16, drift: 1 },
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
    <div className="flex h-full flex-col bg-[#0b1117] p-6 text-slate-200">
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
                hint={dev.st === "offline" ? "無電源輸入，需現場處理" : "OS 當機時仍可用"}
                onClick={() => oobReset(dev.id, "hard")}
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
