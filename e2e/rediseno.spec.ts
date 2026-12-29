import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const INDICE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json';
const ISSUES = 'https://api.github.com/repos/o/alfa/issues?state=all&sort=updated&direction=desc&per_page=100';
const EJECUCIONES = 'https://api.github.com/repos/o/alfa/actions/runs?status=in_progress&per_page=100';
const datos = {
  [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
  [INDICE]: {
    estado: 200,
    cuerpo: JSON.stringify([
      { issue: 1, tipo: 'tarea', rol: 'revisor', modelo: 'opus', estadoResultante: 'factory:en-revision', fin: null },
    ]),
  },
  [ISSUES]: {
    estado: 200,
    cuerpo: JSON.stringify([
      { number: 1, title: 'Tarea uno', state: 'open', labels: [{ name: 'factory:en-revision' }] },
    ]),
  },
  [EJECUCIONES]: {
    estado: 200,
    cuerpo: JSON.stringify({
      workflow_runs: [{ name: 'factory', event: 'issues', display_title: 'Tarea uno' }],
    }),
  },
};

async function abrir(page: Page, ancho: number) {
  await simularRed(page, datos);
  await page.setViewportSize({ width: ancho, height: 900 });
  await page.goto('./');
  await expect(page.getByRole('group', { name: /^Estación Hecha:/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Costo' })).toBeVisible();
}

test('un único h1 y los encabezados no saltan de nivel', async ({ page }) => {
  await abrir(page, 1280);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1, name: 'Planta de la factory' })).toBeVisible();
  const niveles = await page.evaluate(() =>
    Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((h) => Number(h.tagName[1])),
  );
  expect(niveles[0]).toBe(1);
  for (let i = 1; i < niveles.length; i++) expect(niveles[i]! - niveles[i - 1]!).toBeLessThanOrEqual(1);
});

test('la marca SVG de la cabecera es decorativa', async ({ page }) => {
  await abrir(page, 1280);
  await expect(page.locator('header svg.marca')).toHaveAttribute('aria-hidden', 'true');
});

test('con movimiento reducido y datos en vivo no queda ninguna animación', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrir(page, 1280);
  await expect(page.getByText(/^En vivo · leído a las/)).toBeVisible();
  await expect(page.getByRole('group', { name: 'Agente Revisor: opus, trabajando' })).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('a 320 px no hay desplazamiento horizontal con todo a la vista', async ({ page }) => {
  await abrir(page, 320);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Cifras clave de Alfa' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Línea de la factory' })).toBeVisible();
  for (const nombre of ['Costo', 'Herramientas', 'Delegación']) {
    await expect(page.getByRole('heading', { name: nombre })).toBeVisible();
  }
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(cliente);
});

test('a 1280 px la línea va en horizontal y las métricas en dos columnas', async ({ page }) => {
  await abrir(page, 1280);
  const plan = await page.getByRole('group', { name: /^Estación Plan:/ }).boundingBox();
  const hecha = await page.getByRole('group', { name: /^Estación Hecha:/ }).boundingBox();
  expect(hecha!.x).toBeGreaterThan(plan!.x);
  expect(Math.abs(hecha!.y - plan!.y)).toBeLessThan(plan!.height);
  const costo = await page.getByRole('heading', { name: 'Costo' }).boundingBox();
  const herramientas = await page.getByRole('heading', { name: 'Herramientas' }).boundingBox();
  const delegacion = await page.getByRole('heading', { name: 'Delegación' }).boundingBox();
  const xs = new Set([costo!.x, herramientas!.x, delegacion!.x].map(Math.round));
  expect(xs.size).toBe(2);
});
