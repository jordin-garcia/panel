import type { CSSProperties } from 'react';
import { AGENTES } from '../logica/agentes';
import { COLORES } from '../logica/colores';
import { calcularCostos, formatearImporte } from '../logica/costos';
import type { Entrada } from '../logica/indice';
import type { EstadoDeIssue } from '../logica/issues';
import { formatearPorcentaje } from '../logica/metricas';
import { resumenDePlanta } from '../logica/resumen';
import './Resumen.css';

type Props = { nombre: string; estados: EstadoDeIssue[]; entradas: Entrada[]; trabajando: ReadonlySet<string> };

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function Resumen({ nombre, estados, entradas, trabajando }: Props) {
  const r = resumenDePlanta(estados, trabajando);
  const costos = calcularCostos(entradas);
  const activos = AGENTES.filter((a) => trabajando.has(a.rol));
  const detalleLinea = [
    r.detenidas === 0 ? 'Nada detenido' : plural(r.detenidas, 'detenida', 'detenidas'),
    ...(r.especificaciones > 0
      ? [plural(r.especificaciones, 'especificación en curso', 'especificaciones en curso')]
      : []),
  ].join(' · ');
  const recientes = [...costos.visibles].reverse();
  const maximo = Math.max(0, ...recientes.map((i) => i.total));

  return (
    <section aria-label={`Resumen de ${nombre}`} className="resumen">
      <dl className="kpis">
        <div className="kpi" style={{ '--acento': COLORES.implementar } as CSSProperties}>
          <dt className="kpi-etiqueta">En la línea</dt>
          <dd className="kpi-valor cifras">{r.enLinea}</dd>
          <dd className={r.detenidas > 0 ? 'kpi-detalle kpi-alerta' : 'kpi-detalle'}>{detalleLinea}</dd>
        </div>
        <div className="kpi" style={{ '--acento': COLORES.hecha } as CSSProperties}>
          <dt className="kpi-etiqueta">Tareas hechas</dt>
          <dd className="kpi-valor cifras">{r.hechas}</dd>
          <dd className="kpi-detalle">
            {r.avance === null ? 'Sin tareas todavía' : `${formatearPorcentaje(r.avance)} de la planta`}
          </dd>
          <dd className="kpi-medidor" aria-hidden="true">
            <span style={{ width: `${r.avance ?? 0}%` }} />
          </dd>
        </div>
        <div className="kpi" style={{ '--acento': COLORES.plan } as CSSProperties}>
          <dt className="kpi-etiqueta">Agentes trabajando</dt>
          <dd className="kpi-valor cifras">{`${r.agentesActivos} de ${r.totalAgentes}`}</dd>
          <dd className="kpi-detalle">
            {activos.length === 0 ? 'Todos en espera' : activos.map((a) => a.nombre).join(', ')}
          </dd>
          <dd className="kpi-agentes" aria-hidden="true">
            {AGENTES.map((a) => (
              <span
                key={a.rol}
                className={trabajando.has(a.rol) ? 'kpi-led encendido' : 'kpi-led'}
                style={{ '--led': COLORES[a.estacion] } as CSSProperties}
              />
            ))}
          </dd>
        </div>
        <div className="kpi" style={{ '--acento': COLORES.revisar } as CSSProperties}>
          <dt className="kpi-etiqueta">Costo estimado</dt>
          <dd className="kpi-valor cifras">{`${formatearImporte(costos.total)} USD`}</dd>
          <dd className="kpi-detalle">
            {costos.ejecuciones === 0
              ? 'Sin ejecuciones registradas'
              : `en ${plural(costos.ejecuciones, 'ejecución', 'ejecuciones')}`}
          </dd>
          {recientes.length > 0 && (
            <dd className="kpi-chispa" aria-hidden="true">
              {recientes.map((i) => (
                <span key={i.nombre} style={{ height: `${maximo > 0 ? Math.max(8, (i.total / maximo) * 100) : 0}%` }} />
              ))}
            </dd>
          )}
        </div>
      </dl>
    </section>
  );
}
