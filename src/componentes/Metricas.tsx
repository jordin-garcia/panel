import type { ResultadoIndice } from '../logica/lectura';
import { BloqueCosto } from './BloqueCosto';
import { BloqueHerramientas } from './BloqueHerramientas';
import './Metricas.css';

type Props = { nombre: string; resultado: ResultadoIndice | null };

export function Metricas({ nombre, resultado }: Props) {
  const entradas =
    resultado?.tipo === 'ok' ? resultado.entradas : resultado?.tipo === 'sin-ejecuciones' ? [] : null;
  return (
    <>
      <h2>Métricas de {nombre}</h2>
      <section aria-label={`Métricas de ${nombre}`} className="metricas">
        {entradas && <BloqueCosto entradas={entradas} />}
        <div className="metricas-derecha">{entradas && <BloqueHerramientas entradas={entradas} />}</div>
      </section>
    </>
  );
}
