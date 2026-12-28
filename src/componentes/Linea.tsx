import { useEffect, useState, type CSSProperties } from 'react';
import { AGENTES, modelosDeAgentes } from '../logica/agentes';
import { COLORES, COLOR_PISTA, COLOR_RAMA } from '../logica/colores';
import {
  COLUMNAS_VERTICAL,
  PASO_X_FICHA,
  PASO_Y_FICHA,
  disposicionDeLinea,
  type Placa,
} from '../logica/disposicion';
import { ESTACIONES, RAMAS, repartirEstados, type IdEstacionORama } from '../logica/estaciones';
import { combinarConIndice, type EstadoDeIssue } from '../logica/issues';
import type { Entrada } from '../logica/indice';
import { cortarFichas } from '../logica/fichas';
import { EspecificacionesEnCurso } from './EspecificacionesEnCurso';
import { EN_CURSO, calcularMovimientos, conservarMovimientos, type EstacionesPorIssue, type Movimiento } from '../logica/movimientos';
import { ALTO_FICHA, ANCHO_FICHA, Ficha, type AnimacionFicha } from './Ficha';
import { NucleoAgente } from './NucleoAgente';
import './Linea.css';

type Props = { entradas: Entrada[]; repo: string; estados?: EstadoDeIssue[]; trabajando?: ReadonlySet<string>; enVivo?: boolean; lecturas?: number };

const COLUMNAS = 3;
const PASO_X = ANCHO_FICHA + 4;
const PASO_Y = ALTO_FICHA + 4;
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
    const y0 = vertical ? p.y + 70 : p.y + p.alto + 8;
    const x0 = vertical ? p.x + 16 : p.x;
    const columnas = vertical ? COLUMNAS_VERTICAL : COLUMNAS;
    const pasoX = vertical ? PASO_X_FICHA : PASO_X;
    const pasoY = vertical ? PASO_Y_FICHA : PASO_Y;
    const filasResto = vertical ? Math.ceil(visibles.length / columnas) : 5;
    return (
      <g key={p.id} role="group" aria-label={`${esRama ? 'Rama' : 'Estación'} ${nombre}: ${n} issues`}>
        <rect
          x={p.x}
          y={p.y}
          width={p.ancho}
          height={p.alto}
          rx={10}
          fill={`url(#linea-placa-${p.id})`}
          stroke={color}
          strokeWidth={n > 0 ? 1.75 : 1.25}
          strokeOpacity={n > 0 ? 1 : 0.5}
          className={n > 0 ? 'placa placa-activa' : 'placa'}
          style={{ '--color': color } as CSSProperties}
        />
        <circle cx={p.x + 16} cy={p.y + 20} r={4.5} fill={color} className="placa-led" />
        <line x1={p.x + 14} x2={p.x + 46} y1={p.y + 0.5} y2={p.y + 0.5} stroke={color} strokeWidth={2.5} strokeLinecap="round" className="placa-acento" />
        <text x={p.x + 28} y={p.y + 25} className="placa-nombre">
          {nombre}
        </text>
        <text x={p.x + 16} y={vertical ? p.y + 58 : p.y + p.alto - 12} className={n > 0 ? 'contador' : 'contador contador-cero'}>
          {n}
        </text>
        {visibles.map((issue, i) => (
          <Ficha
            key={issue.numero}
            x={x0 + (i % columnas) * pasoX}
            y={y0 + Math.floor(i / columnas) * pasoY}
            issue={issue}
            repo={repo}
            color={color}
            animacion={animacionDe(issue.numero, p)}
          />
        ))}
        {resto > 0 && (
          <text x={x0 + 2} y={y0 + filasResto * pasoY + 14} className="resto">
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
        <filter id="linea-brillo" x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        {[...ESTACIONES, ...RAMAS].map((g) => {
          const c = RAMAS.some((r) => r.id === g.id) ? COLOR_RAMA : COLORES[g.id];
          return (
            <linearGradient key={g.id} id={`linea-placa-${g.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c} stopOpacity={0.2} />
              <stop offset="0.6" stopColor="#0d142a" stopOpacity={0.95} />
              <stop offset="1" stopColor="#090e1e" stopOpacity={0.95} />
            </linearGradient>
          );
        })}
        <radialGradient id="linea-reflejo" cx="0.35" cy="0.3" r="0.65">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.85} />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity={0.12} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <line x1={d.pista.x1} x2={d.pista.x2} y1={d.pista.y1} y2={d.pista.y2} stroke={COLOR_PISTA} strokeWidth={10} strokeLinecap="round" />
      <line
        x1={d.pista.x1}
        x2={d.pista.x2}
        y1={d.pista.y1}
        y2={d.pista.y2}
        stroke="url(#gradiente-pista)"
        strokeWidth={6}
        opacity={0.55}
        filter="url(#linea-brillo)"
        className="pista-brillo"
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
          strokeWidth={4}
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
            strokeWidth={1.5}
            strokeDasharray="4 4"
            strokeOpacity={0.7}
          />
        ) : (
          <line
            key={`enlace-${r.id}`}
            x1={r.x + r.ancho / 2}
            x2={r.x + r.ancho / 2}
            y1={d.pista.y1}
            y2={r.y}
            stroke={COLOR_RAMA}
            strokeWidth={1.5}
            strokeDasharray="4 4"
            strokeOpacity={0.7}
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
          strokeWidth={1.5}
          strokeDasharray="4 4"
          strokeOpacity={0.7}
        />
      )}
      {d.estaciones.map((p) => placa(p, false))}
      {d.ramas.map((p) => placa(p, true))}
      {d.nucleos.map((n) => {
        const agente = AGENTES.find((a) => a.rol === n.rol)!;
        const destino = d.estaciones.find((p) => p.id === agente.estacion)!;
        return vertical ? (
          <line key={`enlace-${n.rol}`} x1={n.x + n.radio + 10} x2={destino.x} y1={n.y} y2={n.y} stroke={COLORES[agente.estacion]} strokeOpacity={0.45} strokeWidth={1.25} strokeDasharray="2 4" />
        ) : (
          <line key={`enlace-${n.rol}`} x1={n.x} x2={n.x} y1={n.y + n.radio + 54} y2={destino.y - 6} stroke={COLORES[agente.estacion]} strokeOpacity={0.45} strokeWidth={1.25} strokeDasharray="2 4" />
        );
      })}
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
            trabajando={trabajando?.has(n.rol) ?? false}
          />
        );
      })}
    </svg>
    </>
  );
}
