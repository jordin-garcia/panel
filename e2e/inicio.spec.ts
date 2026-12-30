import { expect, test } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const INDICE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json';

test('la página de inicio muestra la planta', async ({ page }) => {
  await simularRed(page, {
    [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
    [INDICE]: {
      estado: 200,
      cuerpo: JSON.stringify([
        { issue: 1, tipo: 'tarea', rol: 'x', estadoResultante: 'ok', fin: '2026-03-05T07:04:00Z' },
      ]),
    },
  });
  await page.goto('./');
  await expect(page).toHaveTitle('IA Software Factory');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('IA Software Factory');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByText('IA Software Factory')).toHaveCount(1);
  await expect(page.getByText('Actualizado 05/03 a las 01:04 (UTC-6)')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/Planta de la factory|Guatemala/i, { useInnerText: true });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(1, 4, 12)');
});

test('el proyecto elegido se distingue en el selector y se puede cambiar', async ({ page }) => {
  await simularRed(page, {
    [PROYECTOS]: {
      estado: 200,
      cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }, { nombre: 'Beta', repo: 'o/beta' }]),
    },
  });
  await page.goto('./');
  const alfa = page.getByRole('button', { name: 'Alfa' });
  const beta = page.getByRole('button', { name: 'Beta' });
  await expect(alfa).toHaveAttribute('aria-pressed', 'true');
  const fondoAlfa = await alfa.evaluate((e) => getComputedStyle(e).backgroundColor);
  const fondoBeta = await beta.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(fondoAlfa).not.toBe(fondoBeta);
  await beta.click();
  await expect(beta).toHaveAttribute('aria-pressed', 'true');
});

test('un índice ausente muestra el estado vacío', async ({ page }) => {
  await simularRed(page, {
    [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
  });
  await page.goto('./');
  await expect(page.getByText('Este proyecto todavía no tiene ejecuciones.')).toBeVisible();
});
