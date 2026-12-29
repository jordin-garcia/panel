import { expect, test } from '@playwright/test';
import { simularRed } from './red';

test.use({ timezoneId: 'Pacific/Auckland' });

test('la fecha sale en la hora de Guatemala con otra zona horaria del navegador', async ({ page }) => {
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
  await expect(page.getByText('Actualizado 05/03 a las 01:04 (hora de Guatemala)')).toBeVisible();
});

test('la hora de lectura en vivo sale en la hora de Guatemala con otra zona horaria', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-03-05T07:04:00Z') });
  await simularRed(page, {
    'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json': {
      estado: 200,
      cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]),
    },
    'https://api.github.com/repos/o/alfa/issues?state=all&sort=updated&direction=desc&per_page=100': {
      estado: 200,
      cuerpo: '[]',
    },
  });
  await page.goto('./');
  await expect(page.getByText('En vivo · leído a las 01:04 (hora de Guatemala)')).toBeVisible();
});
