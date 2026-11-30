import { Card, SlideHeader } from "../ui";

type State = "NORMAL" | "ALERT" | "NIGHT" | "CLEAN";

const ROWS: { s: State; zh: string; enter: string; screen: string; touch: string; sound: string; exit: string }[] = [
  { s: "NORMAL", zh: "正常監控", enter: "開機／照度 ≥ 50 lux 持續 5 秒／警報確認完畢", screen: "白底高對比，依房號分組的 8 床總覽＋病人用藥", touch: "全開", sound: "僅中、高優先提示", exit: "警報、照度、清潔鍵" },
  { s: "ALERT", zh: "緊急警示", enter: "HIS 推送中／高優先事件", screen: "頂部 96 px 橫幅＋床旁紅燈＋LED 燈條；長按「我來處理」後顯示處理人與計時", touch: "全開；接手需長按 1 秒（88 px）", sound: "高優先重複、中優先單次；有人接手即停止", exit: "評估結案：誤報（選原因）／穩定觀察（排 15 分再評估）／通報醫師" },
  { s: "NIGHT", zh: "夜間護眼", enter: "ALS < 20 lux 持續 5 秒", screen: "深色低藍光，亮度降至 20 nits，數值改暖色；無純白元素", touch: "全開", sound: "音量降至夜間設定（−10 dB）", exit: "≥ 50 lux 持續 5 秒（遲滯防閃爍）" },
  { s: "CLEAN", zh: "清潔鎖定", enter: "側邊清潔鍵長按 2 秒／偵測擦拭手勢", screen: "全螢幕 30 秒倒數環；警報橫幅照常顯示", touch: "全部丟棄", sound: "警報音照常", exit: "30 秒逾時，或再長按 2 秒" },
];

const NODES: Record<State, { x: number; y: number; color: string }> = {
  NORMAL: { x: 58, y: 110, color: "#34d399" },
  NIGHT: { x: 200, y: 32, color: "#818cf8" },
  ALERT: { x: 200, y: 188, color: "#f87171" },
  CLEAN: { x: 342, y: 110, color: "#22d3ee" },
};
const EDGES: { a: State; b: State; label: string; lx: number; ly: number; anchor: "start" | "end" }[] = [
  { a: "NORMAL", b: "NIGHT", label: "<20 lux × 5 s", lx: 118, ly: 62, anchor: "end" },
  { a: "NORMAL", b: "ALERT", label: "HIS 推送 ⇄ 長按確認", lx: 116, ly: 168, anchor: "end" },
  { a: "NIGHT", b: "ALERT", label: "警報覆蓋", lx: 206, ly: 114, anchor: "start" },
  { a: "NIGHT", b: "CLEAN", label: "清潔鍵 2 s", lx: 282, ly: 62, anchor: "start" },
  { a: "ALERT", b: "CLEAN", label: "擦拭偵測", lx: 284, ly: 168, anchor: "start" },
];

const mm = (px: number) => (px * 0.248).toFixed(1);

