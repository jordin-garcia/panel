import type { ResultadoIndice, ResultadoMetricas } from '../logica/lectura';
import { BloqueCosto } from './BloqueCosto';
import { BloqueDelegacion } from './BloqueDelegacion';
import { BloqueHerramientas } from './BloqueHerramientas';
import './Metricas.css';

type Props = { nombre: string; resultado: ResultadoIndice | null; metricas?: ResultadoMetricas | null };

export function Metricas({ nombre, resultado, metricas = null }: Props) {
  const entradas =
    resultado?.tipo === 'ok' ? resultado.entradas : resultado?.tipo === 'sin-ejecuciones' ? [] : null;
  return (
    <>
      <div className="titulo-seccion">
        <span className="numero-seccion" aria-hidden="true">02</span>
        <h2>Métricas de {nombre}</h2>
      </div>
      <section aria-label={`Métricas de ${nombre}`} className="metricas">
        {entradas && <BloqueCosto entradas={entradas} />}
        <div className="metricas-derecha">
          {entradas && <BloqueHerramientas entradas={entradas} />}
          <BloqueDelegacion resultado={metricas} />
        </div>
      </section>
    </>
  );
}
