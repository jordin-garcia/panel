import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { GraficaCosto } from './GraficaCosto';

afterEach(cleanup);

const issue = (numero: number, revisor: number | null = 0.5) => ({
  numero,
  revisor,
  nombre: `${revisor === null ? 'Especificación' : 'Tarea'} #${numero}`,
  total: numero,
  grupos: [],
});
const caja = () => screen.getByRole('group', { name: /Costo por issue/ });
const recuadro = () => screen.getByRole('status').textContent;
const tecla = (key: string) => fireEvent.keyDown(caja(), { key });

test('con el foco sale el último; las flechas no rebasan los extremos y Escape cierra', () => {
  const { container, rerender } = render(<GraficaCosto issues={[issue(2), issue(1)]} />);
  expect(caja().tabIndex).toBe(0);
  expect(recuadro()).toBe('');
  fireEvent.focus(caja());
  expect(recuadro()).toBe('Tarea #22,00 USD Total0,50 USD Revisor');
  tecla('ArrowRight');
  expect(recuadro()).toContain('Tarea #2');
  tecla('ArrowLeft');
  tecla('ArrowLeft');
  expect(recuadro()).toContain('Tarea #1');
  expect(container.querySelector('.mira')!.getAttribute('x1')).toBe('0%');
  tecla('Escape');
  expect(recuadro()).toBe('');
  expect(container.querySelector('.mira')).toBeNull();
  tecla('ArrowLeft');
  rerender(<GraficaCosto issues={[issue(1)]} />);
  expect(recuadro()).toContain('Tarea #1');
  expect(container.innerHTML).not.toContain('NaN');
  fireEvent.blur(caja());
  expect(recuadro()).toBe('');
});

test('las flechas con Alt, Ctrl o Cmd se dejan al navegador; solas mueven y se anulan', () => {
  render(<GraficaCosto issues={[issue(3), issue(2), issue(1)]} />);
  fireEvent.focus(caja());
  // fireEvent devuelve false si el evento quedó anulado.
  expect(tecla('ArrowLeft')).toBe(false);
  expect(recuadro()).toContain('Tarea #2');
  for (const modificador of ['altKey', 'ctrlKey', 'metaKey']) {
    for (const key of ['ArrowLeft', 'ArrowRight']) {
      expect(fireEvent.keyDown(caja(), { key, [modificador]: true }), `${modificador} ${key}`).toBe(true);
      expect(recuadro(), `${modificador} ${key}`).toContain('Tarea #2');
    }
  }
  expect(tecla('ArrowRight')).toBe(false);
  expect(recuadro()).toContain('Tarea #3');
});

test('ratón y toque marcan el más cercano; el toque no se cierra al levantar el dedo', () => {
  const { container } = render(<GraficaCosto issues={[issue(3), issue(2, null), issue(1)]} />);
  container.querySelector('.grafico-linea')!.getBoundingClientRect = () => ({ left: 100, width: 200 }) as DOMRect;
  fireEvent.pointerMove(caja(), { clientX: 190, pointerType: 'mouse' });
  expect(recuadro()).toBe('Especificación #22,00 USD Total');
  fireEvent.pointerLeave(caja(), { pointerType: 'mouse' });
  expect(recuadro()).toBe('');
  fireEvent.pointerDown(caja(), { clientX: 0, pointerType: 'touch' });
  fireEvent.focus(caja());
  fireEvent.pointerLeave(caja(), { pointerType: 'touch' });
  expect(recuadro()).toContain('Tarea #1');
});
