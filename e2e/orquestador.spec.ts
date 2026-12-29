import { expect, test } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const INDICE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json';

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
