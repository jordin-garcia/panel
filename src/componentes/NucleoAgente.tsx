import type { ModeloDeAgente } from '../logica/agentes';
import { HexagonoVidrio } from './HexagonoVidrio';
import { GLIFOS, hexagono } from './IconoAgente';

type Props = {
  x: number;
  y: number;
  radio: number;
  rol: string;
  color: string;
  nombre: string;
  modelo: ModeloDeAgente;
  trabajando?: boolean;
};

const MAX_CARACTERES = 16;

export function textoDeModelo(modelo: ModeloDeAgente): string {
  if (modelo.tipo === 'modelo') return modelo.modelo;
  return modelo.tipo === 'sin-modelo' ? 'sin modelo' : 'sin ejecuciones';
}

export function acortarModelo(texto: string): string {
  return texto.length > MAX_CARACTERES ? `${texto.slice(0, MAX_CARACTERES - 1)}…` : texto;
}

export function NucleoAgente({ x, y, radio, rol, color, nombre, modelo, trabajando = false }: Props) {
  const texto = textoDeModelo(modelo);
  const visible = acortarModelo(texto);
  return (
    <g
      role="group"
      aria-label={`Agente ${nombre}: ${texto}${trabajando ? ', trabajando' : ''}`}
      className={trabajando ? 'nucleo nucleo-trabajando' : 'nucleo'}
    >
      {trabajando && (
        <polygon points={hexagono(x, y, radio + 6)} fill={color} className="halo" data-testid="halo" />
      )}
      <HexagonoVidrio x={x} y={y} radio={radio} color={color} trazos={GLIFOS[rol] ?? []} activo={trabajando} />
      {trabajando && (
        <polygon
          points={hexagono(x, y, radio + 3)}
          fill="none"
          stroke={color}
          strokeWidth={3}
          className="nucleo-anillo-activo"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      )}
      <text x={x} y={y + radio + 16} textAnchor="middle" className="nucleo-nombre">
        {nombre}
      </text>
      <text x={x} y={y + radio + 32} textAnchor="middle" className="nucleo-modelo">
        {visible}
      </text>
      {trabajando && (
        <text x={x} y={y + radio + 48} textAnchor="middle" className="nucleo-trabajando-texto">
          trabajando
        </text>
      )}
    </g>
  );
}
