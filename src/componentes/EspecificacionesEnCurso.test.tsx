import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { EspecificacionesEnCurso } from './EspecificacionesEnCurso';

afterEach(cleanup);

test('sin especificaciones no se muestra nada', () => {
  render(<EspecificacionesEnCurso issues={[]} repo="o/p" />);
  expect(screen.queryByText('Especificaciones en curso')).toBeNull();
});

test('muestra encabezado y una ficha enlazada por especificación', () => {
  render(<EspecificacionesEnCurso issues={[{ numero: 5, tipo: 'especificacion' }]} repo="o/p" />);
  expect(screen.getByRole('heading', { name: 'Especificaciones en curso' })).toBeTruthy();
  const a = screen.getByRole('link', { name: 'Especificación #5' });
  expect(a.getAttribute('href')).toBe('https://github.com/o/p/issues/5');
});

test('cada ficha va en su propio svg dentro de un contenedor que salta de línea', () => {
  const issues = [1, 2, 3].map((numero) => ({ numero, tipo: 'especificacion' as const }));
  render(<EspecificacionesEnCurso issues={issues} repo="o/p" />);
  const grupo = screen.getByRole('group', { name: 'Fichas de especificaciones en curso' });
  expect(grupo.tagName.toLowerCase()).toBe('div');
  expect(grupo.querySelectorAll(':scope > svg')).toHaveLength(3);
});
