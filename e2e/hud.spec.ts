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
    cuerpo: JSON.stringify([{ number: 1, title: 'Tarea uno', state: 'open', labels: [{ name: 'factory:en-revision' }] }]),
  },
  [EJECUCIONES]: {
    estado: 200,
    cuerpo: JSON.stringify({ workflow_runs: [{ name: 'factory', event: 'issues', display_title: 'Tarea uno' }] }),
  },
};

async function abrir(page: Page, ancho = 1280) {
  await simularRed(page, datos);
  await page.setViewportSize({ width: ancho, height: 900 });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Costo' })).toBeVisible();
}

const tarjetas = [
  ['cifras clave', '.cifra-clave'],
  ['Costo', '.bloque-costo'],
  ['Herramientas', '.bloque-herramientas'],
  ['Delegación', '.bloque-delegacion'],
  ['línea', 'section[aria-label^="Línea de"]'],
];

for (const [nombre, selector] of tarjetas) {
  test(`la tarjeta ${nombre} es redondeada, con borde, degradado, brillo y sin corchetes`, async ({ page }) => {
    await abrir(page);
    const tarjeta = page.locator(selector).first();
    await expect(tarjeta).toHaveCSS('border-radius', '10px');
    await expect(tarjeta).toHaveCSS('border-top-width', '1px');
    await expect(tarjeta).toHaveCSS('border-top-color', 'rgb(22, 56, 106)');
    await expect(tarjeta).toHaveCSS('clip-path', 'none');
    await expect(tarjeta).toHaveCSS('background-image', /^linear-gradient\(160deg/);
    await expect(tarjeta).not.toHaveCSS('box-shadow', 'none');
    const corchetes = await tarjeta.evaluate((el) =>
      ['::before', '::after'].map((p) => getComputedStyle(el, p).content),
    );
    expect(corchetes).toEqual(['none', 'none']);
  });
}

test('la insignia «Activo» es verde y «En espera» no cambia', async ({ page }) => {
  await abrir(page);
  const activo = page.locator('.tarjeta-agentes .insignia-activo');
  await expect(activo).toHaveCSS('color', 'rgb(191, 245, 210)');
  await expect(activo).toHaveCSS('border-top-color', 'rgb(74, 222, 128)');
  await expect(activo).not.toHaveCSS('box-shadow', 'none');
  const espera = page.locator('.tarjeta-agentes .insignia:not(.insignia-activo)').first();
  await expect(espera).toHaveCSS('color', 'rgb(154, 171, 201)');
  await expect(espera).toHaveCSS('box-shadow', 'none');
});

test('el halo de los hexágonos no se recorta ni provoca desplazamiento horizontal', async ({ page }) => {
  for (const ancho of [320, 720, 1280]) {
    await abrir(page, ancho);
    const svgs = page.locator('.tarjeta-agentes li svg, .cifra-clave-hexagono');
    await expect(svgs).toHaveCount(8);
    for (const svg of await svgs.all()) await expect(svg).toHaveCSS('overflow', 'visible');
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sobra).toBeLessThanOrEqual(0);
  }
});

test('el orquestador no lleva tarjeta', async ({ page }) => {
  await abrir(page);
  const orquestador = page.locator('.orquestador');
  await expect(orquestador).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(orquestador).toHaveCSS('background-image', 'none');
  await expect(orquestador).toHaveCSS('border-top-width', '0px');
  await expect(orquestador).toHaveCSS('box-shadow', 'none');
});

test('el título Costo va en mayúsculas sin cambiar su nombre accesible', async ({ page }) => {
  await abrir(page);
  const titulo = page.getByRole('heading', { name: 'Costo' });
  await expect(titulo).toHaveCSS('text-transform', 'uppercase');
});

