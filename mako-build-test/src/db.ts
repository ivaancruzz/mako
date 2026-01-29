import { Kysely } from 'kysely';
import { D1Dialect } from 'kysely-d1';
import type { Database } from './schema.js';

export interface Env {
  DB: D1Database;
}

export function createDatabase(env: Env): Kysely<Database> {
  return new Kysely<Database>({
    dialect: new D1Dialect({
      database: env.DB,
    }),
  });
}