/**
 * Cloudflare D1 Blueprint
 */

export const CLOUDFLARE_D1_BLUEPRINT = {
  'wrangler.toml': (name: string) => `
name = "${name}"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[[d1_databases]]
binding = "DB"
database_name = "${name}-db"
database_id = "YOUR_D1_DATABASE_ID"
  `.trim(),

  'src/db.ts': `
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
  `.trim(),

  'src/index.ts': `
import { createMako } from '@mako/core';
import { createDatabase, type Env } from './db.js';
// @ts-ignore - Este archivo es generado por la CLI
import { manifest } from '../.mako/manifest.js';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const db = createDatabase(env);
    
    const mako = createMako({
      db,
      ...manifest,
    });
    
    return mako.fetch(request);
  },
};
  `.trim(),

  'src/schema.ts': `
/**
 * Extiende este esquema con tus tablas
 */
export interface Database {
  // mako_users: MakoUsersTable; // Próximamente en core
}
  `.trim(),

  'src/api/health.ts': `
import type { MakoContext } from '@mako/core';

export const GET = (ctx: MakoContext) => {
  return ctx.hono.json({
    status: 'ok',
    engine: 'Mako CMS',
    database: 'SQLite (D1)',
    timestamp: new Date().toISOString()
  });
};
  `.trim(),

  'package.json': (name: string) => JSON.stringify({
    name,
    private: true,
    type: "module",
    scripts: {
      "dev": "mako dev",
      "build": "mako build",
      "deploy": "wrangler deploy"
    },
    dependencies: {
      "@mako/core": "C:/Users/icruz/Documents/Ivan/Repositorios/mako-cms/packages/cli",
      "kysely": "^0.28.0",
      "kysely-d1": "^0.4.0"
    },
    devDependencies: {
      "@mako/cli": "C:/Users/icruz/Documents/Ivan/Repositorios/mako-cms/packages/cli",
      "@cloudflare/workers-types": "^4.20250124.0",
      "wrangler": "^4.0.0",
      "typescript": "^5.7.3"
    }
  }, null, 2),

  'tsconfig.json': JSON.stringify({
    compilerOptions: {
      target: "ESNext",
      module: "ESNext",
      moduleResolution: "bundler",
      strict: true,
      skipLibCheck: true,
      lib: ["ESNext", "WebWorker"],
      types: ["@cloudflare/workers-types"]
    }
  }, null, 2)
};
