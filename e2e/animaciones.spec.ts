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
  // 3 previas + latido del núcleo + 3 anillos + 1 luz (Revisor) + 2 hexágonos (Revisor y procesador)
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(10);
  const laten = await page.evaluate(() =>
    [...document.querySelectorAll('.tarjeta-agentes li')].map(
      (li) => li.querySelector('.hexagono-halo')!.getAnimations().length,
    ),
  );
  expect(laten).toEqual([0, 0, 1, 0, 0]);
  const halos = page.locator('.tarjeta-agentes .hexagono-halo:not(.hexagono-halo-activo)');
  await expect(halos).toHaveCount(4);
  for (const halo of await halos.all()) await expect(halo).toHaveCSS('opacity', '0.3');
});

test('el orquestador anima núcleo, anillos y solo la línea del agente que trabaja', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await simularRed(page, datos);
  await page.goto('./');
  await expect(page.getByText('trabajando', { exact: true })).toBeVisible();
  const r = await page.evaluate(() => {
    const n = (s: string) => document.querySelector(s)?.getAnimations().length ?? 0;
    const lineas: Record<string, number> = {};
    for (const l of document.querySelectorAll('.orquestador [data-rol]')) {
      if (l.tagName !== 'line') continue;
      const rol = l.getAttribute('data-rol')!;
      const luz = document.querySelector(`.orquestador line.orq-luz[data-luz="${rol}"]`);
      lineas[rol] = (luz?.getAnimations().length ?? 0) + l.getAnimations().length;
    }
    const anillos = [...document.querySelectorAll('.orquestador .orq-anillo')].map((a) => a.getAnimations().length);
    const permitidas = new Set(['transform', 'opacity', 'strokeDashoffset', 'offset', 'easing', 'composite', 'computedOffset']);
    const props = new Set<string>();
    for (const a of document.querySelector('.orquestador')!.querySelectorAll('*')) {
      for (const an of a.getAnimations()) {
        for (const k of (an.effect as KeyframeEffect).getKeyframes()) {
          for (const p of Object.keys(k)) if (!permitidas.has(p)) props.add(p);
        }
      }
    }
    return { nucleo: n('.orquestador .orq-nucleo'), anillos, lineas, props: [...props] };
  });
  expect(r.nucleo).toBeGreaterThanOrEqual(1);
  expect(r.anillos).toHaveLength(3);
  for (const a of r.anillos) expect(a).toBeGreaterThanOrEqual(1);
  expect(r.lineas.revisor).toBe(1);
  for (const rol of ['planificador', 'implementador', 'verificador', 'puerta']) expect(r.lineas[rol]).toBe(0);
  expect(r.props).toEqual([]);
});

test('con movimiento reducido el orquestador sigue visible y estático', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await simularRed(page, datos);
  await page.goto('./');
  await expect(page.getByText('trabajando', { exact: true })).toBeVisible();
  await expect(page.locator('.orquestador svg')).toBeVisible();
  await expect(page.locator('.orquestador line.orq-activo')).toHaveCount(1);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('a 320 px el orquestador animado no provoca desplazamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await simularRed(page, datos);
  await page.goto('./');
  await expect(page.getByText('trabajando', { exact: true })).toBeVisible();
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1]!);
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
