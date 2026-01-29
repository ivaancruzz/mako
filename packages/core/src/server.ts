/**
 * @mako/core - Server Factory
 * 
 * Implementación de la fábrica createMako.
 * Toma un Manifiesto y retorna una instancia de Hono configurada.
 * 
 * IMPORTANTE: Este módulo es RUNTIME AGNOSTIC.
 * NO puede importar fs, path, ni APIs de Node/Cloudflare.
 */

import { Hono } from 'hono';
import type {
  DatabaseSchema,
  FileRoute,
  HttpMethod,
  MakoContext,
  MakoInstance,
  MakoManifest,
} from './types.js';

/**
 * Configuración por defecto que se aplica si el usuario no especifica valores.
 */
const DEFAULT_CONFIG = {
  routes: {
    apiBasePath: '/api',
    adminBasePath: '/admin',
  },
} as const;

/**
 * Mapea los métodos HTTP a los métodos de Hono.
 */
const METHOD_MAP: Record<HttpMethod, 'get' | 'post' | 'put' | 'patch' | 'delete'> = {
  GET: 'get',
  POST: 'post',
  PUT: 'put',
  PATCH: 'patch',
  DELETE: 'delete',
};

/**
 * Registra una ruta file-based en el router de Hono.
 */
function registerFileRoute<T extends DatabaseSchema>(
  router: Hono,
  route: FileRoute<T>,
  db: MakoManifest<T>['db']
): void {
  // Solo iteramos sobre las keys que son métodos HTTP válidos
  for (const method in route.handlers) {
    const handler = (route.handlers as any)[method];
    const honoMethod = METHOD_MAP[method as HttpMethod];

    if (honoMethod && typeof handler === 'function') {
      router[honoMethod](route.path, async (c) => {
        const makoContext: MakoContext<T> = { hono: c, db };
        return handler(makoContext);
      });
    }
  }
}

/**
 * createMako - La Fábrica Principal
 * 
 * Esta función toma un MakoManifest y construye una instancia de Hono
 * con todas las rutas registradas y la DB inyectada en cada handler.
 * 
 * Soporta dos formatos de rutas:
 * - `apiRoutes`: Formato legacy (un handler por ruta)
 * - `fileRoutes`: File-based routing (múltiples handlers por archivo)
 * 
 * @param manifest - El manifiesto con la configuración del sistema
 * @returns MakoInstance con el router de Hono listo para usar
 * 
 * @example
 * ```ts
 * // File-based routing (recomendado)
 * const mako = createMako({
 *   db: kyselyInstance,
 *   fileRoutes: [
 *     { path: '/users', handlers: { GET: listUsers, POST: createUser } },
 *     { path: '/users/:id', handlers: { GET: getUser, DELETE: deleteUser } },
 *   ],
 * });
 * 
 * // Cloudflare Workers
 * export default { fetch: mako.fetch };
 * ```
 */
export function createMako<T extends DatabaseSchema>(
  manifest: MakoManifest<T>
): MakoInstance {
  const { db, apiRoutes, fileRoutes, config } = manifest;
  
  // Merge config con defaults
  const mergedConfig = {
    ...DEFAULT_CONFIG,
    ...config,
    routes: {
      ...DEFAULT_CONFIG.routes,
      ...config?.routes,
    },
  };
  
  const { apiBasePath } = mergedConfig.routes;
  
  // Crear la aplicación principal de Hono
  const app = new Hono();
  
  // Crear un sub-router para la API
  const apiRouter = new Hono();
  
  // Registrar rutas file-based (formato nuevo, recomendado)
  if (fileRoutes) {
    for (const route of fileRoutes) {
      registerFileRoute(apiRouter, route, db);
    }
  }
  
  // Registrar rutas legacy (formato antiguo, deprecated)
  if (apiRoutes) {
    for (const route of apiRoutes) {
      const honoMethod = METHOD_MAP[route.method];
      
      apiRouter[honoMethod](route.path, async (c) => {
        const makoContext: MakoContext<T> = { hono: c, db };
        return route.handler(makoContext);
      });
    }
  }
  
  // Montar el router de la API bajo el base path
  app.route(apiBasePath, apiRouter);
  
  // Health check básico en la raíz de la API
  app.get(`${apiBasePath}/health`, (c) => {
    return c.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '0.0.1',
    });
  });
  
  return {
    app,
    fetch: app.fetch.bind(app),
  };
}

