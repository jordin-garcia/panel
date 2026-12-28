import type { CostoGrupo } from '../logica/costos';

type Props = { grupos: CostoGrupo[]; total: number; maximo: number };

// Decorativa: todo lo que dice está también en texto.
export function BarraApilada({ grupos, total, maximo }: Props) {
  const ancho = maximo > 0 ? (total / maximo) * 100 : 0;
  return (
    <div className="barra-apilada" aria-hidden="true" style={{ width: `${ancho}%` }}>
      {grupos.map((g) => (
        <span key={g.nombre} className="barra-tramo" style={{ flexGrow: total > 0 ? (g.total / total) * 100 : 0, background: g.color, color: g.color }} />
      ))}
    </div>
  );
}
