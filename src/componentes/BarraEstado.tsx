import { hexagono } from './IconoAgente';
import './BarraEstado.css';

const GLIFOS: string[][] = [
  ['M-7,-5 H7 M-7,0 H7 M-7,5 H7'],
  ['M0,-7 V0 L5,3', 'M-7,0 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0'],
  ['M-7,0 H7 M0,-7 C-4,-3 -4,3 0,7 M0,-7 C4,-3 4,3 0,7', 'M-7,0 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0'],
  ['M-7,-5 H-2 L0,-3 H7 V6 H-7 Z'],
  ['M-4,-3 a3,3 0 1,0 6,0 a3,3 0 1,0 -6,0 M-8,7 C-8,2 4,2 4,7'],
];

export function BarraEstado({ proyecto }: { proyecto: string }) {
  const tarjetas = [
    ['Fuente de datos', 'GitHub'],
    ['Refresco', 'Cada 3 minutos'],
    ['Zona horaria', 'Hora de Guatemala'],
    ['Proyecto', proyecto],
    ['Agentes', '5 roles'],
  ];
  return (
    <ul className="barra-estado" aria-label="Estado del panel">
      {tarjetas.map(([rotulo, valor], i) => (
        <li key={rotulo} className="placa-vidrio barra-tarjeta">
          <svg width="32" height="32" viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
            <polygon points={hexagono(0, 0, 18)} fill="#0b1226" stroke="#ff8a3d" strokeWidth={2} />
            <g fill="none" stroke="#ff8a3d" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              {GLIFOS[i]!.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          </svg>
          <span className="barra-textos">
            <span className="barra-rotulo">{rotulo}</span>
            <span className="barra-valor">{valor}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
