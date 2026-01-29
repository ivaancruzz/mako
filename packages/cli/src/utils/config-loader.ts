import fs from 'fs-extra';
import path from 'path';

export type MakoTarget = 'cloudflare' | 'vps';

export interface MakoConfig {
  target: MakoTarget;
}

export async function loadConfig(projectRoot: string): Promise<MakoConfig> {
  // Strategy 1: Look for wrangler.toml (Cloudflare)
  if (await fs.pathExists(path.join(projectRoot, 'wrangler.toml'))) {
    return { target: 'cloudflare' };
  }

  // Strategy 2: Default to VPS
  // TODO: Add mako.config.ts support in the future
  return { target: 'vps' };
}
