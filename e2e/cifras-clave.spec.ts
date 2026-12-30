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

for (const [ancho, visibles] of [
  [719, 0],
  [720, 3],
] as const) {
  test(`a ${ancho} px se ven ${visibles} hexágonos en las cifras`, async ({ page }) => {
    await simularRed(page, datos);
    await page.setViewportSize({ width: ancho, height: 800 });
    await page.goto('./');
    await posiciones(page);
    await expect(page.locator('.cifra-clave svg')).toHaveCount(3);
    await expect(page.locator('.cifra-clave svg').filter({ visible: true })).toHaveCount(visibles);
  });
}

for (const ancho of [900, 1280]) {
  test(`a ${ancho} px no se parte ninguna palabra de las etiquetas`, async ({ page }) => {
    await simularRed(page, datos);
    await page.setViewportSize({ width: ancho, height: 800 });
    await page.goto('./');
    await posiciones(page);
    const partidas = await page.locator('.cifra-clave-etiqueta').evaluateAll((etiquetas) =>
      etiquetas.flatMap((e) =>
        [...e.textContent!.matchAll(/\S+/g)]
          .filter((m) => {
            const rango = document.createRange();
            rango.setStart(e.firstChild!, m.index);
            rango.setEnd(e.firstChild!, m.index + m[0].length);
            return rango.getClientRects().length > 1;
          })
          .map((m) => m[0]),
      ),
    );
    expect(partidas).toEqual([]);
  });
}

const conCostos = (costos: number[]) => ({
  ...datos,
  [INDICE]: {
    estado: 200,
    cuerpo: JSON.stringify(
      costos.map((costoEstimadoUsd, i) => ({
        issue: i + 1,
        tipo: 'tarea',
        rol: 'revisor',
        modelo: 'opus',
        estadoResultante: 'factory:en-revision',
        fin: null,
        costoEstimadoUsd,
      })),
    ),
  },
});

// Un total ancho encoge la curva; uno corto la deja crecer y estrecha el detalle.
for (const [costos, total] of [
  [[1234.56, 1234.56, 1234.56], '3703,68 USD'],
  [[1, 1, 2], '4,00 USD'],
] as const) {
  for (const [ancho, visibles] of [
    [719, 0],
    [720, 1],
    [900, 1],
    [1280, 1],
  ] as const) {
    test(`a ${ancho} px y ${total} hay ${visibles} curvas visibles y no se parten palabras`, async ({ page }) => {
      await simularRed(page, conCostos([...costos]));
      await page.setViewportSize({ width: ancho, height: 800 });
      await page.goto('./');
      await posiciones(page);
      const tarjeta = page.locator('.cifra-clave').last();
      await expect(tarjeta.locator('.cifra-clave-valor')).toHaveText(total);
      await expect(page.locator('.cifra-clave-curva').filter({ visible: true })).toHaveCount(visibles);
      if (ancho < 720) return;
      const partidas = await tarjeta.locator(':scope > span').evaluateAll((textos) =>
        textos.flatMap((e) =>
          [...e.textContent!.matchAll(/\S+/g)]
            .filter((m) => {
              const rango = document.createRange();
              rango.setStart(e.firstChild!, m.index);
              rango.setEnd(e.firstChild!, m.index + m[0].length);
              return rango.getClientRects().length > 1;
            })
            .map((m) => m[0]),
        ),
      );
      expect(partidas).toEqual([]);
      const curva = (await page.locator('.cifra-clave-curva').boundingBox())!;
      const placa = (await tarjeta.boundingBox())!;
      expect(curva.width).toBeGreaterThan(20);
      expect(curva.x + curva.width).toBeLessThanOrEqual(placa.x + placa.width);
    });
  }
}

for (const ancho of [900, 960, 1024, 1280]) {
  test(`a ${ancho} px «37,31 USD» ocupa una sola línea`, async ({ page }) => {
    await simularRed(page, conCostos([12, 12, 13.31]));
    await page.setViewportSize({ width: ancho, height: 800 });
    await page.goto('./');
    await posiciones(page);
    const valor = page.locator('.cifra-clave-valor').last();
    await expect(valor).toHaveText('37,31 USD');
    const lineas = await valor.evaluate((e) => {
      const rango = document.createRange();
      rango.selectNodeContents(e);
      return rango.getClientRects().length;
    });
    expect(lineas).toBe(1);
    const curva = (await page.locator('.cifra-clave-curva').boundingBox())!;
    expect(curva.width).toBeGreaterThanOrEqual(24);
  });
}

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
