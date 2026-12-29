import { expect, test } from '@playwright/test';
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

test('con movimiento reducido no hay animaciones y «trabajando» se lee', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await simularRed(page, datos);
  await page.goto('./');
  await expect(page.getByRole('group', { name: 'Agente Revisor: opus, trabajando' })).toBeVisible();
  await expect(page.getByText('trabajando', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('con movimiento reducido un refresco que mueve una ficha no deja animaciones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await simularRed(page, datos);
  await page.goto('./');
  await expect(page.getByRole('group', { name: 'Estación Revisar: 1 issues' })).toBeVisible();
  await expect(page.getByText(/^En vivo · leído a las/)).toBeVisible();
  await simularRed(page, {
    ...datos,
    [ISSUES]: {
      estado: 200,
      cuerpo: JSON.stringify([
        { number: 1, title: 'Tarea uno', state: 'open', labels: [{ name: 'factory:esperando-aprobacion' }] },
      ]),
    },
  });
  await page.clock.fastForward(3 * 60 * 1000 + 1000);
  await expect(page.getByRole('group', { name: 'Estación Aprobar: 1 issues' })).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('con movimiento normal el halo y la luz de la pista se animan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await simularRed(page, datos);
  await page.goto('./');
  await expect(page.getByText('trabajando', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(3);
});

test('con «En vivo» el punto de la señal se anima', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await simularRed(page, datos);
  await page.goto('./');
  await expect(page.getByText(/^En vivo · leído a las/)).toBeVisible();
  const animaciones = await page.evaluate(() =>
    document.querySelector('.senal-punto')?.getAnimations().length,
  );
  expect(animaciones).toBe(1);
});
