import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { Cabecera } from './Cabecera';

afterEach(cleanup);

test('un único h1 «IA Software Factory», sin rótulo aparte', () => {
  const { container } = render(<Cabecera senal={null} avisos={[]} />);
  expect(screen.getAllByRole('heading')).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('IA Software Factory');
  expect(screen.getAllByText('IA Software Factory')).toHaveLength(1);
  expect(container.textContent).not.toContain('Planta de la factory');
  expect(container.querySelector('.rotulo')).toBeNull();
});

test('la marca es un svg decorativo dentro de un header', () => {
  const { container } = render(<Cabecera senal={null} avisos={[]} />);
  const svg = container.querySelector('header svg');
  expect(svg?.getAttribute('aria-hidden')).toBe('true');
  expect(svg?.querySelector('title')).toBeNull();
});

test('en vivo el punto de la señal late', () => {
  const { container } = render(
    <Cabecera senal={{ texto: 'En vivo · leído a las 04:00 (UTC-6)', enVivo: true }} avisos={[]} />,
  );
  expect(screen.getByText('En vivo · leído a las 04:00 (UTC-6)')).toBeTruthy();
  expect(container.querySelector('.senal-punto')?.classList.contains('latido')).toBe(true);
});

test('con «Actualizado» el punto no late', () => {
  const { container } = render(
    <Cabecera senal={{ texto: 'Actualizado 01/01 a las 04:00 (UTC-6)', enVivo: false }} avisos={[]} />,
  );
  expect(screen.getByText('Actualizado 01/01 a las 04:00 (UTC-6)')).toBeTruthy();
  const punto = container.querySelector('.senal-punto');
  expect(punto).not.toBeNull();
  expect(punto?.classList.contains('latido')).toBe(false);
});

test('muestra los avisos', () => {
  render(<Cabecera senal={null} avisos={['Aviso uno', 'Aviso dos']} />);
  expect(screen.getByText('Aviso uno')).toBeTruthy();
  expect(screen.getByText('Aviso dos')).toBeTruthy();
});
