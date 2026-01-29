import * as p from '@clack/prompts';
import pc from 'picocolors';
import fs from 'fs-extra';
import path from 'path';
import { execa } from 'execa';
import { MakoScanner } from '../utils/scanner.js';

export async function startDev() {
  p.intro(pc.bgCyan(pc.black(' Mako CMS - Dev Mode ')));

  const projectRoot = process.cwd();
  const scanner = new MakoScanner(projectRoot);

  // 1. Initial scan
  try {
    await scanner.scan();
  } catch (error) {
    console.error(pc.red('Error during initial scan:'), error);
  }

  // 2. Start route watcher
  const watcher = scanner.watch();

  // 3. Detect & Start Environment Server
  let devProcess: any = null;
  let devUrl = 'http://localhost:8787'; // Default for Wrangler

  if (fs.existsSync(path.join(projectRoot, 'wrangler.toml'))) {
    p.log.info(pc.blue('Detected Cloudflare environment. Launching Wrangler...'));
    
    devProcess = execa('npx', ['wrangler', 'dev'], {
      stdio: 'inherit',
      env: { ...process.env, FORCE_COLOR: 'true' }
    });
  } else {
    p.log.warn('No infrastructure configuration detected (wrangler.toml). Only scanner active.');
  }

  p.note(
    `API: ${pc.cyan(devUrl + '/api/health')}\nAdmin: ${pc.dim('coming soon')}`,
    'Access URLs'
  );

  // Handle process termination
  const cleanup = async () => {
    p.log.info(pc.yellow('\nStopping Mako dev services...'));
    watcher.close();
    if (devProcess) {
      devProcess.kill('SIGTERM');
    }
  };

  process.on('SIGINT', async () => {
    await cleanup();
    p.outro(pc.cyan('Happy coding! 🦈'));
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await cleanup();
    process.exit(0);
  });

  // Keep alive
  if (devProcess) {
    try {
      await devProcess;
    } catch (e) {
      // Ignore exit errors from wrangler
    }
  }
}
