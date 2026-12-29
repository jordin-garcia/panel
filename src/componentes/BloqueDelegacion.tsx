import { useId } from 'react';
import type { ResultadoMetricas } from '../logica/lectura';
import { formatearPorcentaje } from '../logica/metricas';

type Props = { resultado: ResultadoMetricas | null };

const porcentaje = (n: number) => `${Math.min(100, Math.max(0, n))}%`;

function Estado({ cumplida }: { cumplida: boolean }) {
  return <span className={`estado ${cumplida ? 'delegacion-cumplida' : 'delegacion-falta'}`}>{cumplida ? 'Cumplida' : 'Falta'}</span>;
}

const limitar = (n: number) => Math.min(100, Math.max(0, n));
const ARCO = 'M12 60 A48 48 0 0 1 108 60';

// Decorativo: el dato está en texto. Semicírculo de izquierda a derecha por arriba;
// el arco usa pathLength=100 para que el largo sea el porcentaje directo.
function Medidor({ valor, minimo, cumplida }: { valor: number; minimo: number; cumplida: boolean }) {
  const id = `medidor-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const ang = Math.PI * (1 - limitar(minimo) / 100);
  const x = (r: number) => (60 + r * Math.cos(ang)).toFixed(2);
  const y = (r: number) => (60 - r * Math.sin(ang)).toFixed(2);
  return (
    <svg className="medidor-delegacion" aria-hidden="true" viewBox="0 0 120 84" width="260" height="182">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="12" y1="0" x2="108" y2="0">
          <stop offset="0" className="medidor-inicio" />
          <stop offset="1" className="medidor-fin" />
        </linearGradient>
      </defs>
      <path className="medidor-fondo" d={ARCO} pathLength="100" fill="none" strokeWidth="10" />
      <path
        className={`medidor-valor${cumplida ? ' cumplida' : ''}`}
        d={ARCO}
        pathLength="100"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="10"
        strokeDasharray={`${limitar(valor)} 100`}
      />
      <line className="medidor-marca" x1={x(40)} y1={y(40)} x2={x(56)} y2={y(56)} strokeWidth="2" strokeLinecap="round" />
      <text className="cifras medidor-texto" x="60" y="80" textAnchor="middle">
        {formatearPorcentaje(valor)}
      </text>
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
        <div className="delegacion-cabecera">
          <Medidor valor={c.porcentaje} minimo={c.minimoPorcentaje} cumplida={porcentajeOk} />
          <p className={`veredicto ${c.cumple ? 'veredicto-cumple' : 'veredicto-pendiente'}`}>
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
    <div className="bloque-delegacion bloque-metrica placa-vidrio">
      <h3>Delegación</h3>
      {cuerpo}
    </div>
  );
}
