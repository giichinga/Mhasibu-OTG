import { open } from '@op-engineering/op-sqlite';
import type { SqlDb } from '../../core/storage/sql';

/** Wraps op-sqlite in the tiny SqlDb interface the core expects. */
export function openDatabase(name = 'finapp.db'): SqlDb {
  const db = open({ name });
  return {
    async run(sql, params = []) {
      await db.execute(sql, [...params]);
    },
    async all<T>(sql: string, params: readonly (string | number | null)[] = []) {
      const result = await db.execute(sql, [...params]);
      return result.rows as unknown as T[];
    },
  };
}
