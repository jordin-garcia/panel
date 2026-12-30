import { useEffect, useState } from 'react';
import { AGENTES, modelosDeAgentes } from '../logica/agentes';
import { COLORES, COLOR_PISTA, COLOR_PLACA, COLOR_RAMA } from '../logica/colores';
import {
  BASE_RESTO,
  COLUMNAS_HORIZONTAL,
  COLUMNAS_VERTICAL,
  HUECO_FICHAS,
  PASO_X_FICHA,
  PASO_Y_FICHA,
  SALIENTE_ESQUINA,
  disposicionDeLinea,
  type Placa,
} from '../logica/disposicion';
import { ESTACIONES, RAMAS, repartirEstados, type IdEstacionORama } from '../logica/estaciones';
import { combinarConIndice, type EstadoDeIssue } from '../logica/issues';
import type { Entrada } from '../logica/indice';
import { cortarFichas } from '../logica/fichas';
import { EspecificacionesEnCurso } from './EspecificacionesEnCurso';
import { EN_CURSO, calcularMovimientos, conservarMovimientos, type EstacionesPorIssue, type Movimiento } from '../logica/movimientos';
import { ANCHO_FICHA, Ficha, type AnimacionFicha } from './Ficha';
import { NucleoAgente } from './NucleoAgente';
import './Linea.css';

type Props = { entradas: Entrada[]; repo: string; estados?: EstadoDeIssue[]; trabajando?: ReadonlySet<string>; enVivo?: boolean; lecturas?: number };

const BISEL = 14;
const PASO_X = ANCHO_FICHA + 4;
const CONSULTA_MOVIL = '(max-width: 719.98px)';

function useEsVertical(): boolean {
  const [vertical, setVertical] = useState(() =>
    typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA_MOVIL).matches : false,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const consulta = window.matchMedia(CONSULTA_MOVIL);
    const alCambiar = () => setVertical(consulta.matches);
    alCambiar();
    consulta.addEventListener('change', alCambiar);
    return () => consulta.removeEventListener('change', alCambiar);
  }, []);
  return vertical;
}

type Instantanea = { repo: string; enVivo: boolean; lecturas: number; firma: string; mapa: EstacionesPorIssue; mov: Record<number, Movimiento> };

