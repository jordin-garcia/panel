import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { AGENTES, modelosDeAgentes } from '../logica/agentes';
import { COLORES } from '../logica/colores';
import { Orquestador } from './Orquestador';

afterEach(cleanup);

const modelos = modelosDeAgentes([]);
const ROLES = AGENTES.map((a) => a.rol);

function pintar(trabajando: string[] = [], enVivo = false) {
  const { container } = render(<Orquestador modelos={modelos} trabajando={new Set(trabajando)} enVivo={enVivo} />);
  return container;
}

test('la escena trae esfera, «IA», circuitos, partículas y plataforma, igual en cada montaje', () => {
  // Los id de HexagonoVidrio cambian de un montaje a otro.
  const sinIds = (html: string) => html.replace(/hexagono-\w+-(halo|brillo)/g, '$1');
  const c = pintar();
  expect(c.querySelector('svg')!.getAttribute('viewBox')).toBe('0 -78 700 832');
  expect(c.querySelectorAll('.orq-gira .orq-vertice')).toHaveLength(230);
  expect(c.querySelector('.orq-ia')!.textContent).toBe('IA');
  expect(c.querySelectorAll('.orq-circuito')).toHaveLength(22);
  expect(c.querySelectorAll('.orq-sube')).toHaveLength(46);
  expect(c.querySelectorAll('ellipse.orq-plataforma')).toHaveLength(7);
  const escena = c.querySelector('.orq-escena')!;
  for (const rayo of c.querySelectorAll('.orq-rayo')) {
    expect(rayo.compareDocumentPosition(escena)).toBe(Node.DOCUMENT_POSITION_PRECEDING);
  }
  const dibujo = sinIds(c.innerHTML);
  cleanup();
  expect(sinIds(pintar().innerHTML)).toBe(dibujo);
});

test('el svg es decorativo y trae cinco hexágonos de vidrio y cinco rayos de tres trazos', () => {
  const c = pintar();
  const svg = c.querySelector('svg')!;
  expect(svg.getAttribute('aria-hidden')).toBe('true');
  expect(svg.getAttribute('focusable')).toBe('false');
  expect(svg.textContent).toContain('IA');
  expect(svg.textContent).toContain('ORQUESTADOR DE AGENTES');
  for (const a of AGENTES) {
    const halo = c.querySelector(`.orq-nodo[data-rol="${a.rol}"] .hexagono-halo`);
    expect(halo?.getAttribute('stroke')).toBe(COLORES[a.estacion]);
    const trazos = [...c.querySelectorAll(`.orq-rayo[data-rol="${a.rol}"] path`)];
    expect(new Set(trazos.map((t) => t.getAttribute('d'))).size).toBe(3);
  }
  expect(c.querySelectorAll('.orq-nodo')).toHaveLength(5);
  expect(c.querySelectorAll('.orq-rayo')).toHaveLength(5);
  expect(c.querySelectorAll('line:not(.orq-gira line)')).toHaveLength(0);
  expect(svg.textContent).toContain('sin ejecuciones');
});

test.each([[['revisor']], [[]]])('con trabajando = %j solo esos rayos y hexágonos van encendidos', (trabajando) => {
  const c = pintar(trabajando);
  for (const rol of ROLES) {
    const activo = trabajando.includes(rol as never);
    const rayo = c.querySelector(`.orq-rayo[data-rol="${rol}"]`)!;
    expect(rayo.classList.contains('orq-activo')).toBe(activo);
    expect(rayo.querySelectorAll('.orq-luz')).toHaveLength(activo ? 1 : 0);
    const halo = c.querySelector(`.orq-nodo[data-rol="${rol}"] .hexagono-halo`)!;
    expect(halo.classList.contains('hexagono-halo-activo')).toBe(activo);
  }
});

test('la placa inferior distingue planta en vivo y sin datos en vivo', () => {
  expect(pintar([], true).textContent).toContain('Planta en vivo');
  cleanup();
  expect(pintar([], false).textContent).toContain('Planta sin datos en vivo');
});

test('los textos van debajo del hexágono y los del Revisor a su derecha', () => {
  const c = pintar();
  for (const a of AGENTES) {
    const t = c.querySelector(`.orq-nodo[data-rol="${a.rol}"] .orq-nombre`)!;
    expect(t.getAttribute('text-anchor')).toBe(a.rol === 'revisor' ? 'start' : 'middle');
  }
});

test('«· trabajando» va en el texto del modelo y solo en el agente que trabaja', () => {
  const c = pintar(['revisor']);
  for (const rol of ROLES) {
    const texto = c.querySelector(`.orq-nodo[data-rol="${rol}"] .orq-modelo`)!.textContent;
    expect(texto).toBe(rol === 'revisor' ? 'sin ejecuciones · trabajando' : 'sin ejecuciones');
  }
  expect(c.querySelector('svg')!.textContent!.match(/trabajando/g)).toHaveLength(1);
});

test('solo un modelo que no cabe centrado en móvil lleva desplazamiento al borde del svg', () => {
  const c = pintar([...ROLES]);
  const anclas = ROLES.map((rol) => {
    const t = c.querySelector<SVGElement>(`.orq-nodo[data-rol="${rol}"] .orq-modelo`)!;
    return [t.getAttribute('x'), t.style.getPropertyValue('--dx')];
  });
  expect(anclas).toEqual([['95', '-91px'], ['110', '-106px'], ['394', ''], ['590', '106px'], ['605', '91px']]);
  cleanup();
  const { container } = render(<Orquestador modelos={{ implementador: { tipo: 'modelo', modelo: 'sonnet' } }} trabajando={new Set(['implementador'])} enVivo />);
  expect(container.querySelector('[data-rol="implementador"] .orq-al-borde')).toBeNull();
  expect(container.querySelector('.orq-estado tspan[fill="#4ade80"]')?.textContent).toBe('en vivo');
  expect(container.querySelector('#orq-b3')!.getAttribute('filterUnits')).toBe('userSpaceOnUse');
});
