import * as p from '@clack/prompts';
import pc from 'picocolors';
import path from 'path';
import fs from 'fs-extra';
import { build as viteBuild } from 'vite';
import { build as tsupBuild } from 'tsup';
import { MakoScanner } from '../utils/scanner.js';
import { loadConfig } from '../utils/config-loader.js';

export async function startBuild() {
  p.intro(pc.bgCyan(pc.black(' Mako CMS - Production Build ')));

  const projectRoot = process.cwd();
  const scanner = new MakoScanner(projectRoot);

  // 1. Regenerate Manifest
  const s = p.spinner();
  s.start('Syncing manifest & routes...');
  try {
    await scanner.scan();
    s.stop(pc.green('Manifest generated successfully.'));
  } catch (error) {
    s.stop(pc.red('Error generating manifest.'));
    console.error(error);
    process.exit(1);
  }

  // 2. Detect Environment
  s.start('Detecting target environment...');
  const config = await loadConfig(projectRoot);
  s.stop(pc.green(`Target detected: ${pc.bold(config.target.toUpperCase())}`));

  // 3. Bundling
  try {
    if (config.target === 'cloudflare') {
      await buildCloudflare(projectRoot);
    } else if (config.target === 'vps') {
      await buildVPS(projectRoot);
    }
    
    p.outro(pc.cyan('Build completed successfully! 🚀\nOutput directory: ./dist'));
  } catch (error) {
    p.cancel('Build failed.');
    console.error(error);
    process.exit(1);
  }
}

async function buildCloudflare(root: string) {
  p.log.info(pc.blue('Bundling for Cloudflare Workers (Vite SSR)...'));
  
  // Ensure wrangler.toml exists (JIT Infrastructure)
  if (!fs.existsSync(path.join(root, 'wrangler.toml'))) {
    p.log.warn('Missing wrangler.toml. Please run "mako new" to generate one or create it manually.');
    // TODO: Generate JIT if needed, but for now warning is safer than overwriting config
  }

  await viteBuild({
    root,
    configFile: false,
    logLevel: 'info',
    ssr: {
      noExternal: true, // Bundle ALL dependencies for Cloudflare Workers
    },
    build: {
      ssr: true,
      target: 'esnext',
      outDir: 'dist',
      emptyOutDir: true,
      minify: true,
      rollupOptions: {
        input: path.join(root, 'src/index.ts'),
        output: {
          format: 'esm',
          dir: 'dist',
          entryFileNames: '_worker.js' // Standard CF Worker entry
        }
      }
    }
  });
}

async function buildVPS(root: string) {
  p.log.info(pc.blue('Bundling for Node.js (Tsup)...'));
  
  await tsupBuild({
    entry: [path.join(root, 'src/index.ts')],
    format: ['esm'],
    target: 'node20',
    outDir: 'dist',
    clean: true,
    minify: true,
    sourcemap: true,
    splitting: false,
    bundle: true,
    // Externalize dependencies usually needed for node runtime if not bundled
    // But for a portable build, we might want to bundle everything except native modules.
    // Tsup defaults are usually good.
  });
  
  // Generate JIT package.json for prod
  const prodPackageJson = {
    name: 'mako-app-prod',
    type: 'module',
    scripts: {
      start: 'node dist/index.js'
    }
  };
  
  await fs.writeJson(path.join(root, 'dist/package.json'), prodPackageJson, { spaces: 2 });
  p.log.success('Generated dist/package.json for production deployment.');
}
