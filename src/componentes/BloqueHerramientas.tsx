import { calcularHerramientas } from '../logica/costos';
import type { Entrada } from '../logica/indice';
import { BarraApilada } from './BarraApilada';

export function BloqueHerramientas({ entradas }: { entradas: Entrada[] }) {
  const herramientas = calcularHerramientas(entradas);
  const maximo = Math.max(0, ...herramientas.map((h) => h.usos));
  return (
    <div className="bloque-herramientas bloque-metrica placa-vidrio">
      <h3>Herramientas</h3>
      {herramientas.length === 0 ? (
        <p>Todavía no hay herramientas registradas.</p>
      ) : (
        <ul className="barras-herramientas">
          {herramientas.map((h) => (
            <li key={h.nombre} className="barra-herramienta barra-issue">
              <div className="barra-cabecera">
                <span className="barra-nombre">{h.nombre}</span>
                <span className="cifras">{h.usos}</span>
              </div>
              <BarraApilada
                grupos={h.grupos.map((g) => ({ nombre: g.nombre, color: g.color, total: g.usos }))}
                total={h.usos}
                maximo={maximo}
              />
              <p className="tenue cifras barra-reparto">
                {h.grupos.map((g) => `${g.nombre} ${g.usos}`).join(' · ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
