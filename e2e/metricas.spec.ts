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

async function abrir(page: Page, ancho: number, red = datos) {
  await simularRed(page, red);
  await page.setViewportSize({ width: ancho, height: 900 });
  await page.goto('./');
  await expect(page.getByText('Todavía no cumple el criterio para proponer la aprobación delegada.')).toBeVisible();
  const h3 = async (nombre: string) =>
    (await page.getByRole('heading', { level: 3, name: nombre }).boundingBox())!;
  return { costo: await h3('Costo'), herramientas: await h3('Herramientas'), delegacion: await h3('Delegación') };
}

test('los números de la gráfica de costo se leen, no se solapan y dependen de su ancho', async ({ page }) => {
  const cuantos: number[] = [];
  for (const ancho of [390, 768, 1024, 1440]) {
    await abrir(page, ancho);
    const textos = await page.locator('.grafico-linea text:visible').evaluateAll((todos) =>
      todos.map((t) => ({ caja: t.getBoundingClientRect().toJSON(), texto: t.textContent!, letra: parseFloat(getComputedStyle(t).fontSize) })),
    );
    for (const [k, a] of textos.entries()) {
      expect(a.letra).toBeGreaterThanOrEqual(10);
      for (const b of textos.slice(k + 1)) {
        const [p, q] = [a.caja, b.caja];
        const solapan = p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
        expect(solapan, `${ancho} px: ${a.texto} y ${b.texto}`).toBe(false);
      }
    }
    expect(textos.filter((t) => /^\d/.test(t.texto)).length).toBeGreaterThanOrEqual(3);
    cuantos.push(textos.length);
  }
  expect(cuantos[0]!).toBeLessThan(cuantos[3]!);
});

for (const ancho of [320, 390, 768, 1024, 1440]) {
  test(`a ${ancho} px no hay desplazamiento horizontal, tampoco con la tabla abierta`, async ({ page }) => {
    await abrir(page, ancho);
    const sobra = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await sobra()).toBeLessThanOrEqual(0);
    await page.getByText('Ver los 16 issues en una tabla').click();
    await expect(page.getByRole('table')).toBeVisible();
    expect(await sobra()).toBeLessThanOrEqual(0);
  });
}

for (const ancho of [320, 390]) {
  test(`a ${ancho} px el recuadro queda dentro de la tarjeta`, async ({ page }) => {
    await abrir(page, ancho);
    await page.getByRole('group', { name: /Costo por issue/ }).focus();
    const recuadro = page.locator('.globo');
    const tarjeta = (await page.locator('.bloque-costo').boundingBox())!;
    // Del último al central (#9) y al primero (#1).
    for (const [pulsaciones, numero] of [[0, 16], [7, 9], [8, 1]] as const) {
      for (let k = 0; k < pulsaciones; k++) await page.keyboard.press('ArrowLeft');
      await expect(recuadro).toContainText(`Tarea #${numero}`);
      const caja = (await recuadro.boundingBox())!;
      expect(caja.x).toBeGreaterThanOrEqual(tarjeta.x);
      expect(caja.x + caja.width).toBeLessThanOrEqual(tarjeta.x + tarjeta.width);
    }
  });
}

test.describe('con pantalla táctil', () => {
  test.use({ hasTouch: true });
  test('un toque abre el recuadro y no se cierra al levantar el dedo', async ({ page }) => {
    await abrir(page, 390);
    await page.locator('.grafico-linea').tap();
    await expect(page.locator('.globo')).toContainText('Tarea #');
  });
});

for (const [ancho, columnas] of [[1200, 2], [1199, 1]] as const) {
  test(`a ${ancho} px la lista de costo tiene ${columnas} columnas`, async ({ page }) => {
    await abrir(page, ancho);
    const equis = await page.locator('.barras-costo .barra-issue').evaluateAll((b) => b.map((e) => e.getBoundingClientRect().x));
    expect(new Set(equis).size).toBe(columnas);
  });
}

