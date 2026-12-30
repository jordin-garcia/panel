import { calcularAvance } from '../logica/avance';
import { COLORES } from '../logica/colores';
import type { EstadoDeIssue } from '../logica/issues';
import { Dona } from './Dona';

const NARANJA = '#ff8a3d';
const AZUL = '#38bdf8';

export function TarjetaAvance({ estados }: { estados: EstadoDeIssue[] }) {
  const a = calcularAvance(estados);
  const grupos = [
    { clave: 'hechas', texto: 'Hechas', n: a.hechas, color: COLORES.hecha },
    { clave: 'linea', texto: 'En proceso', n: a.enLinea, color: AZUL },
    { clave: 'detenidas', texto: 'Detenidas', n: a.detenidas, color: NARANJA },
  ];
  return (
    <section className="placa-vidrio tarjeta tarjeta-avance">
      <h2 className="tarjeta-titulo">Avance</h2>
      <div className="avance-centro">
      <Dona className="avance-dona" segmentos={grupos.map((g) => ({ clave: g.clave, valor: g.n, color: g.color }))} />
      <p className="avance-porcentaje cifras">{a.porcentajeHechas} %</p>
      </div>
      <ul className="avance-leyenda">
        {grupos.map((g) => (
          <li key={g.clave}>
            <span className="avance-punto" style={{ background: g.color }} aria-hidden="true" />
            <span>{g.texto}</span>
            <strong className="cifras">{g.n}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
