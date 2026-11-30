# Portfolio Architecture & Maintenance Guide

Este repositorio está organizado bajo separación estricta entre **datos**, **estado/lógica pura**, **componentes visuales** y **sistemas de movimiento/audio** para que puedas cambiar cualquier texto, ícono, imagen, proyecto o animación sin romper otras vistas.

## Mapa rápido para cambios manuales

| Qué quieres cambiar | Archivo exacto | Notas clave |
| --- | --- | --- |
| **Proyectos, demos, repos, capturas y métricas** | [`src/app/data/projects.ts`](src/app/data/projects.ts) | Cada entrada en `projects` alimenta automáticamente `/projects`, `/projects/:slug`, los conteos del Home (`LIVE_PROJECTS.length`), SEO/SSG y `⌘K`. |
| **Íconos SVG de tecnologías y colores de badges** | [`src/app/components/TechIcons.tsx`](src/app/components/TechIcons.tsx) | Mapa declarativo `TECH_ICON_CATALOG` (`id`, `label`, `accent`, `svg`). Agrega o edita una entrada y cambia en `/projects` y `/about`. |
| **Textos, subtítulos e idiomas (`en`, `es`, `pt`)** | [`src/app/i18n.ts`](src/app/i18n.ts) | Tipado estricto con `TranslationKey`. El test `i18n.test.ts` verifica que ningún idioma quede con llaves vacías. |
| **Correo de contacto y URL Gmail** | [`src/app/lib/mailto.ts`](src/app/lib/mailto.ts) | Fuente única de `CONTACT_EMAIL` y `GMAIL_COMPOSE_URL`. |
| **Certificaciones y credenciales** | [`src/app/data/certifications.ts`](src/app/data/certifications.ts) | Fuente única de `/gallery`. |
| **Animaciones, transiciones de ruta y curvas** | [`src/styles/motion.css`](src/styles/motion.css), [`src/styles/theme.css`](src/styles/theme.css) | `theme.css` controla `::view-transition` (`theme` vs `route` vs `project-in` slice); `motion.css` agrupa reveals, hover y reduced-motion. |
| **Océano ASCII (peces, tiburones y medusas)** | [`src/app/vendor/ascii-sharks/`](src/app/vendor/ascii-sharks/) | `species.ts` (cardúmenes/paletas), `world.ts` (física, pellets, `jellies`), `renderer.ts` (rasterización canvas + `bas3line/ascii` jellyfish). |
| **Minijuego Breakout de esquina** | [`src/app/components/PondBreakout.tsx`](src/app/components/PondBreakout.tsx) | Niveles matriciales en `LEVELS`, poderes (`multi`, `wide`, `drone`) y controles con teclado minimalistas. |
| **Sonido interactivo (Stardew chimes)** | [`src/app/lib/sound.ts`](src/app/lib/sound.ts) | Síntesis Web Audio sin MP3 externos, límite de ganancia `MAX_GAIN = 0.06`, cooldown anti-spam y preferencia persistida. |
| **Seguidor Pac-Man neón** | [`src/app/components/NeonPacmanCursor.tsx`](src/app/components/NeonPacmanCursor.tsx) | Activo solo fuera de Pond (`route.name !== "home"`). Se oculta en el navbar (`y <= 72`), sigue a `46px` de distancia y se desvanece tras `0.85s` en reposo. |
| **Galería Accordion Peek & Vistas de Proyectos** | [`src/app/components/AccordionPeekShowcase.tsx`](src/app/components/AccordionPeekShowcase.tsx), [`src/app/components/ProjectShowcase.tsx`](src/app/components/ProjectShowcase.tsx) | Reutilizan `StageImage`, `WindowChrome` y `MeshStageBackdrop`. |
| **Prefetch y caché de imágenes** | [`src/app/lib/prefetch-images.ts`](src/app/lib/prefetch-images.ts), [`public/_headers`](public/_headers) | Pre-carga portadas en tiempo libre (`requestIdleCallback`) y activa caché HTTP en Cloudflare. |

## Flujo de verificación antes de desplegar

```bash
npm run lint        # Biome (calidad, imports y accesibilidad)
npm run typecheck   # TypeScript estricto
npm test            # Vitest (lógica pura, rutas, i18n, física, sonido)
npm run build       # Vite + prerender estático SEO (10 rutas)
```
