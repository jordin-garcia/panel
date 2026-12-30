import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { HexagonoVidrio } from './HexagonoVidrio';

afterEach(cleanup);

test('el halo late solo si está activo y los id de SVG no se repiten', () => {
  const { container } = render(
    <svg>
      <HexagonoVidrio x={0} y={0} radio={24} color="#4ade80" trazos={['M-8,0 L-3,6 L8,-6']} activo />
      <HexagonoVidrio x={60} y={0} radio={24} color="#4ade80" trazos={['M-8,0 L-3,6 L8,-6']} activo={false} />
    </svg>,
  );
  const halos = [...container.querySelectorAll('.hexagono-halo')];
  expect(halos.map((h) => h.classList.contains('hexagono-halo-activo'))).toEqual([true, false]);
  const ids = [...container.querySelectorAll('[id]')].map((e) => e.id);
  expect(ids).toHaveLength(4);
  expect(new Set(ids).size).toBe(4);
  for (const e of container.querySelectorAll('[filter]')) {
    expect(ids).toContain(e.getAttribute('filter')!.slice(5, -1));
  }
});
