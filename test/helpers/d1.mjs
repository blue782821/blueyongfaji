// 測試用的假 D1：用 Node 內建的 SQLite 開一個只在記憶體裡的資料庫，
// 介面跟 Cloudflare D1 一樣（prepare → bind → first / all / run），所以跑的是真的 SQL。
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function memoryD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../../worker/schema.sql", import.meta.url), "utf8"));
  const statement = (sql, params = []) => ({
    bind: (...values) => statement(sql, values),
    first: async () => db.prepare(sql).get(...params) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...params) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...params).changes) } }),
  });
  return {
    prepare: (sql) => statement(sql),
    rows: (sql) => db.prepare(sql).all(),
  };
}
