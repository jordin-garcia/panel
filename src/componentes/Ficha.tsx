import type { Issue } from '../logica/estaciones';
import { enlaceDeIssue, nombreDeFicha } from '../logica/fichas';

export const ANCHO_FICHA = 36;
export const ALTO_FICHA = 20;

type Props = { x: number; y: number; issue: Issue; repo: string; color: string };

export function Ficha({ x, y, issue, repo, color }: Props) {
  return (
    <a href={enlaceDeIssue(repo, issue.numero)} aria-label={nombreDeFicha(issue)} className="ficha">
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
      />
      <text x={x + ANCHO_FICHA / 2} y={y + 14} textAnchor="middle" className="ficha-numero">
        #{issue.numero}
      </text>
    </a>
  );
}
