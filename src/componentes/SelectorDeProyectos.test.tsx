import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { SelectorDeProyectos } from './SelectorDeProyectos';

afterEach(cleanup);

test('un botón por proyecto, con aria-pressed en el elegido', () => {
  render(<SelectorDeProyectos nombres={['Alfa', 'Beta']} elegido="Beta" alElegir={() => {}} />);
  const botones = screen.getAllByRole('button');
  expect(botones.map((b) => b.textContent)).toEqual(['Alfa', 'Beta']);
  expect(botones.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
});

test('pulsar un botón avisa con su nombre', () => {
  const alElegir = vi.fn();
  render(<SelectorDeProyectos nombres={['Alfa', 'Beta']} elegido="Alfa" alElegir={alElegir} />);
  fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
  expect(alElegir).toHaveBeenCalledWith('Beta');
});
