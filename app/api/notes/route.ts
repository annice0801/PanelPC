import type { NextRequest } from "next/server";
import { denyUnlessWriter, getCurrentUser } from "@/lib/auth";
import { COL, getDb } from "@/lib/mongo";
import { BED_IDS } from "@/lib/ward";

/** 新增護理紀錄（只新增，不提供修改或刪除） */
export async function POST(req: NextRequest) {
  const deny = await denyUnlessWriter();
  if (deny) return deny;
  const account = (await getCurrentUser())!.email;
  const b = (await req.json().catch(() => null)) as { bed?: string; t?: string; m?: string; tone?: string; nurse?: string } | null;
  if (!b?.bed || !BED_IDS.includes(b.bed) || typeof b.m !== "string" || !b.m.trim()) {
    return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  }
  const tone = b.tone === "red" || b.tone === "amber" ? b.tone : undefined;
  try {
    const db = await getDb();
    await db.collection(COL.notes).insertOne({
      bed: b.bed,
      t: String(b.t ?? "").slice(0, 5),
      m: b.m.slice(0, 1000),
      tone,
      nurse: String(b.nurse ?? "").slice(0, 20),
      account, // 實際登入的帳號（與畫面上的護理師工號分開記錄）
      createdAt: new Date(),
    });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[api/notes]", e);
    return Response.json({ error: "儲存失敗" }, { status: 503 });
  }
}
