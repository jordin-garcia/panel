import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { AGENTES, modelosDeAgentes } from '../logica/agentes';
import { COLORES } from '../logica/colores';
import { Orquestador } from './Orquestador';

afterEach(cleanup);

const modelos = modelosDeAgentes([]);

function pintar(trabajando: string[] = [], enVivo = false) {
  const { container } = render(<Orquestador modelos={modelos} trabajando={new Set(trabajando)} enVivo={enVivo} />);
  return container;
}

test('la escena trae esfera, «IA», circuitos, partículas y plataforma, igual en cada montaje', () => {
  const c = pintar();
  expect(c.querySelector('svg')!.getAttribute('viewBox')).toBe('0 -78 700 832');
  expect(c.querySelectorAll('.orq-gira .orq-vertice')).toHaveLength(230);
  expect(c.querySelector('.orq-ia')!.textContent).toBe('IA');
  expect(c.querySelectorAll('.orq-circuito')).toHaveLength(22);
  expect(c.querySelectorAll('.orq-sube')).toHaveLength(46);
  expect(c.querySelectorAll('ellipse.orq-plataforma')).toHaveLength(7);
  const escena = c.querySelector('.orq-escena')!;
  for (const l of c.querySelectorAll('.orq-linea')) {
    expect(l.compareDocumentPosition(escena)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  }
  const dibujo = c.innerHTML;
  cleanup();
  expect(pintar().innerHTML).toBe(dibujo);
});

test('el svg es decorativo y trae cinco nodos y cinco líneas', () => {
  const c = pintar();
  const svg = c.querySelector('svg')!;
  expect(svg.getAttribute('aria-hidden')).toBe('true');
  expect(svg.getAttribute('focusable')).toBe('false');
  expect(svg.textContent).toContain('IA');
  expect(svg.textContent).toContain('ORQUESTADOR DE AGENTES');
  for (const a of AGENTES) {
    const nodo = c.querySelector(`.orq-nodo[data-rol="${a.rol}"] polygon`);
    expect(nodo?.getAttribute('stroke')).toBe(COLORES[a.estacion]);
  }
  expect(c.querySelectorAll('.orq-nodo')).toHaveLength(5);
  expect(c.querySelectorAll('.orq-linea')).toHaveLength(5);
  expect(svg.textContent).toContain('sin ejecuciones');
});

test('con trabajando = revisor solo su nodo y su línea van encendidos', () => {
  const c = pintar(['revisor']);
  for (const a of AGENTES) {
    const activo = a.rol === 'revisor';
    expect(c.querySelector(`.orq-nodo[data-rol="${a.rol}"]`)!.classList.contains('orq-activo')).toBe(activo);
    expect(c.querySelector(`.orq-linea[data-rol="${a.rol}"]`)!.classList.contains('orq-activo')).toBe(activo);
  }
});

test('la placa inferior distingue planta en vivo y sin datos en vivo', () => {
  expect(pintar([], true).textContent).toContain('Planta en vivo');
  cleanup();
  expect(pintar([], false).textContent).toContain('Planta sin datos en vivo');
});

test('las líneas apagadas se ven: sin filtro y el filtro no depende de la caja de la línea', () => {
  const c = pintar(['revisor']);
  for (const a of AGENTES) {
    const l = c.querySelector(`.orq-linea[data-rol="${a.rol}"]`)!;
    expect(l.hasAttribute('filter')).toBe(a.rol === 'revisor');
  }
  expect(c.querySelector('#orq-brillo')!.getAttribute('filterUnits')).toBe('userSpaceOnUse');
});

test('los textos van debajo del hexágono y los del Revisor a su derecha', () => {
  const c = pintar();
  for (const a of AGENTES) {
    const t = c.querySelector(`.orq-nodo[data-rol="${a.rol}"] .orq-nombre`)!;
    expect(t.getAttribute('text-anchor')).toBe(a.rol === 'revisor' ? 'start' : 'middle');
  }
});

test('el svg no contiene la palabra «trabajando»', () => {
  expect(pintar(['revisor']).querySelector('svg')!.textContent).not.toContain('trabajando');
});
