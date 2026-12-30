import { COLORES } from '../logica/colores';
import { formatearImporte,type CostoIssue } from '../logica/costos';
import { calcularGrafica, trazo, type Vertice } from '../logica/graficaCosto';

const TOTAL = '#e3f6ff';
const LEYENDA = [['Total por issue, en USD', TOTAL], ['Parte del Revisor', COLORES.revisar]] as const;

function Punto({ en, color }: { en: Vertice; color: string }) {
  return <circle cx={`${en.x}%`} cy={`${en.y}%`} r="4" fill={color} />;
}

export function GraficaCosto({ issues }: { issues: CostoIssue[] }) {
  const { total, revisor, marcas, numeros } = calcularGrafica(issues);
  const ultimo = total.at(-1);
  if (!ultimo) return null;
  const caro = total.reduce((a, b) => (b.valor > a.valor ? b : a));
  const izquierda = caro.x <= 50;
  return (
    <div className="grafica-costo">
      <svg className="grafico-linea" aria-hidden="true" focusable="false">
        {marcas.map((m) => (
          <g key={m.texto}>
            <line className="guia-costo" x1="0" x2="100%" y1={`${m.y}%`} y2={`${m.y}%`} />
            <text x="0" y={`${m.y}%`} dx="-6" dy="4" textAnchor="end">
              {m.texto}
            </text>
          </g>
        ))}
        {numeros.map((n, k) => (
          <text key={n.numero} className={k % 2 ? 'fino' : undefined} x={`${n.x}%`} y="100%" dy="20" textAnchor="middle">
            #{n.numero}
          </text>
        ))}
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible">
          {total.length > 1 && <path className="area-costo" d={`${trazo(total)}L100 100L0 100Z`} />}
          <path className="halo-total" d={trazo(total)} />
          <path className="linea-total" d={trazo(total)} />
          <path className="linea-revisor" d={trazo(revisor)} />
        </svg>
        {revisor.length === 1 && <Punto en={revisor[0]!} color={COLORES.revisar} />}
        <Punto en={caro} color={TOTAL} />
        <Punto en={ultimo} color={TOTAL} />
        <text className="maximo-costo" x={`${caro.x}%`} y={`${caro.y}%`} dy="-8"
          dx={izquierda ? 8 : -8} textAnchor={izquierda ? 'start' : 'end'}>
          #{caro.numero} · {formatearImporte(caro.valor)}
        </text>
      </svg>
      <p className="ley-grafica">
        {LEYENDA.map(([texto, color]) => (
          <span key={texto}>
            <span className="muestra" aria-hidden="true" style={{ background: color }} />
            {texto}
          </span>
        ))}
      </p>
    </div>
  );
}
