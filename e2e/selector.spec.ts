import { expect, test } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const datos = {
  [PROYECTOS]: {
    estado: 200,
    cuerpo: JSON.stringify([
      { nombre: 'Alfa', repo: 'o/alfa' },
      { nombre: 'Beta', repo: 'o/beta' },
    ]),
  },
};

test('el selector muestra los proyectos y permite cambiar', async ({ page }) => {
  await simularRed(page, datos);
  await page.goto('./');
  const botones = page.locator('button[aria-pressed]');
  await expect(botones).toHaveText(['Alfa', 'Beta']);
  await expect(botones.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Beta' }).click();
  await expect(page).toHaveURL(/#Beta$/);
  await expect(page.getByRole('button', { name: 'Beta' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { level: 2, name: 'Línea de Beta' })).toHaveText('Línea de Beta');
});

test('el teclado activa un botón', async ({ page }) => {
  await simularRed(page, datos);
  await page.goto('./');
  await page.getByRole('button', { name: 'Alfa' }).focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#Beta$/);
});

test('abrir con fragmento elige el proyecto; uno inexistente, el primero', async ({ page }) => {
  await simularRed(page, datos);
  await page.goto('./#Beta');
  await expect(page.getByRole('heading', { level: 2, name: 'Línea de Beta' })).toHaveText('Línea de Beta');
  await page.goto('./#no-existe');
  await expect(page.getByRole('heading', { level: 2, name: 'Línea de Alfa' })).toHaveText('Línea de Alfa');
});
