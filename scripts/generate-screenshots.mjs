#!/usr/bin/env node
/**
 * Genera screenshots de los recursos listados en src/data/resources.json.
 *
 * Uso:
 *   pnpm generate-screenshots
 *
 * El script:
 *   1. Lee src/data/resources.json.
 *   2. Abre cada URL con Playwright (Chromium headless).
 *   3. Guarda un screenshot en public/screenshots/{id}.webp.
 *   4. Actualiza resources.json con la ruta pública del screenshot.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const RESOURCES_PATH = join(ROOT, 'src', 'data', 'resources.json');
const SCREENSHOTS_DIR = join(ROOT, 'public', 'screenshots');

const VIEWPORT = { width: 1280, height: 800 };
const CONCURRENCY = 4;
const TIMEOUT_MS = 30_000;

/**
 * Procesa un lote de recursos en paralelo con concurrencia limitada.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => Promise<void>} processor
 * @param {number} concurrency
 */
async function processBatch(items, processor, concurrency) {
  const queue = [...items];
  const workers = Array.from({ length: concurrency }, async () => {
    while (queue.length > 0) {
      const item = queue.shift();
      if (item) await processor(item);
    }
  });
  await Promise.all(workers);
}

async function main() {
  console.log('📸 Iniciando generación de screenshots...\n');

  // Asegurar que el directorio de screenshots exista
  await mkdir(SCREENSHOTS_DIR, { recursive: true });

  // Leer recursos
  const raw = await readFile(RESOURCES_PATH, 'utf-8');
  /** @type {Array<{id: number; name: string; url: string; category: string; description: string; trust: string; active: boolean; screenshot?: string}>} */
  const resources = JSON.parse(raw);
  const activeResources = resources.filter((r) => r.active);

  // Lanzar navegador
  const browser = await chromium.launch({ headless: true });

  let successCount = 0;
  let errorCount = 0;

  await processBatch(
    activeResources,
    async (resource) => {
      const screenshotFileName = `${resource.id}.webp`;
      const screenshotPath = join(SCREENSHOTS_DIR, screenshotFileName);
      const publicPath = `/screenshots/${screenshotFileName}`;

      try {
        const context = await browser.newContext({ viewport: VIEWPORT });
        const page = await context.newPage();

        await page.goto(resource.url, {
          waitUntil: 'networkidle',
          timeout: TIMEOUT_MS,
        });

        // Esperar un momento adicional para que terminen animaciones básicas
        await page.waitForTimeout(1500);

        const screenshotBuffer = await page.screenshot({
          type: 'jpeg',
          quality: 90,
          fullPage: false,
        });

        await context.close();

        // Convertir a WebP para reducir el tamaño
        await sharp(screenshotBuffer)
          .webp({ quality: 80, effort: 6 })
          .toFile(screenshotPath);

        resource.screenshot = publicPath;
        successCount++;
        console.log(`✅ ${resource.name}`);
      } catch (error) {
        errorCount++;
        resource.screenshot = undefined;
        console.error(`❌ ${resource.name} — ${error.message}`);
      }
    },
    CONCURRENCY
  );

  await browser.close();

  // Guardar resources.json actualizado
  await writeFile(RESOURCES_PATH, JSON.stringify(resources, null, 2) + '\n', 'utf-8');

  console.log(`\n✨ Listo: ${successCount} screenshots generados, ${errorCount} fallidos.`);
  console.log(`📁 Guardados en: ${SCREENSHOTS_DIR}`);

  if (errorCount > 0) {
    console.log('\n⚠️  Los recursos con error mantendrán el placeholder visual en la tarjeta.');
    process.exit(0);
  }
}

main().catch((error) => {
  console.error('Error inesperado:', error);
  process.exit(1);
});
