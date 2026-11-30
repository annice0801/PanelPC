import "server-only";
import { MongoClient, type Db } from "mongodb";

/** 開發模式熱更新時沿用同一條連線，避免連線數暴增 */
const g = globalThis as unknown as { _mongo?: Promise<MongoClient> };

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI 未設定（請放在 .env.local）");
  g._mongo ??= new MongoClient(uri).connect();
  const client = await g._mongo;
  return client.db(); // 使用連線字串內的資料庫名稱（PanelPC）
}

/** 集合名稱 */
export const COL = {
  patients: "patients", // 每床一筆：病人資料、生命徵象、用藥（含給藥狀態）
  notes: "nursing_notes", // 護理紀錄：只新增、不刪改
  audit: "audit_log", // 稽核紀錄：所有操作事件
  meta: "meta", // 示範資料重置時間
} as const;
