import { calcularAvance } from '../logica/avance';
import { COLORES } from '../logica/colores';
import type { EstadoDeIssue } from '../logica/issues';

const NARANJA = '#ff8a3d';
const AZUL = '#38bdf8';
const R = 70;
const LONGITUD = 2 * Math.PI * R;

export function TarjetaAvance({ estados }: { estados: EstadoDeIssue[] }) {
  const a = calcularAvance(estados);
  const grupos = [
    { clave: 'hechas', texto: 'Hechas', n: a.hechas, color: COLORES.hecha },
    { clave: 'linea', texto: 'En la línea', n: a.enLinea, color: AZUL },
    { clave: 'detenidas', texto: 'Detenidas', n: a.detenidas, color: NARANJA },
  ];
  let acumulado = 0;
  return (
    <section className="placa-vidrio tarjeta tarjeta-avance">
      <h2 className="tarjeta-titulo">Avance</h2>
      <div className="avance-centro">
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" className="avance-dona">
        <circle cx="100" cy="100" r={R} fill="none" stroke="#1f2c4b" strokeWidth="22" />
        {a.total > 0 &&
          grupos.map((g) => {
            const largo = (g.n / a.total) * LONGITUD;
            const desfase = -acumulado;
            acumulado += largo;
            return g.n === 0 ? null : (
              <circle
                key={g.clave} data-arco={g.clave} cx="100" cy="100" r={R} fill="none" stroke={g.color}
                strokeWidth="22" strokeDasharray={`${largo} ${LONGITUD - largo}`} strokeDashoffset={desfase}
                transform="rotate(-90 100 100)"
              />
            );
          })}
      </svg>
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
