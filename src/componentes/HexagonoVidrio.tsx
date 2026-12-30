import './HexagonoVidrio.css';
import { useId } from 'react';
import { hexagono } from './IconoAgente';

type Props = { x: number; y: number; radio: number; color: string; trazos: string[]; activo: boolean };

/** Hexágono de vidrio decorativo, sin texto ni nombre accesible; va dentro de un <svg>. */
export function HexagonoVidrio({ x, y, radio, color, trazos, activo }: Props) {
  const id = `hexagono-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const icono = trazos.map((d) => <path key={d} d={d} />);
  return (
    <g>
      <defs>
        <filter id={`${id}-halo`} filterUnits="userSpaceOnUse" x={x - 2 * radio} y={y - 2 * radio} width={4 * radio} height={4 * radio}>
          <feGaussianBlur stdDeviation={radio / 4} />
        </filter>
        <filter id={`${id}-brillo`} filterUnits="userSpaceOnUse" x={-24} y={-24} width={48} height={48}>
          <feGaussianBlur stdDeviation={2.5} />
        </filter>
      </defs>
      <polygon
        points={hexagono(x, y, radio)}
        fill="none"
        stroke={color}
        strokeWidth={radio * 0.22}
        filter={`url(#${id}-halo)`}
        className={activo ? 'hexagono-halo hexagono-halo-activo' : 'hexagono-halo'}
      />
      <polygon points={hexagono(x, y, radio)} fill="#041029" stroke="#2399f5" strokeWidth={radio * 0.05} />
      <polygon
        points={hexagono(x, y, radio * 0.83)}
        fill={color}
        fillOpacity={activo ? 0.28 : 0.1}
        stroke={color}
        strokeOpacity={0.75}
      />
      <g transform={`translate(${x} ${y}) scale(${radio / 24})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke={color} strokeWidth={3.6} opacity={0.8} filter={`url(#${id}-brillo)`}>
          {icono}
        </g>
        <g stroke="#eefaff" strokeWidth={1.7}>
          {icono}
        </g>
      </g>
    </g>
  );
}