test('a 390 px las barras miden 10 px sobre una pista entera y los tramos pequeños se ven', async ({ page }) => {
  const uso = (rol: string, Read: number, Bash = 0) => ({ ...entradas[0]!, rol, herramientas: { Read, Bash } });
  const pocas = [uso('planificador', 11, 633), uso('implementador', 3), uso('revisor', 5)];
  await abrir(page, 390, { ...datos, [`${BASE}/indice.json`]: { estado: 200, cuerpo: JSON.stringify(pocas) } });
  const todas = await page.locator('.pista-seg').evaluateAll((pistas) =>
    pistas.map((p) => `${p.getBoundingClientRect().height} ${p.parentElement!.clientWidth - p.getBoundingClientRect().width}`),
  );
  expect(new Set(todas)).toEqual(new Set(['10 0']));
  const barras = await page.locator('.bloque-herramientas .pista-seg').evaluateAll((pistas) =>
    pistas.map((p) => ({
      alto: p.getBoundingClientRect().height,
      sobra: p.parentElement!.clientWidth - p.getBoundingClientRect().width,
      parte: p.firstElementChild!.getBoundingClientRect().width / p.getBoundingClientRect().width,
      tramos: [...p.querySelectorAll('.barra-tramo')].map((t) => ({
        ...t.getBoundingClientRect().toJSON(),
        trama: getComputedStyle(t).backgroundImage,
      })),
    })),
  );
  expect(barras).toHaveLength(2);
  for (const b of barras) {
    expect([b.alto, b.sobra]).toEqual([10, 0]);
    for (const t of b.tramos) expect([t.height, t.trama]).toEqual([10, 'none']);
  }
  expect(barras[0]!.parte).toBeCloseTo(1, 2);
  const chicos = barras[1]!.tramos;
  expect(chicos).toHaveLength(3);
  for (const [k, t] of chicos.entries()) {
    expect(t.width).toBeGreaterThanOrEqual(2);
    if (k) expect(t.left - chicos[k - 1]!.right).toBeCloseTo(2, 1);
  }
});

for (const minimo of [0, 50, 90, 99.5, 100]) {
  test(`a 320 px el texto del mínimo ${minimo} cabe en el medidor`, async ({ page }) => {
    const criterio = { ...JSON.parse(datos[`${BASE}/metricas.json`].cuerpo).criterio, minimoPorcentaje: minimo };
    await abrir(page, 320, { ...datos, [`${BASE}/metricas.json`]: { estado: 200, cuerpo: JSON.stringify({ criterio }) } });
    const medidor = (await page.locator('.medidor-delegacion').boundingBox())!;
    const texto = (await page.locator('.medidor-minimo').boundingBox())!;
    expect(texto.x).toBeGreaterThanOrEqual(medidor.x);
    expect(texto.y).toBeGreaterThanOrEqual(medidor.y);
    expect(texto.x + texto.width).toBeLessThanOrEqual(medidor.x + medidor.width);
  });
}

for (const [ancho, medidorMin, letraMin, letraMax] of [[320, 0, 10, 16], [390, 0, 10, 16], [1440, 400, 12.5, 13.5]] as const) {
  test(`a ${ancho} px el medidor y su mínimo tienen un tamaño legible`, async ({ page }) => {
    await abrir(page, ancho);
    const medidor = (await page.locator('.medidor-delegacion').boundingBox())!;
    expect(medidor.width).toBeGreaterThanOrEqual(medidorMin);
    // El texto se escala con el svg: píxeles en pantalla = tamaño × ancho / 216 del viewBox.
    const letra = await page.locator('.medidor-minimo').evaluate((t) => parseFloat(getComputedStyle(t).fontSize));
    expect((letra * medidor.width) / 216).toBeGreaterThanOrEqual(letraMin);
    expect((letra * medidor.width) / 216).toBeLessThanOrEqual(letraMax);
    await expect(page.locator('.medidor-valor')).toHaveCSS('filter', /47, 176, 255/);
    await expect(page.locator('.medidor-falta')).toHaveCSS('stroke', 'rgb(255, 138, 61)');
    await expect(page.locator('.medidor-falta')).toHaveCSS('stroke-opacity', '0.25');
  });
}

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
