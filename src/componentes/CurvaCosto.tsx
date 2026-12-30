import { useId } from 'react';
import type { CostoIssue } from '../logica/costos';
import { calcularCurva, trazo } from '../logica/graficaCosto';

export function CurvaCosto({ issues }: { issues: CostoIssue[] }) {
  const id = `curva-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const curva = calcularCurva(issues);
  if (!curva) return null;
  const linea = trazo(curva);
  const fin = curva.at(-1)!;
  return (
    <svg className="cifra-clave-curva" width={108} height={54} viewBox="0 0 108 54" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-relleno`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1ea7ff" stopOpacity="0.65" />
          <stop offset="1" stopColor="#1ea7ff" stopOpacity="0" />
        </linearGradient>
        {/* En coordenadas del svg: con todo a cero la línea es plana y su caja no tiene alto. */}
        <filter id={`${id}-halo`} filterUnits="userSpaceOnUse" x="-10" y="-10" width="128" height="74">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>
      <path d={`${linea}L104 52L0 52Z`} fill={`url(#${id}-relleno)`} />
      <path d={linea} fill="none" stroke="#1ea7ff" strokeWidth="4" filter={`url(#${id}-halo)`} />
      <path d={linea} fill="none" stroke="#a5e6ff" strokeWidth="1.6" />
      <circle cx={fin.x} cy={fin.y} r="2.6" fill="#fff" />
    </svg>
  );
}