export default function HmiSpec({ goClinical }: { goClinical: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <SlideHeader
        no="3"
        title="軟體 / HMI 降噪規範：護理站畫面狀態機"
        sub="四個狀態互斥顯示、可疊加條件：CLEAN 可由任一狀態進入，解鎖後回到原狀態；ALERT 優先於 NIGHT 顯示。"
      />
      <div className="flex gap-4">
        <Card className="min-w-0 flex-1 overflow-hidden">
          <div className="grid grid-cols-[96px_1.2fr_1.5fr_1fr_1fr_1fr] gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] text-slate-500">
            <span>狀態</span>
            <span>進入條件</span>
            <span>畫面行為</span>
            <span>觸控</span>
            <span>聲音</span>
            <span>離開條件</span>
          </div>
          {ROWS.map((r) => (
            <div key={r.s} className="grid grid-cols-[96px_1.2fr_1.5fr_1fr_1fr_1fr] gap-3 border-b border-white/5 px-4 py-2.5 text-[12.5px] leading-snug last:border-0">
              <span>
                <span className="block font-medium text-white">{r.zh}</span>
                <span className="font-mono text-[10px]" style={{ color: NODES[r.s].color }}>
                  {r.s}
                </span>
              </span>
              <span className="text-slate-300">{r.enter}</span>
              <span className="text-slate-100">{r.screen}</span>
              <span className="text-slate-300">{r.touch}</span>
              <span className="text-slate-300">{r.sound}</span>
              <span className="text-slate-300">{r.exit}</span>
            </div>
          ))}
        </Card>
        <Card className="w-[400px] shrink-0 p-3">
          <svg viewBox="0 0 400 214" className="w-full">
            <defs>
              <marker id="arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="#475569" />
              </marker>
            </defs>
            {EDGES.map((e) => (
              <g key={e.a + e.b}>
                <line x1={NODES[e.a].x} y1={NODES[e.a].y} x2={NODES[e.b].x} y2={NODES[e.b].y} stroke="#475569" strokeWidth={1.5} markerEnd="url(#arr2)" markerStart="url(#arr2)" />
                <text x={e.lx} y={e.ly} fill="#94a3b8" fontSize={10.5} textAnchor={e.anchor}>
                  {e.label}
                </text>
              </g>
            ))}
            {ROWS.map((r) => {
              const n = NODES[r.s];
              return (
                <g key={r.s}>
                  <rect x={n.x - 48} y={n.y - 20} width={96} height={40} rx={8} fill="#0f172a" stroke={n.color} strokeWidth={1.5} />
                  <text x={n.x} y={n.y - 3} textAnchor="middle" fill="#fff" fontSize={12} fontWeight={600}>
                    {r.zh}
                  </text>
                  <text x={n.x} y={n.y + 12} textAnchor="middle" fill={n.color} fontSize={9} fontFamily="monospace">
                    {r.s}
                  </text>
                </g>
              );
            })}
          </svg>
          <button onClick={goClinical} className="mt-2 w-full rounded-lg border border-cyan-400/40 bg-cyan-500/10 py-2 text-[13px] text-cyan-100 hover:bg-cyan-500/20">
            到「臨床護理站」實際操作 →
          </button>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3">
        {[
          ["熱區下限", "48 px", `${mm(48)} mm · 所有可點元素`],
          ["一般按鈕", "56–64 px", `${mm(64)} mm · 分頁、給藥確認`],
          ["關鍵操作", "88 px", `${mm(88)} mm · 警報確認，長按 1 秒`],
          ["元素間距", "≥ 12 px", `${mm(12)} mm · 避免相鄰誤觸`],
        ].map(([a, b, c]) => (
          <Card key={a} className="px-4 py-3">
            <div className="text-[11px] text-slate-500">{a}</div>
            <div className="font-mono text-xl text-white">{b}</div>
            <div className="text-[11px] text-slate-500">{c}</div>
          </Card>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3 text-[12.5px]">
        {[
          ["升級與通報", "無人接手：2 分鐘推播組長、4 分鐘自動撥值班醫師；醫師 20 秒未接改撥二線，再未接啟動 RRT。手動通報有 5 秒取消窗，10 分鐘內同床重複通報需長按 2 秒。"],
          ["燈號語意", "紅＝緊急未處理／Code Blue、藍＝已通報醫師、黃＝需注意（中優先、已接手、呼叫鈴、逾時給藥）、綠＝正常。同一床只亮最嚴重的一種。"],
          ["防誤觸", "給藥、接手、通報醫師長按 1 秒；Code Blue 長按 2 秒；高警訊藥品須第二人刷卡；藥物禁忌需醫師刷卡覆核；滑動 > 10 px 取消點擊。"],
        ].map(([a, b]) => (
          <Card key={a} className="px-4 py-3">
            <div className="font-medium text-white">{a}</div>
            <div className="mt-1 leading-relaxed text-slate-400">{b}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
