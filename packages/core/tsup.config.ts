import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  target: 'es2022',
  // Runtime agnostic - no Node.js APIs
  platform: 'neutral',
  // Tree-shakeable output
  treeshake: true,
});
