import { calcularCostos, formatearImporte } from '../logica/costos';
import type { Entrada } from '../logica/indice';
import { BarraApilada } from './BarraApilada';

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
          <ul className="leyenda-costo">
            {costos.grupos.map((g) => (
              <li key={g.nombre}>
                <span className="muestra" aria-hidden="true" style={{ background: g.color }} />
                {g.nombre} <span className="cifras">{formatearImporte(g.total)} USD</span>
              </li>
            ))}
          </ul>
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
