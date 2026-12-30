import { useId, type ReactNode } from 'react';
import { calcularArcos } from '../logica/dona';
import { COLOR_PISTA } from '../logica/colores';

export interface SegmentoDeDona {
  clave: string;
  valor: number;
  color: string;
}

interface Props {
  segmentos: SegmentoDeDona[];
  className: string;
  children?: ReactNode;
}

export function Dona({ segmentos, className, children }: Props) {
  const id = useId();
  const arcos = calcularArcos(segmentos.map((s) => s.valor));
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${id}brillo`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <circle cx="100" cy="100" r="92" fill="none" stroke="#2a7fd4" strokeDasharray="1 5" />
      <circle
        cx="100" cy="100" r="96" pathLength="100" fill="none" stroke="#5fd0ff" strokeWidth="1.5"
        strokeDasharray="7 26.33"
      />
      {arcos.length === 0 && (
        <circle cx="100" cy="100" r="70.5" fill="none" stroke={COLOR_PISTA} strokeWidth="23" />
      )}
      {arcos.map((a) => {
        const s = segmentos[a.indice]!;
        const degradado = `${id}${a.indice}`;
        return (
          <g key={s.clave} className="dona-segmento" data-arco={s.clave}>
            <radialGradient id={degradado} gradientUnits="userSpaceOnUse" cx="100" cy="100" r="82">
              <stop offset="0.7" stopColor={s.color} stopOpacity="0.4" />
              <stop offset="1" stopColor={s.color} />
            </radialGradient>
            <path d={a.d} fill={s.color} filter={`url(#${id}brillo)`} opacity="0.5" />
            <path d={a.d} fill={`url(#${degradado})`} />
            <path d={a.borde} fill="#fff" opacity="0.55" />
          </g>
        );
      })}
      <circle cx="100" cy="100" r="52" fill="#030c20" stroke="#174a86" />
      {children}
    </svg>
  );
}
