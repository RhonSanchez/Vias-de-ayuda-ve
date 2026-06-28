# Vías de Ayuda VE

Directorio centralizado de plataformas de ayuda para el terremoto de Venezuela del 24 de junio de 2026.

Este proyecto reemplaza el nombre anterior **ReliefConnect** por **Vías de Ayuda VE**, un nombre más identificable en español y directamente relacionado con su propósito: conectar a quienes necesitan ayuda con quienes la ofrecen.

## Propósito y uso

Este es un proyecto **sin fines de lucro**, creado con el único objetivo de facilitar el acceso a información de ayuda humanitaria tras el terremoto ocurrido en Venezuela el **24 de junio de 2026**.

- No se monetiza, no muestra publicidad ni recibe compensación económica por los enlaces publicados.
- Los recursos listados pertenecen a sus respectivos creadores, organizaciones o instituciones. Este directorio solo los **referencia** mediante enlaces públicos.
- Las capturas de pantalla se generan con fines informativos y de identificación visual de cada plataforma.
- Si eres propietario de alguno de los sitios enlazados y deseas que se modifique o elimine tu información, por favor abre un issue o contacta directamente al mantenedor.

## Características

- **Diseño responsive**: 1 columna en móvil, 2 en tablet, 3 en desktop y 4 en pantallas grandes.
- **Búsqueda en tiempo real** por nombre, categoría o descripción.
- **Filtros por categoría**: Desaparecidos, Encontrados, Hospitales, Centros de Acopio, Donaciones, Mapas, Refugios y Coordinación.
- **Indicadores de confianza**: Oficial, ONG, Ciudadana, Internacional.
- **Índice completo** con todas las URLs organizadas por categoría.
- **Accesible**: navegación por teclado, etiquetas ARIA, alto contraste.
- **Mantenible**: datos separados en JSON, componentes reutilizables.

## Estructura del proyecto

```
vias-de-ayuda-ve/
├── public/
│   ├── favicon.svg
│   └── screenshots/      # Capturas de pantalla generadas automáticamente
├── scripts/
│   └── generate-screenshots.mjs
├── src/
│   ├── components/       # Componentes Astro reutilizables
│   ├── data/             # Fuentes de datos JSON
│   ├── layouts/          # Layouts de página
│   ├── pages/            # Páginas
│   ├── styles/           # Estilos globales
│   └── types/            # Tipos de TypeScript
├── astro.config.mjs
├── tailwind.config.mjs
├── tsconfig.json
├── pnpm-workspace.yaml
└── package.json
```

## Cómo ejecutar localmente (con pnpm)

```bash
pnpm install
pnpm run dev
```

Abre [http://localhost:4321](http://localhost:4321) en tu navegador.

> El proyecto incluye un `pnpm-workspace.yaml` con `allowBuilds` configurado para que `esbuild` y `sharp` puedan ejecutar sus scripts de build nativo sin pasos adicionales.

## Cómo construir para producción

```bash
pnpm run build
pnpm run preview
```

## Cómo generar screenshots de los recursos

El proyecto usa [Playwright](https://playwright.dev/) para capturar cada sitio y [sharp](https://sharp.pixelplumbing.com/) para convertir las imágenes a **WebP**, reduciendo su peso sin perder calidad.

### Requisitos

La primera vez que uses Playwright, instala los navegadores:

```bash
pnpm exec playwright install chromium
```

### Generar todas las screenshots

```bash
pnpm generate-screenshots
```

Este comando:

1. Abre cada URL con Chromium headless.
2. Convierte la captura a formato WebP (`public/screenshots/{id}.webp`).
3. Actualiza `src/data/resources.json` con la ruta pública de cada screenshot.

Si algún sitio no carga o da timeout, el script lo ignora y ese recurso mostrará el placeholder visual (icono de categoría) en la tarjeta.

### Regenerar screenshots

Si quieres actualizar las capturas porque los sitios cambiaron:

```bash
pnpm generate-screenshots
```

El script sobrescribe las imágenes existentes.

## Cómo agregar un nuevo recurso

1. Abre `src/data/resources.json`.
2. Agrega un nuevo objeto con la siguiente estructura:

```json
{
  "id": 27,
  "name": "Nombre del recurso",
  "url": "https://ejemplo.com",
  "category": "Desaparecidos",
  "description": "Breve descripción del recurso.",
  "trust": "ONG",
  "active": true
}
```

3. Si la categoría no existe, créala en `src/data/categories.json`:

```json
{
  "id": "nueva-categoria",
  "name": "Nueva Categoría",
  "icon": "icon_name",
  "order": 9
}
```

Los iconos disponibles corresponden a [Material Symbols](https://fonts.google.com/icons).

## Cómo agregar una nueva sección

1. Crea un nuevo componente Astro en `src/components/`.
2. Impórtalo en `src/pages/index.astro`.
3. Colócalo dentro del `<main>` o en el layout que corresponda.

## Cómo cambiar colores o tipografía

Edita `tailwind.config.mjs` para modificar la paleta de colores, la tipografía o el espaciado. Los valores actuales provienen del sistema de diseño "Relief Infrastructure System" definido en el proyecto original.

## Descargo de responsabilidad

- La información y los enlaces incluidos en este proyecto se compilan desde fuentes públicas disponibles en internet.
- Las marcas, logotipos, nombres y contenidos de los sitios enlazados son propiedad de sus respectivos dueños.
- No se garantiza la disponibilidad, exactitud o vigencia de los sitios de terceros. El usuario asume la responsabilidad de verificar la información antes de actuar.
- Este proyecto no tiene afiliación oficial con los creadores de las plataformas listadas, salvo que se indique explícitamente.

## Tecnologías

- [Astro](https://astro.build/)
- [Tailwind CSS](https://tailwindcss.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [Material Symbols](https://fonts.google.com/icons)
