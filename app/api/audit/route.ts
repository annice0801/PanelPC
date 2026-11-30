import type { NextRequest } from "next/server";
import { COL, getDb } from "@/lib/mongo";

/** 稽核紀錄：裝置上的每一個操作事件（給藥、通報、換班、清潔鎖定…） */
export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as { t?: string; m?: string; tone?: string; nurse?: string } | null;
  if (!b || typeof b.m !== "string") return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  try {
    const db = await getDb();
    await db.collection(COL.audit).insertOne({
      t: String(b.t ?? "").slice(0, 5),
      m: b.m.slice(0, 1000),
      tone: typeof b.tone === "string" ? b.tone.slice(0, 10) : undefined,
      nurse: String(b.nurse ?? "").slice(0, 20),
      createdAt: new Date(),
    });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[api/audit]", e);
    return Response.json({ error: "儲存失敗" }, { status: 503 });
  }
}