export function Linea({ entradas, repo, estados, trabajando, enVivo = false, lecturas = 0 }: Props) {
  const hayTrabajo = (trabajando?.size ?? 0) > 0;
  const vertical = useEsVertical();
  const { porEstacion, especificacionesEnCurso } = repartirEstados(estados ?? combinarConIndice(null, entradas));
  const mapa: EstacionesPorIssue = {};
  for (const [id, issues] of Object.entries(porEstacion)) for (const i of issues) mapa[i.numero] = id as IdEstacionORama;
  for (const i of especificacionesEnCurso) mapa[i.numero] = EN_CURSO;
  const firma = JSON.stringify(mapa);
  const [instantanea, setInstantanea] = useState<Instantanea | null>(null);
  let actual = instantanea;
  if (actual === null || actual.firma !== firma || actual.repo !== repo || actual.enVivo !== enVivo || actual.lecturas !== lecturas) {
    // Solo se anima entre dos lecturas reales recibidas desde que se abrió el proyecto:
    // los datos guardados de una visita anterior no cuentan como lectura.
    const anteriores =
      actual !== null && actual.repo === repo && actual.enVivo && enVivo && actual.lecturas >= 1 && lecturas > actual.lecturas
        ? actual.mapa
        : null;
    // Si solo cambia la firma (llega el índice tras los issues), se conserva el movimiento de lo que no se mueve.
    const mismaLectura =
      actual !== null && actual.repo === repo && actual.enVivo === enVivo && actual.lecturas === lecturas;
    actual = {
      repo,
      enVivo,
      lecturas,
      firma,
      mapa,
      mov: mismaLectura ? conservarMovimientos(actual!.mov, actual!.mapa, mapa) : calcularMovimientos(anteriores, mapa),
    };
    setInstantanea(actual);
  }
  const mov = actual.mov;
  const cuentas = Object.fromEntries(
    Object.entries(porEstacion).map(([id, issues]) => [id, issues.length]),
  );
  const d = disposicionDeLinea(vertical ? 'vertical' : 'horizontal', cuentas);
  const modelos = modelosDeAgentes(entradas);
  const nombreDe = (id: string) => [...ESTACIONES, ...RAMAS].find((g) => g.id === id)?.nombre ?? id;

  const animacionDe = (numero: number, destino: Placa): AnimacionFicha | undefined => {
    const m = mov[numero];
    if (m?.tipo === 'aparecer') return { tipo: 'aparecer' };
    if (m?.tipo !== 'desplazar') return undefined;
    const origen = [...d.estaciones, ...d.ramas].find((q) => q.id === m.desde);
    return origen ? { tipo: 'desplazar', dx: origen.x - destino.x, dy: origen.y - destino.y } : { tipo: 'aparecer' };
  };

  const placa = (p: Placa, esRama: boolean) => {
    const n = porEstacion[p.id].length;
    const nombre = nombreDe(p.id);
    const color = esRama ? COLOR_RAMA : COLORES[p.id];
    const { visibles, resto } = cortarFichas(porEstacion[p.id]);
    const y0 = vertical ? p.y + 70 : p.y + p.alto + HUECO_FICHAS;
    const x0 = vertical ? p.x + 16 : p.x;
    const columnas = vertical ? COLUMNAS_VERTICAL : COLUMNAS_HORIZONTAL;
    const pasoX = vertical ? PASO_X_FICHA : PASO_X;
    const [derecha, abajo, s] = [p.x + p.ancho, p.y + p.alto, SALIENTE_ESQUINA];
    const c = BISEL;
    const puntos = `${p.x},${p.y} ${p.x + p.ancho - c},${p.y} ${p.x + p.ancho},${p.y + c} ${p.x + p.ancho},${p.y + p.alto} ${p.x},${p.y + p.alto}`;
    const filasResto = vertical ? Math.ceil(visibles.length / columnas) : 5;
    return (
      <g key={p.id} role="group" aria-label={`${esRama ? 'Rama' : 'Estación'} ${nombre}: ${n} issues`}>
        <polygon
          points={puntos}
          fill={COLOR_PLACA}
          stroke={color}
          strokeWidth={1.4}
          strokeLinejoin="round"
          strokeOpacity={n > 0 ? 1 : 0.55}
          className={n > 0 ? 'placa-activa' : 'placa-vacia'}
          style={{ filter: `drop-shadow(0 0 ${n > 0 ? 8 : 2}px ${color})` }}
        />
        <linearGradient id={`gradiente-placa-${p.id}`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={color} stopOpacity={n > 0 ? 0.45 : 0.18} />
          <stop offset={0.45} stopColor={color} stopOpacity={n > 0 ? 0.16 : 0.05} />
          <stop offset={1} stopColor={color} stopOpacity={n > 0 ? 0.36 : 0.1} />
        </linearGradient>
        <polygon points={puntos} fill={`url(#gradiente-placa-${p.id})`} pointerEvents="none" />
        <path d={`M${p.x + 2} ${p.y + 1}H${derecha - c - 2}`} stroke="#ffffff" strokeOpacity={n > 0 ? 0.8 : 0.25} strokeWidth={1.5} />
        <path d={`M${p.x + 8} ${abajo - 5}H${derecha - c}`} stroke={color} strokeWidth={3} strokeDasharray="6 3" opacity={n > 0 ? 0.95 : 0.3} />
        {n > 0 && (
          <path
            d={`M${p.x - s} ${p.y + 12}V${p.y - s}H${p.x + 12}M${derecha + s} ${abajo - 12}V${abajo + s}H${derecha - 12}`}
            fill="none"
            stroke={color}
            strokeWidth={2}
            className="esquinas-placa"
          />
        )}
        <circle cx={p.x + 16} cy={p.y + 20} r={5} fill={color} />
        <text x={p.x + 28} y={p.y + 25} className="placa-nombre">
          {nombre}
        </text>
        <text x={p.x + 16} y={vertical ? p.y + 58 : p.y + p.alto - 12} className="contador">
          {n}
        </text>
        {visibles.map((issue, i) => (
          <Ficha
            key={issue.numero}
            x={x0 + (i % columnas) * pasoX}
            y={y0 + Math.floor(i / columnas) * PASO_Y_FICHA}
            issue={issue}
            repo={repo}
            color={color}
            animacion={animacionDe(issue.numero, p)}
          />
        ))}
        {resto > 0 && (
          <text x={x0 + 2} y={y0 + filasResto * PASO_Y_FICHA + BASE_RESTO} className="resto">
            +{resto}
          </text>
        )}
      </g>
    );
  };

  return (
    <>
    <EspecificacionesEnCurso issues={especificacionesEnCurso} repo={repo} movimientos={mov} />
    <svg className={vertical ? 'linea linea-vertical' : 'linea'} viewBox={`0 0 ${d.ancho} ${d.alto}`} role="group" aria-label="Línea de la factory">
      <defs>
        <linearGradient
          id="gradiente-pista"
          gradientUnits="userSpaceOnUse"
          x1={d.pista.x1}
          y1={d.pista.y1}
          x2={d.pista.x2}
          y2={d.pista.y2}
        >
          {ESTACIONES.map((e, i) => (
            <stop key={e.id} offset={i / (ESTACIONES.length - 1)} stopColor={COLORES[e.id]} />
          ))}
        </linearGradient>
        <filter id="difuminado-pista" x={0} y={0} width={d.ancho} height={d.alto} filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation={4} />
        </filter>
      </defs>
      <line
        x1={d.pista.x1}
        x2={d.pista.x2}
        y1={d.pista.y1}
        y2={d.pista.y2}
        stroke="#38bdf8"
        strokeWidth={16}
        strokeOpacity={0.22}
        strokeLinecap="round"
        filter="url(#difuminado-pista)"
        data-testid="conducto-pista"
      />
      <line x1={d.pista.x1} x2={d.pista.x2} y1={d.pista.y1} y2={d.pista.y2} stroke={COLOR_PISTA} strokeWidth={8} />
      <line
        x1={d.pista.x1}
        x2={d.pista.x2}
        y1={d.pista.y1}
        y2={d.pista.y2}
        stroke="url(#gradiente-pista)"
        strokeWidth={9}
        strokeOpacity={0.35}
        filter="url(#difuminado-pista)"
        data-testid="brillo-pista"
      />
      <line
        x1={d.pista.x1}
        x2={d.pista.x2}
        y1={d.pista.y1}
        y2={d.pista.y2}
        stroke="url(#gradiente-pista)"
        strokeWidth={3}
        data-testid="pista"
      />
      {hayTrabajo && (
        <line
          x1={d.pista.x1}
          x2={d.pista.x2}
          y1={d.pista.y1}
          y2={d.pista.y2}
          stroke="#ffffff"
          strokeWidth={3}
          pathLength={100}
          className="luz-pista"
          data-testid="luz-pista"
        />
      )}
      {d.ramas.map((r) =>
        vertical ? (
          <line
            key={`enlace-${r.id}`}
            x1={d.pista.x1}
            x2={r.x}
            y1={r.y + 35}
            y2={r.y + 35}
            stroke={COLOR_RAMA}
            strokeWidth={2}
            strokeDasharray="6 4"
            className="enlace-rama"
          />
        ) : (
          <line
            key={`enlace-${r.id}`}
            x1={r.x + r.ancho / 2}
            x2={r.x + r.ancho / 2}
            y1={d.pista.y1}
            y2={r.y}
            stroke={COLOR_RAMA}
            strokeWidth={2}
            strokeDasharray="6 4"
            className="enlace-rama"
          />
        ),
      )}
      {vertical && (
        <line
          x1={d.pista.x1}
          x2={d.pista.x1}
          y1={d.pista.y2}
          y2={d.ramas[d.ramas.length - 1]!.y + 35}
          stroke={COLOR_RAMA}
          strokeWidth={2}
          strokeDasharray="6 4"
          className="enlace-rama"
        />
      )}
      {d.estaciones.map((p) => placa(p, false))}
      {d.ramas.map((p) => placa(p, true))}
      {d.nucleos.map((n) => {
        const agente = AGENTES.find((a) => a.rol === n.rol)!;
        return (
          <NucleoAgente
            key={n.rol}
            rol={n.rol}
            x={n.x}
            y={n.y}
            radio={n.radio}
            color={COLORES[agente.estacion]}
            nombre={agente.nombre}
            modelo={modelos[n.rol]!}
            trabajando={trabajando?.has(n.rol) ?? false}
          />
        );
      })}
    </svg>
    </>
  );
}
