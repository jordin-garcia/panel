import { AGENTES, modelosDeAgentes } from '../logica/agentes';
import { COLORES, COLOR_PISTA, COLOR_PLACA, COLOR_RAMA } from '../logica/colores';
import { disposicionDeLinea, type Placa } from '../logica/disposicion';
import { ESTACIONES, RAMAS, repartirIssues } from '../logica/estaciones';
import type { Entrada } from '../logica/indice';
import { cortarFichas } from '../logica/fichas';
import { EspecificacionesEnCurso } from './EspecificacionesEnCurso';
import { ALTO_FICHA, ANCHO_FICHA, Ficha } from './Ficha';
import { NucleoAgente } from './NucleoAgente';
import './Linea.css';

type Props = { entradas: Entrada[]; repo: string };

const COLUMNAS = 3;
const PASO_X = ANCHO_FICHA + 4;
const PASO_Y = ALTO_FICHA + 4;

export function Linea({ entradas, repo }: Props) {
  const d = disposicionDeLinea('horizontal');
  const { porEstacion, especificacionesEnCurso } = repartirIssues(entradas);
  const modelos = modelosDeAgentes(entradas);
  const nombreDe = (id: string) => [...ESTACIONES, ...RAMAS].find((g) => g.id === id)?.nombre ?? id;

  const placa = (p: Placa, esRama: boolean) => {
    const n = porEstacion[p.id].length;
    const nombre = nombreDe(p.id);
    const color = esRama ? COLOR_RAMA : COLORES[p.id];
    const { visibles, resto } = cortarFichas(porEstacion[p.id]);
    const y0 = p.y + p.alto + 8;
    return (
      <g key={p.id} role="group" aria-label={`${esRama ? 'Rama' : 'Estación'} ${nombre}: ${n} issues`}>
        <rect
          x={p.x}
          y={p.y}
          width={p.ancho}
          height={p.alto}
          rx={8}
          fill={COLOR_PLACA}
          stroke={color}
          strokeWidth={2}
        />
        <circle cx={p.x + 16} cy={p.y + 20} r={5} fill={color} />
        <text x={p.x + 28} y={p.y + 25} className="placa-nombre">
          {nombre}
        </text>
        <text x={p.x + 16} y={p.y + p.alto - 12} className="contador">
          {n}
        </text>
        {visibles.map((issue, i) => (
          <Ficha
            key={issue.numero}
            x={p.x + (i % COLUMNAS) * PASO_X}
            y={y0 + Math.floor(i / COLUMNAS) * PASO_Y}
            issue={issue}
            repo={repo}
            color={color}
          />
        ))}
        {resto > 0 && (
          <text x={p.x + 2} y={y0 + 5 * PASO_Y + 14} className="resto">
            +{resto}
          </text>
        )}
      </g>
    );
  };

  return (
    <>
    <EspecificacionesEnCurso issues={especificacionesEnCurso} repo={repo} />
    <svg className="linea" viewBox={`0 0 ${d.ancho} ${d.alto}`} role="group" aria-label="Línea de la factory">
      <defs>
        <linearGradient id="gradiente-pista" x1="0" y1="0" x2="1" y2="0">
          {ESTACIONES.map((e, i) => (
            <stop key={e.id} offset={i / (ESTACIONES.length - 1)} stopColor={COLORES[e.id]} />
          ))}
        </linearGradient>
      </defs>
      <line x1={d.pista.x1} x2={d.pista.x2} y1={d.pista.y} y2={d.pista.y} stroke={COLOR_PISTA} strokeWidth={8} />
      <line
        x1={d.pista.x1}
        x2={d.pista.x2}
        y1={d.pista.y}
        y2={d.pista.y}
        stroke="url(#gradiente-pista)"
        strokeWidth={3}
        data-testid="pista"
      />
      {d.ramas.map((r) => (
        <line
          key={`enlace-${r.id}`}
          x1={r.x + r.ancho / 2}
          x2={r.x + r.ancho / 2}
          y1={d.pista.y}
          y2={r.y}
          stroke={COLOR_RAMA}
          strokeWidth={2}
        />
      ))}
      {d.estaciones.map((p) => placa(p, false))}
      {d.ramas.map((p) => placa(p, true))}
      {d.nucleos.map((n) => {
        const agente = AGENTES.find((a) => a.rol === n.rol)!;
        return (
          <NucleoAgente
            key={n.rol}
            x={n.x}
            y={n.y}
            radio={n.radio}
            color={COLORES[agente.estacion]}
            nombre={agente.nombre}
            modelo={modelos[n.rol]!}
          />
        );
      })}
    </svg>
    </>
  );
}
