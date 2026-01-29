import type { MakoContext } from '@mako/core';

export const GET = (ctx: MakoContext) => {
  return ctx.hono.json({
    status: 'ok',
    engine: 'Mako CMS',
    database: 'SQLite (D1)',
    timestamp: new Date().toISOString()
  });
};