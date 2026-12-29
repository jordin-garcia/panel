import { expect, test } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const INDICE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json';
const datos = {
  [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
  [INDICE]: {
    estado: 200,
    cuerpo: JSON.stringify([
      { issue: 1, tipo: 'tarea', rol: 'revisor', modelo: 'opus', estadoResultante: 'factory:en-revision', fin: null },
    ]),
  },
};
const ETIQUETAS = ['En la línea', 'Tareas hechas', 'Agentes trabajando', 'Costo estimado'];

async function posiciones(page: import('@playwright/test').Page) {
  const region = page.getByRole('region', { name: 'Cifras clave de Alfa' });
  await expect(region).toBeVisible();
  const cajas = [];
  for (const e of ETIQUETAS) cajas.push((await region.getByText(e, { exact: true }).boundingBox())!);
  return cajas;
}

test('a 1280 px las cuatro cifras están en una fila', async ({ page }) => {
  await simularRed(page, datos);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  const c = await posiciones(page);
  for (const b of c) expect(Math.abs(b.y - c[0]!.y)).toBeLessThanOrEqual(2);
});

test('a 800 px hay dos columnas', async ({ page }) => {
  await simularRed(page, datos);
  await page.setViewportSize({ width: 800, height: 800 });
  await page.goto('./');
  const c = await posiciones(page);
  expect(Math.abs(c[0]!.y - c[1]!.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(c[2]!.y - c[3]!.y)).toBeLessThanOrEqual(2);
  expect(c[2]!.y).toBeGreaterThan(c[0]!.y + 10);
});

test('a 320 px no hay desplazamiento horizontal', async ({ page }) => {
  await simularRed(page, datos);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');
  await posiciones(page);
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(cliente);
});
