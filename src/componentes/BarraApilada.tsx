import type { CostoGrupo } from '../logica/costos';

type Props = { grupos: CostoGrupo[]; total: number; maximo: number };

// Decorativa: todo lo que dice está también en texto. La pista ocupa todo el ancho.
export function BarraApilada({ grupos, total, maximo }: Props) {
  const ancho = maximo > 0 ? (total / maximo) * 100 : 0;
  return (
    <div className="pista-seg" aria-hidden="true">
      <div className="barra-apilada" aria-hidden="true" style={{ width: `${ancho}%` }}>
        {grupos
          .filter((g) => g.total > 0)
          .map((g) => (
            <span key={g.nombre} className="barra-tramo" style={{ flexGrow: (g.total / total) * 100, background: g.color }} />
          ))}
      </div>
    </div>
  );
}
