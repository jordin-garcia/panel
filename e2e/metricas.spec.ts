import { expect, test, type Page } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const BASE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones';
const HERRAMIENTAS = ['Read', 'Edit', 'Bash', 'Grep', 'Glob', 'Write'];
const entradas = Array.from({ length: 16 }, (_, i) => ({
  issue: i + 1,
  tipo: 'tarea',
  rol: 'implementador',
  modelo: 'opus',
  estadoResultante: 'factory:hecha',
  fin: null,
  costoEstimadoUsd: 1 + i,
  herramientas: Object.fromEntries(HERRAMIENTAS.map((h, j) => [h, i + j + 1])),
}));
const datos = {
  [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
  [`${BASE}/indice.json`]: { estado: 200, cuerpo: JSON.stringify(entradas) },
  [`${BASE}/metricas.json`]: {
    estado: 200,
    cuerpo: JSON.stringify({
      criterio: {
        tareasRiesgoBajo: 14,
        aprobadasSinCambios: 11,
        porcentaje: 78.5,
        problemasTrasMerge: 0,
        cumple: false,
        minimoTareas: 20,
        minimoPorcentaje: 90,
      },
    }),
  },
};

async function abrir(page: Page, ancho: number) {
  await simularRed(page, datos);
  await page.setViewportSize({ width: ancho, height: 900 });
  await page.goto('./');
  await expect(page.getByText('Todavía no cumple el criterio para proponer la aprobación delegada.')).toBeVisible();
  const h3 = async (nombre: string) =>
    (await page.getByRole('heading', { level: 3, name: nombre }).boundingBox())!;
  return { costo: await h3('Costo'), herramientas: await h3('Herramientas'), delegacion: await h3('Delegación') };
}

test('a 320 px no hay desplazamiento horizontal con las métricas', async ({ page }) => {
  await abrir(page, 320);
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(cliente);
});

test('a 1280 px Costo queda a la izquierda de Herramientas y Delegación', async ({ page }) => {
  const c = await abrir(page, 1280);
  expect(c.costo.x).toBeLessThan(c.herramientas.x);
  expect(c.costo.x).toBeLessThan(c.delegacion.x);
  expect(c.delegacion.y).toBeGreaterThan(c.herramientas.y);
});

for (const [ancho, proporcion] of [[1280, 1.25], [1199, 1]] as const) {
  test(`a ${ancho} px las columnas de métricas guardan la proporción ${proporcion} a 1`, async ({ page }) => {
    await abrir(page, ancho);
    const [izquierda, derecha] = await page
      .locator('.metricas')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').map(parseFloat));
    expect(izquierda! / derecha!).toBeCloseTo(proporcion, 2);
  });
}

test('a 700 px Costo, Herramientas y Delegación van apilados en ese orden', async ({ page }) => {
  const c = await abrir(page, 700);
  expect(c.herramientas.y).toBeGreaterThan(c.costo.y);
  expect(c.delegacion.y).toBeGreaterThan(c.herramientas.y);
});
