import { useId } from 'react';
import type { ResultadoMetricas } from '../logica/lectura';
import { formatearPorcentaje } from '../logica/metricas';

type Props = { resultado: ResultadoMetricas | null };

const porcentaje = (n: number) => `${Math.min(100, Math.max(0, n))}%`;

function Estado({ cumplida }: { cumplida: boolean }) {
  return <span className={`estado ${cumplida ? 'delegacion-cumplida' : 'delegacion-falta'}`}>{cumplida ? 'Cumplida' : 'Falta'}</span>;
}

const limitar = (n: number) => Math.min(100, Math.max(0, n));
const arco = (r: number) => `M${60 - r} 60 A${r} ${r} 0 0 1 ${60 + r} 60`;
const ESCALA = Array.from({ length: 21 }, (_, i) => i * 5);

// Punto a la distancia r del centro (60,60): 0 % a la izquierda, 100 % a la derecha.
function punto(r: number, porcentaje: number) {
  const ang = Math.PI * (1 - limitar(porcentaje) / 100);
  return [60 + r * Math.cos(ang), 60 - r * Math.sin(ang)] as const;
}
const xy = (r: number, porcentaje: number) => punto(r, porcentaje).map((n) => n.toFixed(2)).join(' ');

// Decorativo: el dato está en texto. Semicírculo de izquierda a derecha por arriba;
// el arco usa pathLength=100 para que el largo sea el porcentaje directo.
function Medidor({ valor, minimo, cumplida }: { valor: number; minimo: number; cumplida: boolean }) {
  const id = `medidor-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const dash = `${limitar(valor)} 100`;
  const [x1, y1] = punto(42, minimo);
  const [x2, y2] = punto(54, minimo);
  const [tx, ty] = punto(56.5, minimo);
  // Base de la aguja: 2 a cada lado del centro, en perpendicular.
  const ang = Math.PI * (1 - limitar(valor) / 100);
  const base = (s: number) => `${(60 + s * Math.sin(ang)).toFixed(2)} ${(60 + s * Math.cos(ang)).toFixed(2)}`;
  return (
    <svg className="medidor-delegacion" aria-hidden="true" viewBox="-48 -5 216 89" width="280" height="115">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="12" y1="0" x2="108" y2="0">
          <stop offset="0" className="medidor-inicio" />
          <stop offset="0.55" className="medidor-medio" />
          <stop offset="1" className="medidor-fin" />
        </linearGradient>
      </defs>
      <path className="medidor-fondo" d={arco(48)} fill="none" strokeWidth="8.5" />
      <path className="medidor-falta" d={arco(48)} fill="none" strokeWidth="7.5" />
      <path
        className={`medidor-valor${cumplida ? ' cumplida' : ''}`}
        d={arco(48)}
        pathLength="100"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="8"
        strokeDasharray={dash}
      />
      <path className="medidor-filete" d={arco(51.5)} pathLength="100" fill="none" strokeWidth="0.6" strokeDasharray={dash} />
      {ESCALA.map((p) => (
        <path
          key={p}
          className={`medidor-escala${p % 25 ? '' : ' mayor'}`}
          d={`M${xy(38, p)}L${xy(p % 25 ? 35.5 : 33, p)}`}
          strokeWidth="0.5"
        />
      ))}
      <line className="medidor-marca" x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1.25" />
      <text
        className="medidor-minimo"
        x={tx.toFixed(2)}
        y={(ty + 2).toFixed(2)}
        textAnchor={minimo < 50 ? 'end' : minimo > 50 ? 'start' : 'middle'}
      >
        mín. {formatearPorcentaje(minimo)}
      </text>
      <path className="medidor-aguja" d={`M${base(2)}L${xy(40, valor)}L${base(-2)}Z`} />
      <circle className="medidor-eje" cx="60" cy="60" r="3.5" strokeWidth="1" />
      <text className="cifras medidor-texto" x="60" y="76.5" textAnchor="middle">
        {formatearPorcentaje(valor)}
      </text>
    </svg>
  );
}

function Barra({ ancho, cumplida, marca }: { ancho: number; cumplida: boolean; marca?: number }) {
  return (
    <div className="barra-delegacion pista-seg" aria-hidden="true">
      {ancho > 0 && (
        <div className={`barra-delegacion-relleno${cumplida ? ' cumplida' : ''}`} style={{ width: porcentaje(ancho) }} />
      )}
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
