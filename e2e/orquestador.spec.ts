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

const ESTADOS = ['lista', 'implementar', 'en-revision', 'esperando-aprobacion', 'fusionada'];
const EVENTOS = ['issues', 'issues', 'issues', 'pull_request_review', 'pull_request'];

test('a 390 px, con los cinco trabajando, los textos se leen y caben', async ({ page }) => {
  await simularRed(page, {
    [PROYECTOS]: { estado: 200, cuerpo: JSON.stringify([{ nombre: 'Alfa', repo: 'o/alfa' }]) },
    'https://api.github.com/repos/o/alfa/issues?state=all&sort=updated&direction=desc&per_page=100': {
      estado: 200,
      cuerpo: JSON.stringify(
        ESTADOS.map((e, i) => ({ number: i + 1, title: `T${i}`, state: 'open', labels: [{ name: `factory:${e}` }] })),
      ),
    },
    'https://api.github.com/repos/o/alfa/actions/runs?status=in_progress&per_page=100': {
      estado: 200,
      cuerpo: JSON.stringify({
        workflow_runs: EVENTOS.map((event, i) => ({ name: 'factory', event, display_title: `T${i}`, head_branch: `factory/tarea-${i + 1}` })),
      }),
    },
  });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('./');
  await expect(page.locator('.orq-modelo', { hasText: 'sin ejecuciones · trabajando' })).toHaveCount(5);
  const r = await page.evaluate(() => {
    const svg = document.querySelector<SVGSVGElement>('.orquestador svg')!;
    const marco = svg.getBoundingClientRect();
    const escala = marco.width / svg.viewBox.baseVal.width;
    const textos = [...svg.querySelectorAll('.orq-nombre, .orq-modelo')];
    return {
      pequenos: [...svg.querySelectorAll('.orq-nombre')]
        .filter((t) => parseFloat(getComputedStyle(t).fontSize) * escala < 10)
        .map((t) => t.textContent),
      fuera: textos
        .filter((t) => {
          const c = t.getBoundingClientRect();
          return c.left < Math.max(marco.left, 0) || c.right > Math.min(marco.right, innerWidth) || c.top < marco.top || c.bottom > marco.bottom;
        })
        .map((t) => t.textContent),
      pisados: textos.flatMap((a, i) =>
        textos.slice(i + 1).filter((b) => {
          const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
          return p.left < q.right && q.left < p.right && p.top + 1 < q.bottom && q.top + 1 < p.bottom;
        }).map((b) => `${a.textContent} / ${b.textContent}`),
      ),
    };
  });
  expect(r).toEqual({ pequenos: [], fuera: [], pisados: [] });
  for (const clase of ['.orq-nombre', '.orq-modelo']) await expect(page.locator(clase).first()).toHaveCSS('paint-order', 'stroke');
  // Desde 720 px el modelo va centrado bajo su nombre (el del Revisor va a su derecha).
  await page.setViewportSize({ width: 1280, height: 800 });
  const desvios = await page.locator('.orq-nodo:not([data-rol="revisor"])').evaluateAll((nodos) => nodos.map((n) => {
    const [a, b] = [...n.querySelectorAll(':scope > text')].map((t) => t.getBoundingClientRect()).map((c) => c.left + c.width / 2);
    return Math.abs(a! - b!);
  }));
  expect(desvios.filter((d) => d < 2)).toHaveLength(4);
});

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
