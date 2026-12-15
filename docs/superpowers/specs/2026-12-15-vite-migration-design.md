# Especificación de Diseño: Migración de `three-mesh-ui` a Vite, Nuevo Code Style, Preparación TypeScript y Vitest

**Fecha:** 2026-12-15  
**Proyecto:** `three-mesh-ui` (`meshui`)  
**Alcance:** Reemplazo integral de Webpack + Babel por Vite (ESM moderno sin ataduras UMD legacy, de cara a la reescritura total de la librería), adopción del Code Style de `grub-designer` en `GEMINI.md` + ESLint 9 (`@stylistic`), infraestructura lista para migrar de `.js` a `.ts` en la siguiente iteración, y suite de pruebas automatizadas con Vitest.

---

## 1. Decisiones Arquitectónicas

1. **ESM Puro (`"type": "module"`):** Dado que la librería tendrá una reescritura completa y no requiere retrocompatibilidad UMD/CJS, `package.json` adopta `"type": "module"` (alineado con `three >= 0.160`) y el modo librería nativo de Vite (`config/vite.lib.config.ts`) genera un bundle ESM limpio (`build/three-mesh-ui.js`) con `emptyOutDir: true`, eliminando los antiguos HTML y bundles UMD de `build/`.
2. **Separación de responsabilidades en `config/`:** Toda la configuración auxiliar de compilación vive tipada en TypeScript dentro de `config/` (`config/examples-pages.ts`, `config/vite-plugin-examples.ts`, `config/vite.lib.config.ts`), dejando un `vite.config.ts` limpio en la raíz para el dev server, el sitio de ejemplos (`dist/`) y Vitest.
3. **Code Style unificado (`GEMINI.md` + ESLint 9 + `@stylistic`):** Se crea `GEMINI.md` en la raíz del proyecto con las reglas de estilo copiadas de `grub-designer/GEMINI.md` (2 espacios, sin `;`, comillas simples, llaves obligatorias, espaciado alrededor de variables/estructuras de control, espacios en objetos inline, 80 columnas, `max-params: 2`) aplicadas a todo el repositorio con `eslint.config.js`.
4. **Preparación TypeScript para Iteración 2:** Se configura `tsconfig.json` con `strict: true` para `.ts` y `allowJs: true` para convivir con `src/*.js`, junto con `src/env.d.ts` y `src/types.d.ts` enriquecido. Toda la infraestructura nueva (`vite.config.ts`, `config/*.ts`, `tests/*.ts`) se escribe en TypeScript estricto.
5. **Testing con Vitest + `jsdom`:** Suite automatizada en `tests/*.test.ts` validando API pública, componentes/layout 3D, carga de fuentes MSDF + fusión de geometrías (`mergeGeometries` en `three@0.187.0`), `Keyboard` y el plugin de ejemplos de Vite.
