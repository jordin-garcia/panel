import { COLORES } from '../logica/colores';
import type { Issue } from '../logica/estaciones';
import type { Movimiento } from '../logica/movimientos';
import { ALTO_FICHA, ANCHO_FICHA, Ficha } from './Ficha';

type Props = { issues: Issue[]; repo: string; movimientos?: Record<number, Movimiento> };

export function EspecificacionesEnCurso({ issues, repo, movimientos }: Props) {
  if (issues.length === 0) return null;
  return (
    <div className="especificaciones-en-curso">
      <h3>Especificaciones en curso</h3>
      <div className="fila-fichas" role="group" aria-label="Fichas de especificaciones en curso">
        {issues.map((issue) => (
          <svg
            key={issue.numero}
            width={ANCHO_FICHA + 4}
            height={ALTO_FICHA + 4}
            viewBox={`-2 -2 ${ANCHO_FICHA + 4} ${ALTO_FICHA + 4}`}
          >
            <Ficha x={0} y={0} issue={issue} repo={repo} color={COLORES.implementar}
              animacion={movimientos?.[issue.numero]?.tipo === 'aparecer' ? { tipo: 'aparecer' } : undefined}
            />
          </svg>
        ))}
      </div>
    </div>
  );
}
