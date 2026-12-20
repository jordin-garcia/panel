import { COLORES } from '../logica/colores';
import type { Issue } from '../logica/estaciones';
import { ALTO_FICHA, ANCHO_FICHA, Ficha } from './Ficha';

type Props = { issues: Issue[]; repo: string };

const SEPARACION = 8;

export function EspecificacionesEnCurso({ issues, repo }: Props) {
  if (issues.length === 0) return null;
  const ancho = issues.length * (ANCHO_FICHA + SEPARACION);
  return (
    <div className="especificaciones-en-curso">
      <h3>Especificaciones en curso</h3>
      <svg
        className="fila-fichas"
        width={ancho}
        height={ALTO_FICHA + 8}
        viewBox={`-2 -2 ${ancho} ${ALTO_FICHA + 8}`}
        role="group"
        aria-label="Fichas de especificaciones en curso"
      >
        {issues.map((issue, i) => (
          <Ficha
            key={issue.numero}
            x={i * (ANCHO_FICHA + SEPARACION)}
            y={0}
            issue={issue}
            repo={repo}
            color={COLORES.implementar}
          />
        ))}
      </svg>
    </div>
  );
}
