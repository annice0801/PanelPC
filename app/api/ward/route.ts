import { connection } from "next/server";
import { denyUnlessWriter, getCurrentUser } from "@/lib/auth";
import { COL, getDb } from "@/lib/mongo";
import { BEDS0, NOTES0, type Bed } from "@/lib/ward";

type NoteDoc = { bed: string; t: string; m: string; tone?: "red" | "amber"; nurse?: string; createdAt: Date };

/** 讀取整個病區：病人＋用藥＋本次示範期間的護理紀錄；資料庫為空時自動寫入示意資料 */
export async function GET() {
  await connection();
  try {
    const db = await getDb();
    const patients = db.collection<Bed & { _id: string }>(COL.patients);
    if ((await patients.countDocuments()) === 0) {
      // 資料庫還沒有資料：只有可寫入的使用者會觸發初始化，訪客直接看示意資料
      const u = await getCurrentUser().catch(() => null);
      if (!u?.canWrite) return Response.json({ beds: BEDS0, notes: NOTES0 });
      await seed();
    }
    const beds = await patients.find({}, { projection: { _id: 0 } }).toArray();
    const order = BEDS0.map((b) => b.id);
    beds.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

    const meta = await db.collection<{ _id: string; resetAt: Date }>(COL.meta).findOne({ _id: "ward" });
    const since = meta?.resetAt ?? new Date(0);
    const docs = await db
      .collection<NoteDoc>(COL.notes)
      .find({ createdAt: { $gte: since } })
      .sort({ createdAt: -1 })
      .limit(500)
      .toArray();
    const notes: Record<string, { t: string; m: string; tone?: "red" | "amber" }[]> = {};
    for (const n of docs) (notes[n.bed] ??= []).push({ t: n.t, m: n.m, tone: n.tone });

    return Response.json({ beds, notes });
  } catch (e) {
    console.error("[api/ward]", e);
    return Response.json({ error: "資料庫連線失敗" }, { status: 503 });
  }
}

/** 重置示範資料：病人與用藥回到初始；舊的護理紀錄與稽核紀錄保留（不刪除），只是不再顯示 */
export async function POST() {
  const deny = await denyUnlessWriter();
  if (deny) return deny;
  try {
    await seed();
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[api/ward reset]", e);
    return Response.json({ error: "重置失敗" }, { status: 503 });
  }
}

async function seed() {
  const db = await getDb();
  const now = new Date();
  await db.collection(COL.patients).deleteMany({});
  await db.collection(COL.patients).insertMany(BEDS0.map((b) => ({ _id: b.id, ...b }) as unknown as Bed));
  await db.collection<{ _id: string; resetAt: Date }>(COL.meta).updateOne({ _id: "ward" }, { $set: { resetAt: now } }, { upsert: true });
  const notes = Object.entries(NOTES0).flatMap(([bed, list]) => list.map((n) => ({ bed, ...n, nurse: "seed", createdAt: now })));
  if (notes.length) await db.collection(COL.notes).insertMany(notes);
  await db.collection(COL.audit).insertOne({ t: "", m: "示範資料已重置", createdAt: now });
}