test('el fondo es oscuro, con un resplandor radial, sin rejilla ni imágenes', async ({ page }) => {
  await abrir(page);
  const fondo = await page.evaluate(() => {
    const e = getComputedStyle(document.body);
    return { color: e.backgroundColor, imagen: e.backgroundImage };
  });
  expect(fondo.color).toBe('rgb(1, 4, 12)');
  expect(fondo.imagen).toContain('radial-gradient');
  expect(fondo.imagen).not.toContain('linear-gradient');
  expect(fondo.imagen).not.toContain('url(');
});

test('la cabecera muestra marca hexagonal, h1, señal a la derecha y línea de neón', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('header svg.marca')).toHaveAttribute('aria-hidden', 'true');
  const titulo = page.getByRole('heading', { level: 1, name: 'IA Software Factory' });
  await expect(titulo).toBeVisible();
  await expect(titulo).toHaveCSS('text-transform', 'uppercase');
  await expect(titulo).toHaveCSS('font-weight', '600');
  await expect(titulo).toHaveCSS('color', 'rgb(159, 208, 255)');
  await expect(titulo).toHaveCSS('font-size', '32px');
  await expect(titulo).toHaveCSS('letter-spacing', '3.84px');
  const cajas = await page.evaluate(() => {
    const h1 = document.querySelector('header h1')!.getBoundingClientRect();
    const senal = document.querySelector('header .senal')!.getBoundingClientRect();
    return { h1: h1.right, senal: senal.left, linea: getComputedStyle(document.querySelector('header')!, '::after').height };
  });
  expect(cajas.senal).toBeGreaterThan(cajas.h1);
  expect(cajas.linea).toBe('1px');
});

test('desde 720 px la señal queda a la derecha del h1 y en la misma fila', async ({ page }) => {
  for (const ancho of [720, 900]) {
    await abrir(page, ancho);
    const c = await page.evaluate(() => {
      const h1 = document.querySelector('header h1')!.getBoundingClientRect();
      const s = document.querySelector('header .senal')!.getBoundingClientRect();
      return { h1d: h1.right, h1t: h1.top, h1b: h1.bottom, sl: s.left, st: s.top, sb: s.bottom, sr: s.right, w: window.innerWidth };
    });
    expect(c.sl).toBeGreaterThan(c.h1d);
    expect(c.st).toBeLessThan(c.h1b);
    expect(c.sb).toBeGreaterThan(c.h1t);
    expect(c.sr).toBeLessThanOrEqual(c.w);
  }
});

test('a 320 px la señal baja debajo del h1', async ({ page }) => {
  await abrir(page, 320);
  const c = await page.evaluate(() => ({
    h1: document.querySelector('header h1')!.getBoundingClientRect().bottom,
    senal: document.querySelector('header .senal')!.getBoundingClientRect().top,
  }));
  expect(c.senal).toBeGreaterThanOrEqual(c.h1);
});

test('la señal es una píldora compacta alineada a la derecha', async ({ page }) => {
  await abrir(page, 1280);
  const c = await page.evaluate(() => {
    const senal = document.querySelector('header .senal')!;
    const s = senal.getBoundingClientRect();
    const h = document.querySelector('header')!.getBoundingClientRect();
    return { ancho: s.width, derecha: s.right, cabecera: h.right, letras: senal.textContent!.length };
  });
  expect(c.ancho).toBeLessThan(c.letras * 10 + 60);
  expect(c.derecha).toBeGreaterThan(c.cabecera - 40);
});

test('los títulos de sección van en mayúsculas con línea de neón', async ({ page }) => {
  await abrir(page);
  for (const nombre of [/^Línea de/, /^Métricas de/]) {
    const h2 = page.getByRole('heading', { level: 2, name: nombre });
    expect(await h2.evaluate((e) => getComputedStyle(e).textTransform)).toBe('uppercase');
    expect(await h2.evaluate((e) => getComputedStyle(e, '::after').content)).not.toBe('none');
  }
});

test('a 320 px la cabecera no desborda', async ({ page }) => {
  await abrir(page, 320);
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(sobra).toBeLessThanOrEqual(0);
});
