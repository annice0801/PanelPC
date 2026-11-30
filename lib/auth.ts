import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";
import { cache } from "react";
import { getDb } from "./mongo";

export const SESSION_COOKIE = "pp_session";
const SESSION_DAYS = 30;

type UserDoc = { _id: ObjectId; googleSub: string; email: string; name: string; picture: string; createdAt: Date; lastLoginAt: Date };
type SessionDoc = { _id: ObjectId; tokenHash: string; userId: ObjectId; createdAt: Date; expiresAt: Date };

let indexed = false;
async function col() {
  const db = await getDb();
  const users = db.collection<UserDoc>("users");
  const sessions = db.collection<SessionDoc>("sessions");
  if (!indexed) {
    indexed = true;
    await Promise.all([
      users.createIndex({ googleSub: 1 }, { unique: true }),
      sessions.createIndex({ tokenHash: 1 }, { unique: true }),
      sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]);
  }
  return { users, sessions };
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** 目前只有 .env.local 的 OWNER_EMAILS（逗號分隔）可以寫入資料庫；之後再依角色開放 */
export function isOwnerEmail(email: string) {
  return (process.env.OWNER_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.trim().toLowerCase());
}

export type CurrentUser = { id: ObjectId; email: string; name: string; picture: string; canWrite: boolean };

export async function upsertUser(p: { sub: string; email: string; name: string; picture: string }) {
  const { users } = await col();
  const now = new Date();
  return users.findOneAndUpdate(
    { googleSub: p.sub },
    { $set: { email: p.email, name: p.name, picture: p.picture, lastLoginAt: now }, $setOnInsert: { _id: new ObjectId(), createdAt: now } },
    { upsert: true, returnDocument: "after" },
  );
}

export async function createSession(userId: ObjectId) {
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const { sessions } = await col();
  await sessions.insertOne({ _id: new ObjectId(), tokenHash: hashToken(token), userId, createdAt: now, expiresAt: new Date(now.getTime() + SESSION_DAYS * 864e5) });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function deleteSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await (await col()).sessions.deleteOne({ tokenHash: hashToken(token) });
  store.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { users, sessions } = await col();
  const s = await sessions.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } });
  if (!s) return null;
  const u = await users.findOne({ _id: s.userId });
  if (!u) return null;
  return { id: u._id, email: u.email, name: u.name, picture: u.picture, canWrite: isOwnerEmail(u.email) };
});

/** 寫入 API 共用檢查：未登入 401、沒有寫入權限 403；通過時回傳 null */
export async function denyUnlessWriter(): Promise<Response | null> {
  const u = await getCurrentUser().catch(() => null);
  if (!u) return Response.json({ error: "請先登入才能存檔" }, { status: 401 });
  if (!u.canWrite) return Response.json({ error: "此帳號沒有寫入權限" }, { status: 403 });
  return null;
}
