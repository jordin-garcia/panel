import { expect, test, type Page } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const INDICE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json';

async function abrir(page: Page, ancho: number) {
  await simularRed(page, {
    [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
    [INDICE]: {
      estado: 200,
      cuerpo: JSON.stringify([
        { issue: 1, tipo: 'tarea', rol: 'revisor', modelo: 'opus', estadoResultante: 'factory:en-revision', fin: null },
      ]),
    },
  });
  await page.setViewportSize({ width: ancho, height: 900 });
  await page.goto('./');
  await expect(page.locator('.orquestador svg')).toBeVisible();
  const caja = async (selector: string) => (await page.locator(selector).boundingBox())!;
  return { a: await caja('.tarjeta-agentes'), o: await caja('.orquestador'), v: await caja('.tarjeta-avance') };
}

test('a 1280 px hay una fila centrada en vertical con los laterales de 300 px', async ({ page }) => {
  const { a, o, v } = await abrir(page, 1280);
  const centro = (c: { y: number; height: number }) => c.y + c.height / 2;
  expect(Math.abs(centro(a) - centro(o))).toBeLessThanOrEqual(2);
  expect(Math.abs(centro(v) - centro(o))).toBeLessThanOrEqual(2);
  expect(a.x).toBeLessThan(o.x);
  expect(o.x).toBeLessThan(v.x);
  for (const lateral of [a, v]) expect(lateral.width).toBeCloseTo(300, 0);
});

test('a 900 px el orquestador ocupa todo el ancho con Agentes y Avance debajo, lado a lado', async ({ page }) => {
  const { a, o, v } = await abrir(page, 900);
  expect(a.y).toBeGreaterThanOrEqual(o.y + o.height - 1);
  expect(Math.abs(a.y - v.y)).toBeLessThan(2);
  expect(a.x).toBeLessThan(v.x);
  expect(Math.abs(a.x - o.x)).toBeLessThan(2);
  expect(Math.abs(v.x + v.width - (o.x + o.width))).toBeLessThan(2);
});

test('a 320 px van en una columna sin desbordar', async ({ page }) => {
  const { a, o, v } = await abrir(page, 320);
  expect(a.y + a.height).toBeLessThanOrEqual(o.y + 1);
  expect(o.y + o.height).toBeLessThanOrEqual(v.y + 1);
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(cliente);
});
