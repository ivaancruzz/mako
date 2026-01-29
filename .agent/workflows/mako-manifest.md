---
description: El Manifiesto de Mako CMS
---

Mako es un Extensible CMS Framework diseñado bajo el principio de "Ligereza Radical" y "Agnosticismo de Entorno". No es una aplicación cerrada, sino un motor orquestador que permite a los desarrolladores construir APIs y Paneles Administrativos de alto rendimiento.

Pilares Arquitectónicos (Obligatorios para el Agente):
- Arquitectura Hexagonal (Puertos y Adaptadores):
- El Core (@mako/core) es el centro del hexágono. Es puramente lógico y runtime-agnostic. No puede importar fs, path ni ninguna API específica de Node/Cloudflare.
- El Core se comunica con el mundo exterior exclusivamente a través de un Puerto de Entrada: El MakoManifest. Cualquier funcionalidad) debe llegar al Core empaquetada en este objeto.

Extensibilidad por Inyección (Slots & Hooks):
- Mako no se "modifica", se "extiende".
- La UI utiliza un sistema de Slots (espacios vacíos) en el Dashboard, Sidebar y Formularios. El Core renderiza lo que el Manifiesto le entregue en esos slots.
- La API es un middleware de Hono que inyecta rutas del usuario dinámicamente, asegurando que el Core maneje la seguridad (Auth) y la persistencia (DB) automáticamente.

Filosofía de Descubrimiento (File-based Discovery):
- Para el desarrollador, Mako es "Zero-Config". El sistema de archivos es el Adaptador Primario.
- La CLI (@mako/cli) es el "Mecánico": escanea el proyecto, resuelve las dependencias y genera el Manifiesto estático para que el Core lo ejecute.

Estrategia "Serverless First, VPS Ready":
- Todo el código debe ser compatible con Edge Runtimes (V8 Isolates).
- Se priorizan importaciones estáticas y drivers HTTP (Neon/Turso) para evitar el overhead de conexiones TCP y sistemas de archivos locales.

Futura Integración (Framework-in-Framework):
- Mako debe ser tan modular que pueda ser importado como una Integración de Astro o de otros meta-frameworks, delegando en ellos el renderizado y el ruteo sin perder su identidad de núcleo de gestión de contenido.

Restricción Técnica Crítica: Cualquier sugerencia de código debe evitar la Sobreingeniería de Configuración. Si algo puede resolverse mediante una convención de archivos o un tipo de TypeScript, esa es la vía preferida antes que crear un nuevo campo en el archivo de configuración.