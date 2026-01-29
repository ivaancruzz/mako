/**
 * @mako/core - Domain Types
 * 
 * Este archivo define los contratos fundamentales del sistema.
 * El MakoManifest es el ÚNICO puerto de entrada al Core.
 * 
 * IMPORTANTE: Este módulo es RUNTIME AGNOSTIC.
 * NO puede importar fs, path, ni APIs de Node/Cloudflare.
 */

import type { Context, Hono } from 'hono';
import type { Kysely } from 'kysely';

// =============================================================================
// DATABASE ABSTRACTION
// =============================================================================

/**
 * Tipo genérico para el esquema de la base de datos.
 * El usuario define su propio esquema y lo pasa al Manifiesto.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DatabaseSchema = Record<string, any>;

/**
 * Instancia de Kysely tipada con el esquema del usuario.
 * El Core NUNCA crea esta instancia, solo la recibe.
 */
export type DatabaseInstance<T extends DatabaseSchema = DatabaseSchema> = Kysely<T>;

// =============================================================================
// API ROUTES
// =============================================================================

/**
 * Métodos HTTP soportados para las rutas de la API.
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Contexto extendido que Mako inyecta en cada handler.
 * Incluye la instancia de DB ya configurada.
 */
export interface MakoContext<T extends DatabaseSchema = DatabaseSchema> {
  /** Contexto original de Hono */
  hono: Context;
  /** Instancia de Kysely lista para usar */
  db: DatabaseInstance<T>;
}

/**
 * Función handler para una ruta de la API.
 * Recibe el contexto de Mako y retorna una Response.
 */
export type RouteHandler<T extends DatabaseSchema = DatabaseSchema> = (
  ctx: MakoContext<T>
) => Response | Promise<Response>;

/**
 * Definición de una ruta de API (formato legacy).
 * @deprecated Usar FileRoute con file-based routing
 */
export interface ApiRoute<T extends DatabaseSchema = DatabaseSchema> {
  /** Path de la ruta (e.g., "/users", "/users/:id") */
  path: string;
  /** Método HTTP */
  method: HttpMethod;
  /** Handler de la ruta */
  handler: RouteHandler<T>;
}

// =============================================================================
// FILE-BASED ROUTING
// =============================================================================

/**
 * Handlers exportados por un archivo de ruta.
 * Cada archivo puede exportar funciones nombradas como los métodos HTTP.
 * 
 * @example
 * ```ts
 * // src/api/users/index.ts
 * export const GET = (ctx) => ctx.hono.json([]);
 * export const POST = (ctx) => ctx.hono.json({ created: true });
 * ```
 */
export interface RouteHandlers<T extends DatabaseSchema = DatabaseSchema> {
  GET?: RouteHandler<T>;
  POST?: RouteHandler<T>;
  PUT?: RouteHandler<T>;
  PATCH?: RouteHandler<T>;
  DELETE?: RouteHandler<T>;
}

/**
 * Ruta generada por el sistema de File-Based Routing.
 * El path ya viene transformado a sintaxis Hono (:id en vez de [id]).
 * 
 * @example
 * ```ts
 * const route: FileRoute = {
 *   path: '/users/:id',  // Convertido de [id].ts
 *   handlers: { GET: getUser, DELETE: deleteUser }
 * };
 * ```
 */
export interface FileRoute<T extends DatabaseSchema = DatabaseSchema> {
  /** Path normalizado para Hono (e.g., "/users/:id") */
  path: string;
  /** Handlers exportados por el archivo */
  handlers: RouteHandlers<T>;
}

// =============================================================================
// CONFIGURATION
// =============================================================================

/**
 * Configuración de la base de datos.
 * El Core NO se conecta, solo recibe la instancia ya conectada.
 */
export interface DatabaseConfig {
  /** 
   * Tipo de dialecto (informativo, el Core no lo usa directamente).
   * Útil para logging y debugging.
   */
  dialect?: 'sqlite' | 'postgres' | 'mysql' | 'libsql';
}

/**
 * Configuración de rutas base.
 */
export interface RoutesConfig {
  /** Base path para la API (default: "/api") */
  apiBasePath?: string;
  /** Base path para el admin panel (default: "/admin") */
  adminBasePath?: string;
}

/**
 * Configuración general de Mako.
 */
export interface MakoConfig {
  /** Configuración de base de datos */
  database?: DatabaseConfig;
  /** Configuración de rutas */
  routes?: RoutesConfig;
}

// =============================================================================
// THE MANIFEST - EL PUERTO DE ENTRADA
// =============================================================================

/**
 * MakoManifest - El contrato principal.
 * 
 * Este es el ÚNICO punto de entrada al Core de Mako.
 * Todo lo que el sistema necesita para funcionar debe venir empaquetado aquí.
 * 
 * @example
 * ```ts
 * const manifest: MakoManifest<MyDBSchema> = {
 *   db: kyselyInstance,
 *   apiRoutes: [
 *     { path: '/users', method: 'GET', handler: listUsers },
 *   ],
 *   config: {
 *     routes: { apiBasePath: '/api/v1' }
 *   }
 * };
 * ```
 */
export interface MakoManifest<T extends DatabaseSchema = DatabaseSchema> {
  /** 
   * Instancia de Kysely ya configurada y conectada.
   * El Core NUNCA crea conexiones, solo usa la que le pasan.
   */
  db: DatabaseInstance<T>;
  
  /** 
   * Lista de rutas de la API (formato legacy).
   * @deprecated Usar fileRoutes con file-based routing
   */
  apiRoutes?: ApiRoute<T>[];
  
  /**
   * Rutas file-based (formato recomendado).
   * Generadas automáticamente por la CLI desde /src/api.
   */
  fileRoutes?: FileRoute<T>[];
  
  /** 
   * Configuración opcional del sistema.
   */
  config?: MakoConfig;
}

// =============================================================================
// MAKO INSTANCE
// =============================================================================

/**
 * Instancia de Mako creada por la fábrica.
 * Expone el router de Hono listo para ser montado.
 */
export interface MakoInstance {
  /** 
   * Aplicación Hono configurada con todas las rutas.
   * Lista para ser usada como handler en cualquier runtime.
   */
  app: Hono;
  
  /**
   * Handler compatible con el estándar Web Fetch API.
   * Puede usarse directamente en Cloudflare Workers, Deno, Bun, etc.
   */
  fetch: (request: Request) => Response | Promise<Response>;
}
