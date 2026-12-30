import { expect, test } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const INDICE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json';

for (const ancho of [320, 390, 1280]) {
  test(`a ${ancho} px los agentes caben en el svg y la placa contiene su texto`, async ({ page }) => {
    await simularRed(page, { [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) } });
    await page.setViewportSize({ width: ancho, height: 800 });
    await page.goto('./');
    await expect(page.locator('.orq-estado')).toHaveText('Planta sin datos en vivo');
    const fuera = await page.evaluate(() => {
      const caja = (e: Element) => e.getBoundingClientRect();
      const dentro = (a: DOMRect, b: DOMRect) =>
        a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;
      const svg = caja(document.querySelector('.orquestador svg')!);
      const textos = [...document.querySelectorAll('.orq-nombre, .orq-modelo')];
      const malos = textos.filter((t) => !dentro(caja(t), svg)).map((t) => t.textContent);
      const estado = document.querySelector('.orq-estado')!;
      for (const version of ['Planta sin datos en vivo', 'Planta en vivo']) {
        estado.textContent = version;
        if (!dentro(caja(estado), caja(document.querySelector('.orq-placa')!))) malos.push(version);
      }
      return { textos: textos.length, malos };
    });
    expect(fuera).toEqual({ textos: 10, malos: [] });
  });
}

test('a 320 px el orquestador se ve y no hay desplazamiento horizontal', async ({ page }) => {
  await simularRed(page, {
    [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
    [INDICE]: {
      estado: 200,
      cuerpo: JSON.stringify([
        { issue: 1, tipo: 'tarea', rol: 'revisor', modelo: 'opus', estadoResultante: 'factory:en-revision', fin: null },
      ]),
    },
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');
  const orquestador = page.locator('.orquestador svg');
  await expect(orquestador).toBeVisible();
  await expect(orquestador).toContainText('ORQUESTADOR DE AGENTES');
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(cliente);
});
