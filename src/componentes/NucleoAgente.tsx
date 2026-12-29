import type { ModeloDeAgente } from '../logica/agentes';
import { GlifoAgente, hexagono } from './IconoAgente';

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
      <defs>
        <radialGradient id={`brillo-nucleo-${rol}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.7} />
          <stop offset="0.35" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <polygon points={hexagono(x, y, radio)} fill={`url(#brillo-nucleo-${rol})`} />
      <polygon points={hexagono(x, y, radio)} fill="none" stroke={color} strokeWidth={1.5} strokeOpacity={0.6} />
      <g transform={`translate(${x} ${y}) scale(${radio / 20})`}>
        <GlifoAgente rol={rol} color="#ffffff" />
      </g>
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
