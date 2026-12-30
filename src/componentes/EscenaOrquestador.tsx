import { geometriaOrquestador } from '../logica/orquestador';
import { hexagono } from './IconoAgente';

export const GEOMETRIA = geometriaOrquestador();
const { circuitos, particulas, puntos, enlaces, plataforma, caras } = GEOMETRIA;
const [X, Y, RADIO, BASE] = [350, 300, 138, 590]; // centro y radio de la esfera; altura de la plataforma
const AREA = { filterUnits: 'userSpaceOnUse', x: 0, y: -78, width: 700, height: 832 } as const;
const retraso = (s: number) => ({ animationDelay: `-${s}s` });
const paradas = (lista: [posicion: number, color: string, opacidad?: number][]) =>
  lista.map(([en, color, opacidad]) => <stop key={en} offset={en} stopColor={color} stopOpacity={opacidad} />);

/** Esfera, hexágono «IA», circuitos, haz y plataforma del orquestador. */
export function EscenaOrquestador() {
  return (
    <g className="orq-escena">
      <defs>
        <radialGradient id="orq-esfera">{paradas([[0, '#0b4fb0', 0.55], [0.6, '#062a6b', 0.45], [0.86, '#0a6fe0', 0.45], [0.97, '#35c3ff', 0.85], [1, '#b8f0ff']])}</radialGradient>
        <radialGradient id="orq-aura">{paradas([[0.45, '#1590ff', 0.5], [1, '#0a4bd0', 0]])}</radialGradient>
        <radialGradient id="orq-disco">{paradas([[0, '#dcfbff'], [0.25, '#29b6ff', 0.85], [1, '#062455', 0.25]])}</radialGradient>
        <linearGradient id="orq-haz" x1="0" y1="0" x2="0" y2="1">{paradas([[0, '#48c8ff', 0.95], [0.5, '#1c8cff', 0.5], [1, '#9ff0ff', 0.9]])}</linearGradient>
        <linearGradient id="orq-hilo">{paradas([[0, '#1c8cff', 0], [0.5, '#bff4ff'], [1, '#1c8cff', 0]])}</linearGradient>
        <linearGradient id="orq-bisel" x1="0" y1="0" x2="1" y2="1">{paradas([[0, '#1769c9'], [0.5, '#07225a'], [1, '#1358b5']])}</linearGradient>
        <linearGradient id="orq-letras" x1="0" y1="0" x2="0" y2="1">{paradas([[0, '#e9fbff'], [1, '#4fb8ff']])}</linearGradient>
        <filter id="orq-b3" {...AREA}><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="orq-b9" {...AREA}><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <circle cx={X} cy={Y} r={250} fill="url(#orq-aura)" className="orq-late" />
      {circuitos.map((c) => (
        <g key={c.trazado} className="orq-circuito" fill="none">
          <path d={c.trazado} stroke={c.color} strokeWidth={c.grosor} opacity={c.opacidad} />
          <circle cx={c.fin.x} cy={c.fin.y} r={2} fill={c.color} />
          {c.luz && <path d={c.trazado} pathLength={100} className="orq-flu" style={retraso(c.luz.retardo)} stroke="#c9f4ff" strokeWidth={2} />}
        </g>
      ))}
      <ellipse cx={X} cy={BASE + 8} rx={235} ry={62} fill="#0a5bd8" opacity={0.28} filter="url(#orq-b9)" />
      {plataforma.map((e) => (
        <ellipse
          key={e.rx} className="orq-plataforma" cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} opacity={e.opacidad}
          fill={e.relleno?.color ?? 'none'} fillOpacity={e.relleno?.opacidad} stroke={e.contorno} strokeWidth={e.grosor}
        />
      ))}
      <ellipse cx={X} cy={BASE + 10} rx={190} ry={47.5} pathLength={100} fill="none" stroke="#ff8a3d" strokeWidth={9} strokeDasharray="9 41" strokeDashoffset={-10} filter="url(#orq-b3)" opacity={0.8} />
      <ellipse cx={X} cy={BASE + 10} rx={190} ry={47.5} pathLength={100} fill="none" stroke="#ffb27d" strokeWidth={3} strokeDasharray="9 41" strokeDashoffset={-10} />
      <ellipse cx={X} cy={BASE + 2} rx={161} ry={40} fill="none" stroke="#57c6ff" strokeWidth={6} strokeDasharray="1.5 7" opacity={0.55} />
      <ellipse cx={X} cy={BASE - 5} rx={96} ry={24} fill="url(#orq-disco)" />
      <path d={`M${X - 26} ${Y + RADIO - 8}L${X - 62} ${BASE}H${X + 62}L${X + 26} ${Y + RADIO - 8}Z`} fill="url(#orq-haz)" opacity={0.38} filter="url(#orq-b9)" />
      <rect x={X - 13} y={Y + RADIO - 8} width={26} height={BASE - Y - RADIO + 8} fill="url(#orq-hilo)" opacity={0.95} />
      {particulas.map((p, i) => (
        <circle key={i} className="orq-sube" style={retraso(p.retardo)} cx={p.x} cy={p.y} r={p.radio} fill={p.naranja ? '#ffa562' : '#8fe3ff'} />
      ))}
      <circle cx={X} cy={Y} r={RADIO} fill="none" stroke="#25b4ff" strokeWidth={12} filter="url(#orq-b9)" className="orq-late" />
      <circle cx={X} cy={Y} r={RADIO} fill="url(#orq-esfera)" />
      <g className="orq-gira">
        <circle cx={X} cy={Y} r={RADIO + 3} fill="none" /* invisible: centra el giro en la esfera */ />
        {enlaces.map(({ desde, hasta, profundidad: z, naranja }) => (
          <line
            key={`${desde}-${hasta}`} x1={puntos[desde]!.x} y1={puntos[desde]!.y} x2={puntos[hasta]!.x} y2={puntos[hasta]!.y} stroke={naranja ? '#ff9a55' : '#5fd0ff'} strokeWidth={z > 0 ? 0.9 : 0.5} opacity={z > 0 ? 0.35 + z * 0.45 : 0.18}
          />
        ))}
        {puntos.map((p, i) => (
          <circle key={i} className="orq-vertice" cx={p.x} cy={p.y} r={p.delante ? 1.5 : 0.8} fill={p.naranja ? '#ffb27d' : '#c4f2ff'} opacity={p.delante ? 0.95 : 0.4} />
        ))}
      </g>
      <path d={`M${X - 96} ${Y - 86}A${RADIO - 9} ${RADIO - 9} 0 0 1 ${X + 50} ${Y - 119}`} fill="none" stroke="#e6fbff" strokeWidth={5} strokeLinecap="round" opacity={0.45} filter="url(#orq-b3)" />
      <polygon points={hexagono(X, Y, 100)} fill="none" stroke="#2cb5ff" strokeWidth={9} filter="url(#orq-b9)" />
      {caras.map((c) => (
        <polygon key={c.puntos} points={c.puntos} fill={c.color} opacity={0.88} stroke="#8be0ff" strokeWidth={0.8} />
      ))}
      <polygon points={hexagono(X, Y, 80)} fill="url(#orq-bisel)" stroke="#bdf0ff" strokeWidth={1.6} />
      <polygon points={hexagono(X, Y, 68)} fill="#041640" fillOpacity={0.72} stroke="#2f9dff" />
      <text x={X} y={Y + 24} textAnchor="middle" className="orq-ia-brillo" filter="url(#orq-b9)">IA</text>
      <text x={X} y={Y + 24} textAnchor="middle" className="orq-ia">IA</text>
    </g>
  );
}
