import { expect, test } from '@playwright/test';
import { simularRed } from './red';

const PROYECTOS = 'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';
const INDICE = 'https://raw.githubusercontent.com/o/alfa/factory-datos/ejecuciones/indice.json';
const proyectos = { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) };

test('con indice.json en 404 la línea se ve con los nueve contadores a 0', async ({ page }) => {
  await simularRed(page, { [PROYECTOS]: proyectos });
  await page.goto('./');
  await expect(page.getByText('Este proyecto todavía no tiene ejecuciones.')).toBeVisible();
  const grupos = page.getByRole('group', { name: /^(Estación|Rama) / });
  await expect(grupos).toHaveCount(9);
  for (const g of await grupos.all()) await expect(g.getByText('0', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('group', { name: 'Línea de la factory' }).getByText('sin ejecuciones', { exact: true }),
  ).toHaveCount(5);
});

test('con un índice la línea muestra contadores y modelos', async ({ page }) => {
  await simularRed(page, {
    [PROYECTOS]: proyectos,
    [INDICE]: {
      estado: 200,
      cuerpo: JSON.stringify([
        { issue: 1, tipo: 'tarea', rol: 'revisor', modelo: 'opus', estadoResultante: 'factory:en-revision', fin: null },
        { issue: 2, tipo: 'tarea', rol: 'x', estadoResultante: 'factory:en-revision', fin: null },
      ]),
    },
  });
  await page.goto('./');
  await expect(
    page.getByRole('group', { name: 'Estación Revisar: 2 issues' }).getByText('2', { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('group', { name: 'Agente Revisor: opus' })).toBeVisible();
});
