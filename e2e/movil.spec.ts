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
const NOMBRES = ['Plan', 'En cola', 'Implementar', 'Revisar', 'Aprobar', 'Verificar', 'Hecha'];

async function cajas(page: import('@playwright/test').Page) {
  const resultado = [];
  for (const nombre of NOMBRES) {
    const caja = await page.getByRole('group', { name: new RegExp(`^Estación ${nombre}:`) }).boundingBox();
    resultado.push(caja!);
  }
  return resultado;
}

test('a 320 px no hay desplazamiento horizontal y las estaciones se apilan', async ({ page }) => {
  await simularRed(page, datos);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');
  await expect(page.getByRole('group', { name: /^Estación Hecha:/ })).toBeVisible();
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(cliente);
  const c = await cajas(page);
  for (let i = 1; i < c.length; i++) expect(c[i]!.y).toBeGreaterThan(c[i - 1]!.y);
});

test('a 320 px la barra de estado ocupa varias filas sin desbordar', async ({ page }) => {
  await simularRed(page, datos);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');
  const barra = page.getByRole('list', { name: 'Estado del panel' });
  await expect(barra).toBeVisible();
  const ys = await barra.locator('li').evaluateAll((l) => new Set(l.map((e) => Math.round(e.getBoundingClientRect().y))).size);
  expect(ys).toBeGreaterThanOrEqual(2);
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(cliente);
});

test('a 1280 px las estaciones siguen en horizontal', async ({ page }) => {
  await simularRed(page, datos);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await expect(page.getByRole('group', { name: /^Estación Hecha:/ })).toBeVisible();
  const c = await cajas(page);
  for (let i = 1; i < c.length; i++) expect(c[i]!.x).toBeGreaterThan(c[i - 1]!.x);
});

test('a 320 px ocho especificaciones en curso saltan de línea sin desbordar', async ({ page }) => {
  const entradas = Array.from({ length: 8 }, (_, i) => ({
    issue: i + 1, tipo: 'especificacion', rol: 'x', estadoResultante: 'factory:en-curso', fin: null,
  }));
  await simularRed(page, {
    [PROYECTOS]: datos[PROYECTOS]!,
    [INDICE]: { estado: 200, cuerpo: JSON.stringify(entradas) },
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');
  for (let n = 1; n <= 8; n++) {
    await expect(page.getByRole('link', { name: `Especificación #${n}` })).toBeVisible();
  }
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(cliente);
});

async function cajasLinea(page: import('@playwright/test').Page) {
  const svg = await page.getByRole('group', { name: 'Línea de la factory' }).boundingBox();
  const seccion = await page.getByRole('region', { name: 'Línea de Alfa' }).boundingBox();
  return { svg: svg!, seccion: seccion! };
}

test('a 700 px la línea vertical mide 400 px como mucho y está centrada', async ({ page }) => {
  await simularRed(page, datos);
  await page.setViewportSize({ width: 700, height: 800 });
  await page.goto('./');
  await expect(page.getByRole('group', { name: /^Estación Hecha:/ })).toBeVisible();
  const { svg, seccion } = await cajasLinea(page);
  expect(svg.width).toBeLessThanOrEqual(400);
  expect(Math.abs(svg.x + svg.width / 2 - (seccion.x + seccion.width / 2))).toBeLessThanOrEqual(2);
});

test('a 1280 px la línea ocupa el ancho de su sección', async ({ page }) => {
  await simularRed(page, datos);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await expect(page.getByRole('group', { name: /^Estación Hecha:/ })).toBeVisible();
  const { svg, seccion } = await cajasLinea(page);
  // El ancho disponible es el de la sección sin su relleno (1rem) ni su borde (1px).
  const util = seccion.width - 2 * (16 + 1);
  expect(Math.abs(svg.width - util)).toBeLessThanOrEqual(2);
});
