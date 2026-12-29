import type { ResultadoMetricas } from '../logica/lectura';
import { formatearPorcentaje } from '../logica/metricas';

type Props = { resultado: ResultadoMetricas | null };

const porcentaje = (n: number) => `${Math.min(100, Math.max(0, n))}%`;

function Estado({ cumplida }: { cumplida: boolean }) {
  return <span className={`estado ${cumplida ? 'delegacion-cumplida' : 'delegacion-falta'}`}>{cumplida ? 'Cumplida' : 'Falta'}</span>;
}

// Decorativo: el dato está en texto. Circunferencia de 100 para usar porcentajes directos.
function Anillo({ valor, minimo, cumplida }: { valor: number; minimo: number; cumplida: boolean }) {
  const v = Math.min(100, Math.max(0, valor));
  const ang = (Math.min(100, Math.max(0, minimo)) / 100) * 2 * Math.PI - Math.PI / 2;
  const x = (r: number) => (20 + r * Math.cos(ang)).toFixed(2);
  const y = (r: number) => (20 + r * Math.sin(ang)).toFixed(2);
  return (
    <svg className="anillo-delegacion" aria-hidden="true" viewBox="0 0 40 40" width="40" height="40">
      <circle className="anillo-pista" cx="20" cy="20" r="15.9155" fill="none" strokeWidth="4" />
      <circle
        className={`anillo-valor${cumplida ? ' cumplida' : ''}`}
        cx="20"
        cy="20"
        r="15.9155"
        fill="none"
        strokeWidth="4"
        strokeDasharray={`${v} ${100 - v}`}
        transform="rotate(-90 20 20)"
      />
      <line className="anillo-marca" x1={x(13)} y1={y(13)} x2={x(19)} y2={y(19)} strokeWidth="2" />
    </svg>
  );
}

function Barra({ ancho, cumplida, marca }: { ancho: number; cumplida: boolean; marca?: number }) {
  return (
    <div className="barra-delegacion" aria-hidden="true">
      <div
        className={`barra-delegacion-relleno${cumplida ? ' cumplida' : ''}`}
        style={{ width: porcentaje(ancho) }}
      />
      {marca !== undefined && <div className="barra-delegacion-marca" style={{ left: porcentaje(marca) }} />}
    </div>
  );
}

export function BloqueDelegacion({ resultado }: Props) {
  let cuerpo;
  if (resultado === null) cuerpo = <p role="status">Leyendo métricas…</p>;
  else if (resultado.tipo === 'sin-metricas') cuerpo = <p>Este proyecto todavía no tiene métricas.</p>;
  else if (resultado.tipo === 'error') {
    cuerpo = <p>No se pudieron leer las métricas. Se volverá a intentar en 3 minutos.</p>;
  } else {
    const c = resultado.criterio;
    const tareasOk = c.tareasRiesgoBajo >= c.minimoTareas;
    const porcentajeOk = c.porcentaje >= c.minimoPorcentaje;
    const problemasOk = c.problemasTrasMerge === 0;
    cuerpo = (
      <>
        <p className={`veredicto ${c.cumple ? 'veredicto-cumple' : 'veredicto-pendiente'}`}>
          {c.cumple
            ? 'Cumple el criterio para proponer la aprobación delegada.'
            : 'Todavía no cumple el criterio para proponer la aprobación delegada.'}
        </p>
        <ul>
          <li className="condicion-delegacion" aria-label="Tareas de riesgo bajo">
            <div className="barra-cabecera">
              <span>Tareas de riesgo bajo</span>
              <Estado cumplida={tareasOk} />
            </div>
            <span className="cifras">{`${c.tareasRiesgoBajo} de ${c.minimoTareas}`}</span>
            <Barra
              ancho={c.minimoTareas > 0 ? (c.tareasRiesgoBajo / c.minimoTareas) * 100 : 100}
              cumplida={tareasOk}
            />
          </li>
          <li className="condicion-delegacion" aria-label="Aprobadas sin cambios">
            <div className="barra-cabecera">
              <span>Aprobadas sin cambios</span>
              <Estado cumplida={porcentajeOk} />
            </div>
            <div className="condicion-anillo">
              <Anillo valor={c.porcentaje} minimo={c.minimoPorcentaje} cumplida={porcentajeOk} />
              <div className="condicion-delegacion">
                <span className="cifras">{`${formatearPorcentaje(c.porcentaje)} (mínimo ${formatearPorcentaje(c.minimoPorcentaje)})`}</span>
                <span className="cifras tenue">{`${c.aprobadasSinCambios} de ${c.tareasRiesgoBajo}`}</span>
              </div>
            </div>
            <Barra ancho={c.porcentaje} cumplida={porcentajeOk} marca={c.minimoPorcentaje} />
          </li>
          <li className="condicion-delegacion" aria-label="Problemas tras el merge">
            <div className="barra-cabecera">
              <span>Problemas tras el merge</span>
              <Estado cumplida={problemasOk} />
            </div>
            <span className="cifras">{c.problemasTrasMerge}</span>
          </li>
        </ul>
        <p className="tenue">
          Solo informa: la aprobación delegada la activa una persona, y el panel no sabe si está activada.
        </p>
      </>
    );
  }
  return (
    <div className="bloque-delegacion bloque-metrica placa-vidrio">
      <h3>Delegación</h3>
      {cuerpo}
    </div>
  );
}
