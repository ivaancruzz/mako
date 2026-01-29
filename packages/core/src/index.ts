/**
 * @mako/core
 * 
 * Extensible CMS Framework - Runtime Agnostic Core
 * 
 * Este paquete es el núcleo de Mako CMS.
 * Exporta todo lo necesario para que cualquier entorno
 * (Cloudflare Workers, Node.js, Deno, Bun) pueda ejecutarlo.
 * 
 * @example
 * ```ts
 * import { createMako, type MakoManifest, type MakoContext } from '@mako/core';
 * 
 * // Define tus handlers
 * const GET = (ctx: MakoContext) => ctx.hono.json({ ok: true });
 * const POST = (ctx: MakoContext) => ctx.hono.json({ created: true });
 * 
 * const manifest: MakoManifest = {
 *   db: kyselyInstance,
 *   fileRoutes: [
 *     { path: '/hello', handlers: { GET, POST } }
 *   ],
 * };
 * 
 * const mako = createMako(manifest);
 * 
 * // Cloudflare Workers
 * export default { fetch: mako.fetch };
 * ```
 */

// =============================================================================
// FACTORY
// =============================================================================
export { createMako } from './server.js';

// =============================================================================
// TYPES
// =============================================================================
export type {
  // Database
  DatabaseSchema,
  DatabaseInstance,
  
  // API Routes (legacy)
  HttpMethod,
  MakoContext,
  RouteHandler,
  ApiRoute,
  
  // File-Based Routing
  RouteHandlers,
  FileRoute,
  
  // Configuration
  DatabaseConfig,
  RoutesConfig,
  MakoConfig,
  
  // Manifest & Instance
  MakoManifest,
  MakoInstance,
} from './types.js';

