/** 病區示意資料（非真實病患）與型別；伺服器初始化資料庫與前端共用 */

export type MedStatus = "done" | "due" | "overdue" | "running" | "sched" | "held";
export type Med = {
  id: string;
  time: string;
  drug: string;
  dose: string;
  route: string;
  status: MedStatus;
  by?: string;
  high?: boolean; // 高警訊藥品 → 雙人核對
  verifier?: string; // 第二核對人
  held?: string; // 延遲原因
  ack?: boolean; // 已確認「注意」等級警示
  override?: string; // 禁忌經醫師覆核放行
};
export type Bed = {
  id: string;
  name: string;
  dob: string; // 出生年月日 YYYY-MM-DD
  sex: string;
  ids?: string[]; // 身份標示：未成年、外籍需通譯、失智…
  dnr?: string; // DNR 簽署日
  conds?: string[]; // 疾病史／先天疾病（來源：HIS 問題清單）
  cg: { rel: string; name: string; phone: string }; // 照護者／聯絡人
  dx: string;
  allergy: string;
  hr: number;
  spo2: number;
  bp: string;
  rr: number;
  temp: number;
  iso?: string;
  from?: string;
  meds: Med[];
};

/** 示意資料，非真實病患 */
export const BEDS0: Bed[] = [
  { id: "801-1", conds: ["消化道出血病史"], name: "王○明", dob: "1954-03-12", sex: "男", ids: ["失智症・需家屬陪同"], cg: { rel: "子", name: "王○偉", phone: "0921-***-334" }, dx: "急性心肌梗塞 PCI 術後", allergy: "無", hr: 78, spo2: 98, bp: "118/76", rr: 16, temp: 36.8, meds: [
    { id: "01a", time: "08:00", drug: "Aspirin", dose: "100 mg", route: "PO", status: "done", by: "N1011 08:04" },
    { id: "01b", time: "14:00", drug: "Clopidogrel", dose: "75 mg", route: "PO", status: "due" },
    { id: "01c", time: "21:00", drug: "Atorvastatin", dose: "40 mg", route: "PO", status: "sched" },
  ] },
  { id: "801-2", name: "陳○華", dob: "1968-07-21", sex: "男", cg: { rel: "妻", name: "陳林○美", phone: "0933-***-210" }, dx: "COPD 急性惡化", allergy: "無", hr: 92, spo2: 93, bp: "132/84", rr: 22, temp: 37.4, meds: [
    { id: "02a", time: "12:00", drug: "Methylprednisolone", dose: "40 mg", route: "IV", status: "done", by: "N1023 12:05" },
    { id: "02b", time: "14:00", drug: "Ipratropium 吸入", dose: "0.5 mg", route: "INH", status: "due" },
    { id: "02c", time: "18:00", drug: "Ceftriaxone", dose: "2 g", route: "IV", status: "sched" },
  ] },
  { id: "802-1", conds: ["先天性長 QT 症候群"], name: "林○芳", dob: "1981-05-02", sex: "女", ids: ["外籍・需通譯（越南語）"], cg: { rel: "夫", name: "阮○雄", phone: "0978-***-552" }, dx: "糖尿病酮酸中毒", allergy: "Penicillin", hr: 104, spo2: 99, bp: "110/70", rr: 24, temp: 37.0, meds: [
    { id: "03a", time: "持續", drug: "Regular Insulin 幫浦", dose: "4 U/hr", route: "IV", status: "running", high: true },
    { id: "03b", time: "13:30", drug: "KCl 補充", dose: "20 mEq", route: "IV", status: "overdue", high: true },
    { id: "03c", time: "14:00", drug: "Ondansetron", dose: "4 mg", route: "IV", status: "due" },
  ] },
  { id: "802-2", name: "吳○婷", dob: "1975-10-08", sex: "女", cg: { rel: "姊", name: "吳○雯", phone: "0912-***-807" }, dx: "蜘蛛膜下腔出血", allergy: "無", hr: 85, spo2: 98, bp: "116/72", rr: 16, temp: 37.1, from: "806-1", meds: [
    { id: "07a", time: "12:00", drug: "Nimodipine", dose: "60 mg", route: "PO", status: "done", by: "N1023 12:01" },
    { id: "07b", time: "16:00", drug: "Nimodipine", dose: "60 mg", route: "PO", status: "sched" },
    { id: "07c", time: "20:00", drug: "Levetiracetam", dose: "500 mg", route: "IV", status: "sched" },
  ] },
  { id: "803-1", conds: ["肝硬化 Child-Pugh B"], name: "李○玲", dob: "1959-01-25", sex: "女", cg: { rel: "女", name: "李○萱", phone: "0955-***-163" }, dx: "敗血性休克（肺炎）", allergy: "Sulfa", hr: 118, spo2: 86, bp: "98/58", rr: 26, temp: 38.6, iso: "接觸隔離", meds: [
    { id: "05a", time: "持續", drug: "Norepinephrine", dose: "8 mcg/min", route: "IV", status: "running", high: true },
    { id: "05b", time: "13:00", drug: "Acetaminophen", dose: "500 mg", route: "PO", status: "overdue" },
    { id: "05c", time: "14:00", drug: "Meropenem", dose: "1 g", route: "IV", status: "due" },
  ] },
  { id: "805-1", conds: ["慢性腎病 第 4 期"], name: "張○德", dob: "1960-09-30", sex: "男", cg: { rel: "妻", name: "張○珠", phone: "0910-***-441" }, dx: "心房顫動合併心衰竭", allergy: "Sulfa", hr: 104, spo2: 95, bp: "146/90", rr: 20, temp: 36.6, meds: [
    { id: "04a", time: "10:00", drug: "Furosemide", dose: "40 mg", route: "IV", status: "done", by: "N1023 10:02" },
    { id: "04b", time: "14:00", drug: "Digoxin", dose: "0.125 mg", route: "PO", status: "due" },
    { id: "04c", time: "20:00", drug: "Enoxaparin", dose: "60 mg", route: "SC", status: "sched", high: true },
  ] },
  { id: "805-2", conds: ["G6PD 缺乏症（蠶豆症）"], name: "王○明", dob: "2010-06-18", sex: "男", ids: ["未成年"], cg: { rel: "母・法定代理人", name: "王○華", phone: "0988-***-679" }, dx: "機車車禍多處骨折術後", allergy: "無", hr: 71, spo2: 97, bp: "124/80", rr: 14, temp: 36.9, meds: [
    { id: "06a", time: "持續", drug: "Morphine PCA", dose: "1 mg/次", route: "IV", status: "running", high: true },
    { id: "06b", time: "14:00", drug: "TMP-SMX（Baktar）", dose: "1 錠", route: "PO", status: "due" },
    { id: "06c", time: "14:00", drug: "Cefazolin", dose: "1 g", route: "IV", status: "due" },
  ] },
  { id: "805-3", name: "劉○宏", dob: "1947-02-14", sex: "男", dnr: "2026-11-20", cg: { rel: "子", name: "劉○成", phone: "0936-***-028" }, dx: "吸入性肺炎", allergy: "Penicillin", hr: 60, spo2: 96, bp: "128/82", rr: 18, temp: 37.8, meds: [
    { id: "08a", time: "10:00", drug: "Levofloxacin", dose: "750 mg", route: "IV", status: "done", by: "N1011 10:06" },
    { id: "08b", time: "14:00", drug: "Heparin", dose: "5000 U", route: "SC", status: "due", high: true },
    { id: "08c", time: "14:00", drug: "Acetylcysteine 吸入", dose: "3 mL", route: "INH", status: "due" },
  ] },
];


export const BED_IDS = BEDS0.map((b) => b.id);

export const NOTES0: Record<string, { t: string; m: string; tone?: "red" | "amber" }[]> = {
  "803-1": [{ t: "13:40", m: "血壓偏低，已通知值班醫師 · N1023" }],
};
