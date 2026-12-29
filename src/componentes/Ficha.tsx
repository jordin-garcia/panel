import type { CSSProperties } from 'react';
import type { Issue } from '../logica/estaciones';
import { enlaceDeIssue, nombreDeFicha } from '../logica/fichas';

export const ANCHO_FICHA = 36;
export const ALTO_FICHA = 20;

export type AnimacionFicha = { tipo: 'desplazar'; dx: number; dy: number } | { tipo: 'aparecer' };

type Props = { x: number; y: number; issue: Issue; repo: string; color: string; animacion?: AnimacionFicha };

export function Ficha({ x, y, issue, repo, color, animacion }: Props) {
  const clase =
    animacion?.tipo === 'desplazar' ? 'ficha ficha-desplaza' : animacion?.tipo === 'aparecer' ? 'ficha ficha-fundido' : 'ficha';
  const estilo =
    animacion?.tipo === 'desplazar'
      ? ({ '--dx': `${animacion.dx}px`, '--dy': `${animacion.dy}px` } as CSSProperties)
      : undefined;
  return (
    <a href={enlaceDeIssue(repo, issue.numero)} aria-label={nombreDeFicha(issue)} className={clase} style={estilo}>
      <rect
        x={x}
        y={y}
        width={ANCHO_FICHA}
        height={ALTO_FICHA}
        rx={6}
        fill="#0b1224"
        stroke={color}
        strokeWidth={2}
        strokeDasharray={issue.tipo === 'especificacion' ? '4 3' : undefined}
        style={{ filter: `drop-shadow(0 0 2px ${color})` }}
      />
      <text x={x + ANCHO_FICHA / 2} y={y + 14} textAnchor="middle" className="ficha-numero">
        #{issue.numero}
      </text>
    </a>
  );
}
