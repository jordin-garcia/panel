import './Orquestador.css';
import type { CSSProperties } from 'react';
import { AGENTES, type ModeloDeAgente } from '../logica/agentes';
import { COLORES } from '../logica/colores';
import { EscenaOrquestador, GEOMETRIA } from './EscenaOrquestador';
import { HexagonoVidrio } from './HexagonoVidrio';
import { GLIFOS } from './IconoAgente';
import { acortarModelo, textoDeModelo } from './NucleoAgente';

type Props = {
  modelos: Record<string, ModeloDeAgente>;
  trabajando: ReadonlySet<string>;
  enVivo: boolean;
};

const POSICIONES = new Map<string, { x: number; y: number }>(GEOMETRIA.agentes.map((a) => [a.rol, a]));
const RAYOS = new Map<string, (typeof GEOMETRIA.rayos)[number]>(GEOMETRIA.rayos.map((r) => [r.rol, r]));
/** Ancho medio aproximado de una letra del modelo con el tamaño de móvil. */
const ANCHO_LETRA = 10.5;

/** Lo que en móvil no cabe centrado va al borde del svg (ver Orquestador.css). */
function anclar(x: number, texto: string) {
  const mitad = (texto.length * ANCHO_LETRA) / 2;
  const borde = x - mitad < 4 ? (['start', 4] as const) : x + mitad > 696 ? (['end', 696] as const) : null;
  if (!borde) return {};
  return { className: 'orq-modelo orq-al-borde', style: { '--ancla': borde[0], '--dx': `${borde[1] - x}px` } as CSSProperties };
}

export function Orquestador({ modelos, trabajando, enVivo }: Props) {
  return (
    <div className="orquestador">
      <svg viewBox="0 -78 700 832" width="100%" aria-hidden="true" focusable="false">
        <path d="M60 -48H172M528 -48H640" className="orq-regla" />
        <text x="350" y="-41" textAnchor="middle" className="orq-titulo">ORQUESTADOR DE AGENTES</text>
        <text x="350" y="-18" textAnchor="middle" className="orq-subtitulo">
          Planifica · Implementa · Revisa · Aprueba · Verifica
        </text>

        <EscenaOrquestador />

        {AGENTES.map((a) => {
          const { principal, naranja, azul } = RAYOS.get(a.rol)!;
          const activo = trabajando.has(a.rol);
          return (
            <g key={a.rol} data-rol={a.rol} className={activo ? 'orq-rayo orq-activo' : 'orq-rayo'} fill="none">
              <path d={principal} stroke="#ff7a2a" strokeWidth={5} opacity={0.75} filter="url(#orq-b3)" />
              <path d={principal} stroke="#ffc08f" strokeWidth={1.6} />
              <path d={naranja} stroke="#ff8a3d" strokeWidth={0.9} opacity={0.75} />
              <path d={azul} stroke="#49bdff" strokeWidth={1} opacity={0.8} />
              {activo && <path d={principal} pathLength={100} className="orq-luz" />}
            </g>
          );
        })}

        {AGENTES.map((a) => {
          const p = POSICIONES.get(a.rol)!;
          const activo = trabajando.has(a.rol);
          const modelo = acortarModelo(textoDeModelo(modelos[a.rol] ?? { tipo: 'sin-ejecuciones' }));
          const texto = activo ? `${modelo} · trabajando` : modelo;
          const aLaDerecha = a.rol === 'revisor';
          const nombre = aLaDerecha
            ? { x: p.x + 44, textAnchor: 'start' as const }
            : { x: p.x, textAnchor: 'middle' as const };
          const ty = aLaDerecha ? p.y - 6 : p.y + 62;
          return (
            <g key={a.rol} data-rol={a.rol} className="orq-nodo">
              <HexagonoVidrio x={p.x} y={p.y} radio={42} color={COLORES[a.estacion]} trazos={GLIFOS[a.rol] ?? []} activo={activo} />
              <text {...nombre} y={ty} className="orq-nombre">{a.nombre}</text>
              <text {...nombre} y={ty + 24} className="orq-modelo" {...(!aLaDerecha && anclar(p.x, texto))}>{texto}</text>
            </g>
          );
        })}

        <path d="M175 742L200 700H500L525 742Z" className="orq-placa" />
        <path d="M215 700H485" className="orq-placa-filo" />
        <text x="350" y="727" textAnchor="middle" className="orq-estado">{enVivo ? <>Planta <tspan fill="#4ade80">en vivo</tspan></> : 'Planta sin datos en vivo'}</text>
      </svg>
    </div>
  );
}
