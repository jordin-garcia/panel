import { expect, test } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const BASE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones';
const ISSUES = 'https://api.github.com/repos/o/alfa/issues?state=all&sort=updated&direction=desc&per_page=100';
const EJECUCIONES = 'https://api.github.com/repos/o/alfa/actions/runs?status=in_progress&per_page=100';
const json = (cuerpo: unknown) => ({ estado: 200, cuerpo: JSON.stringify(cuerpo) });
const datos = {
  [PROYECTOS]: json([{ nombre: 'Alfa', repo: 'o/alfa' }]),
  [`${BASE}/indice.json`]: json(
    ['planificador', 'implementador', 'revisor'].map((rol, i) => ({
      issue: i + 1,
      tipo: i === 0 ? 'especificacion' : 'tarea',
      rol,
      modelo: 'claude-opus-4-20250514',
      estadoResultante: i === 0 ? 'factory:en-curso' : 'factory:en-revision',
      fin: null,
      costoEstimadoUsd: 1234.56,
      herramientas: { Read: 1200, Bash: 340 },
    })),
  ),
  [`${BASE}/metricas.json`]: json({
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
  [ISSUES]: json([{ number: 2, title: 'Tarea dos', state: 'open', labels: [{ name: 'factory:en-revision' }] }]),
  [EJECUCIONES]: json({ workflow_runs: [{ name: 'factory', event: 'issues', display_title: 'Tarea dos' }] }),
};

async function abrir(page: import('@playwright/test').Page, ancho: number) {
  await simularRed(page, datos);
  await page.setViewportSize({ width: ancho, height: 900 });
  await page.goto('./');
  await expect(page.getByText(/^En vivo · leído a las/)).toBeVisible();
  await expect(page.getByText('Todavía no cumple el criterio para proponer la aprobación delegada.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Especificación #1' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Estado del panel' })).toBeVisible();
}

for (const ancho of [320, 390, 768, 1024, 1440]) {
  test(`a ${ancho} px no hay desplazamiento horizontal con datos en todos los bloques`, async ({ page }) => {
    await abrir(page, ancho);
    const { scroll, cliente } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      cliente: document.documentElement.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(cliente);
  });
}

test('a 1800 px main mide 1440 px y la cabecera no lo supera', async ({ page }) => {
  await abrir(page, 1800);
  expect((await page.locator('main').boundingBox())!.width).toBe(1440);
  expect((await page.locator('header').boundingBox())!.width).toBeLessThanOrEqual(1440);
});
