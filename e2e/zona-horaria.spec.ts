import { expect, test } from '@playwright/test';
import { simularRed } from './red';

test.use({ timezoneId: 'Pacific/Auckland' });

test('la fecha sale en UTC con otra zona horaria del navegador', async ({ page }) => {
  await simularRed(page, {
    'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json': {
      estado: 200,
      cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]),
    },
    'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json': {
      estado: 200,
      cuerpo: JSON.stringify([
        { issue: 1, tipo: 'tarea', rol: 'x', estadoResultante: 'ok', fin: '2026-03-05T07:04:00Z' },
      ]),
    },
  });
  await page.goto('./');
  await expect(page.getByText('Actualizado 05/03 a las 07:04 UTC')).toBeVisible();
});
