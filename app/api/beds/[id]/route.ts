import type { NextRequest } from "next/server";
import { denyUnlessWriter } from "@/lib/auth";
import { COL, getDb } from "@/lib/mongo";
import { BED_IDS, type Bed } from "@/lib/ward";

/** 更新一床的病人資料（生命徵象、隔離、用藥與給藥狀態） */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/beds/[id]">) {
  const deny = await denyUnlessWriter();
  if (deny) return deny;
  const { id } = await ctx.params;
  if (!BED_IDS.includes(id)) return Response.json({ error: "未知床號" }, { status: 404 });
  const body = (await req.json().catch(() => null)) as Bed | null;
  if (!body || body.id !== id || !Array.isArray(body.meds)) return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  try {
    const db = await getDb();
    await db.collection(COL.patients).replaceOne({ _id: id as never }, { ...body, updatedAt: new Date() }, { upsert: true });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[api/beds]", e);
    return Response.json({ error: "儲存失敗" }, { status: 503 });
  }
}
