import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { BarraEstado } from './BarraEstado';

afterEach(cleanup);

test('muestra las cinco tarjetas con sus dos líneas y el proyecto elegido', () => {
  const { container } = render(<BarraEstado proyecto="Alfa" />);
  const pares = [
    ['Fuente de datos', 'GitHub'],
    ['Refresco', 'Cada 3 minutos'],
    ['Zona horaria', 'Hora de Guatemala'],
    ['Proyecto', 'Alfa'],
    ['Agentes', '5 roles'],
  ];
  const items = container.querySelectorAll('li');
  expect(items).toHaveLength(5);
  pares.forEach(([rotulo, valor], i) => {
    expect(items[i]!.textContent).toBe(`${rotulo}${valor}`);
  });
  expect(screen.getByText('Alfa')).toBeTruthy();
});

test('los iconos son decorativos', () => {
  const { container } = render(<BarraEstado proyecto="Alfa" />);
  const iconos = container.querySelectorAll('svg');
  expect(iconos).toHaveLength(5);
  iconos.forEach((s) => expect(s.getAttribute('aria-hidden')).toBe('true'));
});
