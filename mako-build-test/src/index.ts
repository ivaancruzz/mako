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