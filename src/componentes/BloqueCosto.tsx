import { calcularCostos, formatearImporte, type CostoGrupo, type CostoIssue } from '../logica/costos';
import type { Entrada } from '../logica/indice';
import { BarraApilada } from './BarraApilada';

const AN = 300;
const AL = 100;
const MARGEN = 8;

function GraficoLinea({ issues }: { issues: CostoIssue[] }) {
  const datos = [...issues].reverse();
  const max = Math.max(0, ...datos.map((i) => i.total));
  const x = (k: number) =>
    datos.length === 1 ? AN / 2 : MARGEN + (k * (AN - 2 * MARGEN)) / (datos.length - 1);
  const y = (v: number) => (max === 0 ? AL - MARGEN : AL - MARGEN - (v / max) * (AL - 2 * MARGEN));
  const puntos = datos.map((i, k) => `${x(k).toFixed(2)},${y(i.total).toFixed(2)}`);
  const linea = `M${puntos.join(' L')}`;
  const area = `${linea} L${x(datos.length - 1).toFixed(2)},${AL - MARGEN} L${x(0).toFixed(2)},${AL - MARGEN} Z`;
  return (
    <svg
      className="grafico-linea"
      viewBox={`0 0 ${AN} ${AL}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="degradado-costo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b9cff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#3b9cff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((k) => {
        const yy = MARGEN + (k * (AL - 2 * MARGEN)) / 3;
        return <line key={k} className="guia-costo" x1="0" x2={AN} y1={yy} y2={yy} />;
      })}
      <path d={area} fill="url(#degradado-costo)" stroke="none" />
      <path className="linea-costo" d={linea} fill="none" />
      {datos.map((i, k) => (
        <circle key={i.nombre} className="punto-costo" data-issue={i.nombre} cx={x(k)} cy={y(i.total)} r="3" />
      ))}
    </svg>
  );
}

function DonaCosto({ grupos, total }: { grupos: CostoGrupo[]; total: number }) {
  const suma = grupos.reduce((a, g) => a + g.total, 0);
  const partes = grupos.map((g) => (suma > 0 ? (g.total / suma) * 100 : 0));
  return (
    <svg className="dona-costo" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      {grupos.map((g, k) => {
        const parte = partes[k]!;
        const desfase = -partes.slice(0, k).reduce((a, b) => a + b, 0);
        return (
          <circle
            key={g.nombre}
            className="dona-segmento"
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke={g.color}
            strokeWidth="14"
            pathLength="100"
            strokeDasharray={`${parte} ${100 - parte}`}
            strokeDashoffset={desfase}
            transform="rotate(-90 60 60)"
          />
        );
      })}
      <text className="dona-total" x="60" y="60" textAnchor="middle" dominantBaseline="middle">
        {formatearImporte(total)} USD
      </text>
    </svg>
  );
}

export function BloqueCosto({ entradas }: { entradas: Entrada[] }) {
  const costos = calcularCostos(entradas);
  const maximo = Math.max(0, ...costos.visibles.map((i) => i.total));
  return (
    <div className="bloque-costo bloque-metrica placa-vidrio">
      <h3>Costo</h3>
      {costos.ejecuciones === 0 ? (
        <p>Todavía no hay costos registrados.</p>
      ) : (
        <>
          <p className="cifras costo-total">
            {formatearImporte(costos.total)} USD en {costos.ejecuciones} ejecuciones
          </p>
          <GraficoLinea issues={costos.visibles} />
          <div className="reparto-costo">
            <DonaCosto grupos={costos.grupos} total={costos.total} />
            <ul className="leyenda-costo">
              {costos.grupos.map((g) => (
                <li key={g.nombre}>
                  <span className="muestra" aria-hidden="true" style={{ background: g.color }} />
                  {g.nombre} <span className="cifras">{formatearImporte(g.total)} USD</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="tenue">Es una estimación: con la suscripción no se paga por uso.</p>
          <ul className="barras-costo">
            {costos.visibles.map((i) => (
              <li key={i.nombre} className="barra-issue">
                <div className="barra-cabecera">
                  <span>{i.nombre}</span>
                  <span className="cifras">{formatearImporte(i.total)} USD</span>
                </div>
                <BarraApilada grupos={i.grupos} total={i.total} maximo={maximo} />
                <p className="tenue cifras barra-reparto">
                  {i.grupos.map((g) => `${g.nombre} ${formatearImporte(g.total)}`).join(' · ')}
                </p>
              </li>
            ))}
          </ul>
          {costos.totalIssues > costos.visibles.length && (
            <p className="tenue">
              Se muestran los {costos.visibles.length} más recientes de {costos.totalIssues}.
            </p>
          )}
        </>
      )}
    </div>
  );
}
