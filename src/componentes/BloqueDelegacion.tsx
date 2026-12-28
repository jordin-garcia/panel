import type { ResultadoMetricas } from '../logica/lectura';
import { formatearPorcentaje } from '../logica/metricas';

type Props = { resultado: ResultadoMetricas | null };

const porcentaje = (n: number) => `${Math.min(100, Math.max(0, n))}%`;

function Estado({ cumplida }: { cumplida: boolean }) {
  return <span className={cumplida ? 'chip-estado delegacion-cumplida' : 'chip-estado chip-falta'}>{cumplida ? 'Cumplida' : 'Falta'}</span>;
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

const RADIO = 34;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

// Decorativo: el porcentaje y el mínimo están también en texto en la lista.
function Anillo({ valor, minimo, cumplida }: { valor: number; minimo: number; cumplida: boolean }) {
  const parte = Math.min(100, Math.max(0, valor)) / 100;
  const angulo = (Math.min(100, Math.max(0, minimo)) / 100) * 2 * Math.PI - Math.PI / 2;
  const marca = (r: number) => ({ x: 40 + r * Math.cos(angulo), y: 40 + r * Math.sin(angulo) });
  const dentro = marca(RADIO - 7);
  const fuera = marca(RADIO + 7);
  return (
    <svg className="anillo-delegacion" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <circle cx={40} cy={40} r={RADIO} fill="none" stroke="#131d38" strokeWidth={8} />
      <circle
        cx={40}
        cy={40}
        r={RADIO}
        fill="none"
        stroke={cumplida ? '#4ade80' : '#38bdf8'}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={`${parte * CIRCUNFERENCIA} ${CIRCUNFERENCIA}`}
        transform="rotate(-90 40 40)"
        className="anillo-arco"
      />
      <line x1={dentro.x} y1={dentro.y} x2={fuera.x} y2={fuera.y} stroke="#e6edf9" strokeWidth={2} strokeLinecap="round" />
      <text x={40} y={44} textAnchor="middle" className="anillo-cifra">
        {formatearPorcentaje(valor)}
      </text>
    </svg>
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
        <div className="delegacion-veredicto">
          <Anillo valor={c.porcentaje} minimo={c.minimoPorcentaje} cumplida={porcentajeOk} />
          <p className={c.cumple ? 'veredicto veredicto-cumple' : 'veredicto'}>
            {c.cumple
              ? 'Cumple el criterio para proponer la aprobación delegada.'
              : 'Todavía no cumple el criterio para proponer la aprobación delegada.'}
          </p>
        </div>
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
            <span className="cifras">{`${formatearPorcentaje(c.porcentaje)} (mínimo ${formatearPorcentaje(c.minimoPorcentaje)})`}</span>
            <span className="cifras tenue">{`${c.aprobadasSinCambios} de ${c.tareasRiesgoBajo}`}</span>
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
    <div className="bloque-delegacion">
      <h3>Delegación</h3>
      {cuerpo}
    </div>
  );
}
