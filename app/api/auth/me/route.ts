import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";

/** 目前登入者；未登入回傳 user: null（不視為錯誤，訪客仍可瀏覽） */
export async function GET() {
  await connection();
  const u = await getCurrentUser().catch(() => null);
  return Response.json({ user: u ? { email: u.email, name: u.name, picture: u.picture, canWrite: u.canWrite } : null });
}
