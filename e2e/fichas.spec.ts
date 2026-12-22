import { expect, test } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const INDICE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json';

test('las fichas son enlaces con foco visible y la fila de especificaciones en curso aparece', async ({ page }) => {
  const entradas = [
    ...Array.from({ length: 18 }, (_, i) => ({
      issue: i + 10, tipo: 'tarea', rol: 'x', estadoResultante: 'factory:implementar', fin: null,
    })),
    { issue: 2, tipo: 'especificacion', rol: 'x', estadoResultante: 'factory:en-curso', fin: null },
  ];
  await simularRed(page, {
    [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
    [INDICE]: { estado: 200, cuerpo: JSON.stringify(entradas) },
  });
  await page.goto('./');
  const impl = page.getByRole('group', { name: 'Estación Implementar: 18 issues' });
  await expect(impl.getByRole('link')).toHaveCount(15);
  await expect(impl.getByText('+3')).toBeVisible();
  await expect(page.getByText('Especificaciones en curso', { exact: true })).toBeVisible();
  const espec = page.getByRole('link', { name: 'Especificación #2' });
  await expect(espec).toHaveAttribute('href', 'https://github.com/o/alfa/issues/2');

  let enfocada = false;
  for (let i = 0; i < 40 && !enfocada; i++) {
    await page.keyboard.press('Tab');
    enfocada = await espec.evaluate((el) => el === document.activeElement);
  }
  expect(enfocada).toBe(true);
  const trazo = await espec.locator('rect').evaluate((el) => getComputedStyle(el).stroke);
  expect(trazo).toBe('rgb(255, 255, 255)');
});

test('las cifras de fichas y del resto usan la fuente de cifras', async ({ page }) => {
  const entradas = [
    ...Array.from({ length: 18 }, (_, i) => ({
      issue: i + 10, tipo: 'tarea', rol: 'x', estadoResultante: 'factory:implementar', fin: null,
    })),
    { issue: 2, tipo: 'especificacion', rol: 'x', estadoResultante: 'factory:en-curso', fin: null },
  ];
  await simularRed(page, {
    [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
    [INDICE]: { estado: 200, cuerpo: JSON.stringify(entradas) },
  });
  await page.goto('./');
  const primera = (l: import('@playwright/test').Locator) =>
    l.evaluate((el) => getComputedStyle(el).fontFamily.split(',')[0]!.trim());
  const impl = page.getByRole('group', { name: 'Estación Implementar: 18 issues' });
  await expect(impl.getByText('+3')).toBeVisible();
  expect(await primera(impl.locator('.ficha-numero').first())).toBe('Bahnschrift');
  expect(await primera(impl.getByText('+3'))).toBe('Bahnschrift');
  const fila = page.getByRole('group', { name: 'Fichas de especificaciones en curso' });
  expect(await primera(fila.locator('.ficha-numero').first())).toBe('Bahnschrift');
});
