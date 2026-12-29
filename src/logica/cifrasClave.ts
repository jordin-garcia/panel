import { AGENTES } from './agentes';
import { calcularCostos, formatearImporte } from './costos';
import { repartirEstados } from './estaciones';
import type { Entrada } from './indice';
import type { EstadoDeIssue } from './issues';

export type CifraClave = { etiqueta: string; valor: string; detalle: string };

export function calcularCifrasClave(
  estados: EstadoDeIssue[],
  entradas: Entrada[],
  trabajando: ReadonlySet<string>,
): CifraClave[] {
  const { porEstacion, especificacionesEnCurso } = repartirEstados(estados);
  const hechas = porEstacion.hecha.length;
  const total = Object.values(porEstacion).reduce((s, l) => s + l.length, 0);
  const enLinea = total - hechas;
  const detenidas = porEstacion.bloqueada.length + porEstacion.pausa.length;
  const nEsp = especificacionesEnCurso.length;

  let detalleLinea = detenidas === 0 ? 'Nada detenido' : `${detenidas} ${detenidas === 1 ? 'detenida' : 'detenidas'}`;
  if (nEsp > 0) detalleLinea += ` · ${nEsp} ${nEsp === 1 ? 'especificación' : 'especificaciones'} en curso`;

  const activos = AGENTES.filter((a) => trabajando.has(a.rol));
  const costos = calcularCostos(entradas);

  return [
    { etiqueta: 'En la línea', valor: String(enLinea), detalle: detalleLinea },
    {
      etiqueta: 'Tareas hechas',
      valor: String(hechas),
      detalle: total === 0 ? 'Sin tareas todavía' : `${Math.round((hechas / total) * 100)} % de la planta`,
    },
    {
      etiqueta: 'Agentes trabajando',
      valor: `${activos.length} de ${AGENTES.length}`,
      detalle: activos.length === 0 ? 'Todos en espera' : activos.map((a) => a.nombre).join(', '),
    },
    {
      etiqueta: 'Costo estimado',
      valor: `${formatearImporte(costos.total)} USD`,
      detalle: costos.ejecuciones === 0 ? 'Sin ejecuciones registradas' : `en ${costos.ejecuciones} ejecuciones`,
    },
  ];
}
