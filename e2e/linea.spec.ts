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

const tareas = (cuantas: Record<string, number>) => {
  const estados = Object.entries(cuantas).flatMap(([estado, n]) => Array<string>(n).fill(`factory:${estado}`));
  const entradas = estados.map((estadoResultante, i) => ({ issue: i + 1, tipo: 'tarea', rol: 'x', estadoResultante, fin: null }));
  return { [PROYECTOS]: proyectos, [INDICE]: { estado: 200, cuerpo: JSON.stringify(entradas) } };
};

test('con 16 en Implementar las fichas y «+1» no se cruzan con la rama', async ({ page }) => {
  await simularRed(page, tareas({ implementar: 16, bloqueada: 1 }));
  await page.goto('./');
  const resto = await page.getByText('+1', { exact: true }).boundingBox();
  const rama = await page.getByRole('group', { name: /^Rama Bloqueada/ }).locator('polygon').first().boundingBox();
  expect(resto!.y + resto!.height).toBeLessThan(rama!.y);
});

for (const estado of ['hecha', 'bloqueada']) {
  test(`con 18 en ${estado} el dibujo termina unos 10 px después de lo último`, async ({ page }) => {
    await simularRed(page, tareas({ [estado]: 18 }));
    await page.goto('./');
    await expect(page.getByText('+3', { exact: true })).toBeVisible();
    const sobra = await page.getByRole('group', { name: 'Línea de la factory' }).evaluate((svg: SVGSVGElement) => {
      const cajas = [...svg.querySelectorAll<SVGGraphicsElement>('g[role="group"] :is(polygon, rect, text, path)')];
      return svg.viewBox.baseVal.height - Math.max(...cajas.map((c) => c.getBBox().y + c.getBBox().height));
    });
    expect(sobra).toBeGreaterThanOrEqual(9);
    expect(sobra).toBeLessThanOrEqual(12);
  });
}

test('en vertical «+N» usa el color del texto, que contrasta con el vidrio', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await simularRed(page, tareas({ hecha: 43 }));
  await page.goto('./');
  await expect(page.getByText('+28', { exact: true })).toHaveCSS('fill', 'rgb(230, 237, 249)');
});

test('la barra inferior tiene un solo borde exterior', async ({ page }) => {
  await simularRed(page, tareas({}));
  await page.goto('./');
  const barra = page.getByRole('list', { name: 'Estado del panel' });
  await expect(barra).toHaveCSS('border-top-width', '1px');
  const tarjetas = barra.getByRole('listitem');
  await expect(tarjetas).toHaveCount(5);
  for (const t of await tarjetas.all()) {
    await expect(t).toHaveCSS('border-width', '0px');
    await expect(t).toHaveCSS('box-shadow', 'none');
  }
});

test('se ve entera la versión del modelo que respondió', async ({ page }) => {
  await simularRed(page, {
    [PROYECTOS]: proyectos,
    [INDICE]: {
      estado: 200,
      cuerpo: JSON.stringify([
        {
          issue: 1, tipo: 'tarea', rol: 'implementador', modelo: 'sonnet', estadoResultante: 'factory:en-revision', fin: null,
          datos: { modelos: ['claude-sonnet-5-6'] },
        },
      ]),
    },
  });
  await page.goto('./');
  const agente = page.getByRole('group', { name: 'Agente Implementador: Sonnet 5.6' });
  await expect(agente.getByText('Sonnet 5.6', { exact: true })).toBeVisible();
});
