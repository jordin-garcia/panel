import './Orquestador.css';
import { AGENTES, type ModeloDeAgente } from '../logica/agentes';
import { COLORES } from '../logica/colores';
import { GlifoAgente, hexagono } from './IconoAgente';
import { textoDeModelo } from './NucleoAgente';

type Props = {
  modelos: Record<string, ModeloDeAgente>;
  trabajando: ReadonlySet<string>;
  enVivo: boolean;
};

const NUCLEO = { x: 320, y: 215 };
const POSICIONES: Record<string, { x: number; y: number }> = {
  planificador: { x: 70, y: 215 },
  implementador: { x: 190, y: 105 },
  revisor: { x: 450, y: 105 },
  verificador: { x: 570, y: 215 },
  puerta: { x: 320, y: 365 },
};
const NARANJA = '#ff8a3d';
const MAX_CARACTERES = 16;

function acortar(texto: string): string {
  return texto.length > MAX_CARACTERES ? `${texto.slice(0, MAX_CARACTERES - 1)}…` : texto;
}

export function Orquestador({ modelos, trabajando, enVivo }: Props) {
  return (
    <div className="placa-vidrio orquestador">
      <svg viewBox="0 0 640 480" width="100%" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="orq-esfera" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#dbeafe" />
            <stop offset="0.45" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#1e3a8a" />
          </radialGradient>
          <radialGradient id="orq-plataforma-brillo" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#60a5fa" stopOpacity={0.6} />
            <stop offset="1" stopColor="#1e3a8a" stopOpacity={0.1} />
          </radialGradient>
          <filter id="orq-brillo" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="difuso" />
            <feMerge>
              <feMergeNode in="difuso" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <line x1="20" y1="26" x2="170" y2="26" className="orq-regla" />
        <line x1="470" y1="26" x2="620" y2="26" className="orq-regla" />
        <text x="320" y="32" textAnchor="middle" className="orq-titulo">ORQUESTADOR DE AGENTES</text>
        <text x="320" y="54" textAnchor="middle" className="orq-subtitulo">
          Planifica · Implementa · Revisa · Aprueba · Verifica
        </text>

        {AGENTES.map((a, i) => {
          const p = POSICIONES[a.rol]!;
          const activo = trabajando.has(a.rol);
          return (
            <g key={a.rol}>
              <line
                x1={NUCLEO.x} y1={NUCLEO.y} x2={p.x} y2={p.y}
                data-rol={a.rol}
                className={activo ? 'orq-linea orq-activo' : 'orq-linea'}
                filter="url(#orq-brillo)"
              />
              {i % 2 === 1 && (
                <line
                  x1={NUCLEO.x + (p.x - NUCLEO.x) * 0.45} y1={NUCLEO.y + (p.y - NUCLEO.y) * 0.45}
                  x2={NUCLEO.x + (p.x - NUCLEO.x) * 0.7} y2={NUCLEO.y + (p.y - NUCLEO.y) * 0.7}
                  stroke={NARANJA} strokeWidth={3} className="orq-tramo"
                />
              )}
              <circle
                cx={NUCLEO.x + (p.x - NUCLEO.x) * 0.55} cy={NUCLEO.y + (p.y - NUCLEO.y) * 0.55}
                r={3} className="orq-punto"
              />
            </g>
          );
        })}

        <ellipse cx="320" cy="300" rx="150" ry="26" className="orq-plataforma" fill="url(#orq-plataforma-brillo)" stroke="#60a5fa" />
        <ellipse cx="320" cy="296" rx="110" ry="18" className="orq-plataforma" fill="url(#orq-plataforma-brillo)" stroke={NARANJA} />
        <ellipse cx="320" cy="292" rx="70" ry="11" className="orq-plataforma" fill="url(#orq-plataforma-brillo)" stroke="#93c5fd" />

        <g filter="url(#orq-brillo)">
          <circle cx={NUCLEO.x} cy={NUCLEO.y} r="62" fill="url(#orq-esfera)" />
          <circle cx={NUCLEO.x} cy={NUCLEO.y} r="74" className="orq-anillo" fill="none" stroke="#60a5fa" strokeWidth={1} />
          <circle cx={NUCLEO.x} cy={NUCLEO.y} r="88" className="orq-anillo" fill="none" stroke="#38bdf8" strokeWidth={1} strokeDasharray="4 6" />
          <circle cx={NUCLEO.x} cy={NUCLEO.y} r="100" className="orq-anillo" fill="none" stroke={NARANJA} strokeWidth={1} strokeOpacity={0.6} />
        </g>
        <polygon points={hexagono(NUCLEO.x, NUCLEO.y, 44)} fill="#0b1226" fillOpacity={0.85} stroke="#bfdbfe" strokeWidth={2} />
        <text x={NUCLEO.x} y={NUCLEO.y + 11} textAnchor="middle" className="orq-ia">IA</text>

        {AGENTES.map((a) => {
          const p = POSICIONES[a.rol]!;
          const color = COLORES[a.estacion];
          const activo = trabajando.has(a.rol);
          const modelo = modelos[a.rol] ?? { tipo: 'sin-ejecuciones' as const };
          return (
            <g key={a.rol} data-rol={a.rol} className={activo ? 'orq-nodo orq-activo' : 'orq-nodo'}>
              <polygon
                points={hexagono(p.x, p.y, 32)} fill="#0b1226" stroke={color} strokeWidth={3}
                className="orq-hex" filter="url(#orq-brillo)"
              />
              <g transform={`translate(${p.x} ${p.y})`}>
                <GlifoAgente rol={a.rol} color={color} />
              </g>
              <text x={p.x} y={p.y + 50} textAnchor="middle" className="orq-nombre">{a.nombre}</text>
              <text x={p.x} y={p.y + 65} textAnchor="middle" className="orq-modelo">{acortar(textoDeModelo(modelo))}</text>
            </g>
          );
        })}

        <rect x="200" y="436" width="280" height="30" rx="15" className="orq-pildora" />
        <circle cx="222" cy="451" r="4" fill={enVivo ? COLORES.hecha : COLORES.cola} />
        <text x="236" y="456" className="orq-estado">{enVivo ? 'Planta en vivo' : 'Planta sin datos en vivo'}</text>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={460 + i * 12} cy="451" r="3" className="orq-puntos" />
        ))}
      </svg>
    </div>
  );
}
