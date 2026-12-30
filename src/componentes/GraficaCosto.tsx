import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { COLORES } from '../logica/colores';
import { formatearImporte, type CostoIssue } from '../logica/costos';
import { calcularGrafica, indiceCercano, trazo, type Vertice } from '../logica/graficaCosto';

const TOTAL = '#e3f6ff';
const LEYENDA = [['Total por issue, en USD', TOTAL], ['Parte del Revisor', COLORES.revisar]] as const;

function Punto({ en, color }: { en: Vertice; color: string }) {
  return <circle cx={`${en.x}%`} cy={`${en.y}%`} r="4" fill={color} />;
}

export function GraficaCosto({ issues }: { issues: CostoIssue[] }) {
  const { total, revisor, marcas, numeros } = calcularGrafica(issues);
  const [elegido, setElegido] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const fin = total.length - 1;
  // Un refresco puede dejar menos issues que antes.
  const indice = elegido === null ? null : Math.min(elegido, fin);
  const marcado = indice === null ? undefined : total[indice];
  const issue = issues.find((i) => i.numero === marcado?.numero);
  const apuntar = (e: PointerEvent) => {
    const { left, width } = svg.current!.getBoundingClientRect();
    setElegido(indiceCercano(width ? (e.clientX - left) / width : 0, total.length));
  };
  const teclear = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setElegido(null);
    const paso = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    // Con modificador, la flecha es un atajo del navegador (Alt + izquierda vuelve atrás).
    if (!paso || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    setElegido(indice === null ? fin : Math.max(0, Math.min(fin, indice + paso)));
  };
  const ultimo = total.at(-1);
  if (!ultimo) return null;
  const caro = total.reduce((a, b) => (b.valor > a.valor ? b : a));
  const izquierda = caro.x <= 50;
  return (
    <div className="grafica-costo">
      {/* El toque enfoca después de elegir: el foco solo elige el último si no hay ninguno. */}
      <div
        className="caja-costo"
        role="group"
        aria-label="Costo por issue. Con las flechas se recorre; todos los valores están en la tabla de debajo."
        tabIndex={0}
        onFocus={() => setElegido((k) => k ?? fin)}
        onBlur={() => setElegido(null)}
        onKeyDown={teclear}
        onPointerDown={apuntar}
        onPointerMove={apuntar}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setElegido(null)}
      >
      <svg ref={svg} className="grafico-linea" aria-hidden="true" focusable="false">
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
        {marcado && <line className="mira" x1={`${marcado.x}%`} x2={`${marcado.x}%`} y1="0" y2="100%" />}
      </svg>
        {/* Siempre presente para que se anuncie; se desplaza en proporción y así no se sale de la caja. */}
        <div
          className="globo"
          role="status"
          style={marcado && { left: `${marcado.x}%`, transform: `translateX(-${marcado.x}%)` }}
        >
          {issue && (
            <>
              <div>{issue.nombre}</div>
              <div>
                <span className="muestra" aria-hidden="true" style={{ background: TOTAL }} />
                <strong className="cifras">{formatearImporte(issue.total)} USD</strong> Total
              </div>
              {issue.revisor !== null && (
                <div>
                  <span className="muestra" aria-hidden="true" style={{ background: COLORES.revisar }} />
                  <strong className="cifras">{formatearImporte(issue.revisor)} USD</strong> Revisor
                </div>
              )}
            </>
          )}
        </div>
      </div>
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
