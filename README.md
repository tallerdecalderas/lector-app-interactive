# Biblioteca de Manuales Interactivos

Aplicación web en **Next.js (App Router + TypeScript)** orientada a taller técnico para explorar, buscar y renderizar **láminas técnicas interactivas en HTML/SVG** organizadas por **marca** dentro de `PDF INTERACTIVOS/`, con acceso opcional al PDF original de respaldo en `PDF/`.

## Cómo funciona la estructura de carpetas

```text
lector-app-interactive/
├── PDF INTERACTIVOS/
│   └── <Marca>/
│       └── <Nombre-Manual>.html   # Lámina técnica HTML/SVG autocontenida
├── PDF/
│   └── <Nombre-Manual>.pdf        # (Opcional) PDF original homónimo para consulta
├── app/                           # App Router y Route Handlers (/api/manuals)
├── components/                    # Biblioteca por marcas y Lector directo
└── lib/                           # Esquemas Zod y auto-descubrimiento de HTML
```

- **Marcas automáticas**: cada subcarpeta dentro de `PDF INTERACTIVOS/` se detecta dinámicamente como una categoría de marca (por ejemplo `Caldaia`).
- **Metadatos e indexación**: el servidor lee `<title>`, `<meta name="description">` y el texto del HTML para habilitar la búsqueda por marca, modelo o código de falla (`E01`–`E10`).
- **Sin carga ni borrado desde la web**: las láminas se mantienen protegidas en disco y se sirven en modo solo lectura.

## Desarrollo y compilación con `pnpm`

```bash
pnpm install
pnpm dev
```

Para validar tipos, reglas de lint y compilación de producción:

```bash
pnpm lint
pnpm build
pnpm start
```

## Endpoints integrados

- `GET /api/manuals?q=&brand=` — Lista marcas disponibles y manuales filtrados.
- `GET /api/manuals/[id]` — Devuelve los metadatos del manual interactivo.
- `GET /api/manuals/[id]/interactive` — Sirve el archivo `.html` autocontenido (`no-store`).
- `GET /api/manuals/[id]/pdf` — Sirve el PDF homónimo desde `PDF/` si existe.
