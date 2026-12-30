import { AGENTES, type ModeloDeAgente } from '../logica/agentes';
import { COLORES } from '../logica/colores';
import { HexagonoVidrio } from './HexagonoVidrio';
import { GLIFOS } from './IconoAgente';
import { textoDeModelo } from './NucleoAgente';

type Props = { modelos: Record<string, ModeloDeAgente>; trabajando: ReadonlySet<string> };

export function TarjetaAgentes({ modelos, trabajando }: Props) {
  return (
    <section className="placa-vidrio tarjeta tarjeta-agentes">
      <h2 className="tarjeta-titulo">Agentes</h2>
      <ul>
        {AGENTES.map((a) => {
          const activo = trabajando.has(a.rol);
          return (
            <li key={a.rol}>
              <svg width={46} height={46} viewBox="-26 -26 52 52" aria-hidden="true" focusable="false">
                <HexagonoVidrio x={0} y={0} radio={22} color={COLORES[a.estacion]} trazos={GLIFOS[a.rol] ?? []} activo={activo} />
              </svg>
              <span className="agente-datos">
                <span>{a.nombre}</span>
                <span className="tenue">{textoDeModelo(modelos[a.rol] ?? { tipo: 'sin-ejecuciones' })}</span>
              </span>
              <span className={activo ? 'insignia insignia-activo' : 'insignia'}>{activo ? 'Activo' : 'En espera'}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
