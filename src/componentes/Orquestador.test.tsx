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

test('el svg es decorativo y trae el núcleo, cinco nodos, cinco líneas y la plataforma', () => {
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
  expect(c.querySelectorAll('.orq-anillo').length).toBeGreaterThanOrEqual(2);
  expect(c.querySelectorAll('ellipse.orq-plataforma').length).toBeGreaterThanOrEqual(2);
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

test('la píldora distingue planta en vivo y sin datos en vivo', () => {
  expect(pintar([], true).textContent).toContain('Planta en vivo');
  cleanup();
  expect(pintar([], false).textContent).toContain('Planta sin datos en vivo');
});

test('el svg no contiene la palabra «trabajando»', () => {
  expect(pintar(['revisor']).querySelector('svg')!.textContent).not.toContain('trabajando');
});
