import initSqlJs from 'sql.js';
import type { SqlDb } from './sql';

/** Real SQLite (WASM) behind the same SqlDb interface the app uses, for tests. */
export async function openTestDb(): Promise<SqlDb> {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  return {
    async run(sql, params = []) {
      db.run(sql, [...params]);
    },
    async all<T>(sql: string, params: readonly (string | number | null)[] = []) {
      const stmt = db.prepare(sql);
      stmt.bind([...params]);
      const rows: T[] = [];
      while (stmt.step()) rows.push(stmt.getAsObject() as T);
      stmt.free();
      return rows;
    },
  };
}
