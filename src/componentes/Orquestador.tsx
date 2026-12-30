import './Orquestador.css';
import { AGENTES, type ModeloDeAgente } from '../logica/agentes';
import { COLORES } from '../logica/colores';
import { EscenaOrquestador, GEOMETRIA } from './EscenaOrquestador';
import { GlifoAgente, hexagono } from './IconoAgente';
import { acortarModelo, textoDeModelo } from './NucleoAgente';

type Props = {
  modelos: Record<string, ModeloDeAgente>;
  trabajando: ReadonlySet<string>;
  enVivo: boolean;
};

const NUCLEO = { x: 350, y: 300 };
const POSICIONES = new Map<string, { x: number; y: number }>(GEOMETRIA.agentes.map((a) => [a.rol, a]));
const NARANJA = '#ff8a3d';

export function Orquestador({ modelos, trabajando, enVivo }: Props) {
  return (
    <div className="orquestador">
      <svg viewBox="0 -78 700 832" width="100%" aria-hidden="true" focusable="false">
        <defs>
          <filter id="orq-brillo" filterUnits="userSpaceOnUse" x="0" y="-78" width="700" height="832">
            <feGaussianBlur stdDeviation="3" result="difuso" />
            <feMerge>
              <feMergeNode in="difuso" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path d="M60 -48H172M528 -48H640" className="orq-regla" />
        <text x="350" y="-41" textAnchor="middle" className="orq-titulo">ORQUESTADOR DE AGENTES</text>
        <text x="350" y="-18" textAnchor="middle" className="orq-subtitulo">
          Planifica · Implementa · Revisa · Aprueba · Verifica
        </text>

        {AGENTES.map((a, i) => {
          const p = POSICIONES.get(a.rol)!;
          const activo = trabajando.has(a.rol);
          return (
            <g key={a.rol}>
              <line
                x1={NUCLEO.x} y1={NUCLEO.y} x2={p.x} y2={p.y}
                data-rol={a.rol}
                className={activo ? 'orq-linea orq-activo' : 'orq-linea'}
                filter={activo ? 'url(#orq-brillo)' : undefined}
              />
              {activo && (
                <line
                  x1={NUCLEO.x} y1={NUCLEO.y} x2={p.x} y2={p.y}
                  data-luz={a.rol} pathLength={100} className="orq-luz"
                />
              )}
              {i % 2 === 1 && (
                <line
                  x1={NUCLEO.x + (p.x - NUCLEO.x) * 0.45} y1={NUCLEO.y + (p.y - NUCLEO.y) * 0.45}
                  x2={NUCLEO.x + (p.x - NUCLEO.x) * 0.7} y2={NUCLEO.y + (p.y - NUCLEO.y) * 0.7}
                  stroke={NARANJA} strokeWidth={3} className="orq-tramo"
                />
              )}
              <circle
                cx={NUCLEO.x + (p.x - NUCLEO.x) * 0.55} cy={NUCLEO.y + (p.y - NUCLEO.y) * 0.55}
                r={3} className="orq-punto"
              />
            </g>
          );
        })}

        <EscenaOrquestador />

        {AGENTES.map((a) => {
          const p = POSICIONES.get(a.rol)!;
          const color = COLORES[a.estacion];
          const activo = trabajando.has(a.rol);
          const modelo = modelos[a.rol] ?? { tipo: 'sin-ejecuciones' as const };
          const aLaDerecha = a.rol === 'revisor';
          const tx = aLaDerecha ? p.x + 42 : p.x;
          const ty = aLaDerecha ? p.y - 2 : p.y + 50;
          const ancla = aLaDerecha ? 'start' : 'middle';
          return (
            <g key={a.rol} data-rol={a.rol} className={activo ? 'orq-nodo orq-activo' : 'orq-nodo'}>
              <polygon
                points={hexagono(p.x, p.y, 32)} fill="#0b1226" stroke={color} strokeWidth={3}
                className="orq-hex" filter="url(#orq-brillo)"
              />
              <g transform={`translate(${p.x} ${p.y})`}>
                <GlifoAgente rol={a.rol} color={color} />
              </g>
              <text x={tx} y={ty} textAnchor={ancla} className="orq-nombre">{a.nombre}</text>
              <text x={tx} y={ty + 15} textAnchor={ancla} className="orq-modelo">{acortarModelo(textoDeModelo(modelo))}</text>
            </g>
          );
        })}

        <path d="M175 742L200 700H500L525 742Z" className="orq-placa" />
        <path d="M215 700H485" className="orq-placa-filo" />
        <text x="350" y="727" textAnchor="middle" className="orq-estado">{enVivo ? 'Planta en vivo' : 'Planta sin datos en vivo'}</text>
      </svg>
    </div>
  );
}
