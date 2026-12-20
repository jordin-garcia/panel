import { useEffect, useState, type ReactNode } from 'react';
import { Linea } from './componentes/Linea';
import { SelectorDeProyectos } from './componentes/SelectorDeProyectos';
import { formatearActualizado } from './logica/fechas';
import { proyectoElegido } from './logica/fragmento';
import { finMasReciente } from './logica/indice';
import {
  leerIndice,
  leerProyectos,
  type ResultadoIndice,
  type ResultadoProyectos,
} from './logica/lectura';

const pedir = (url: string) => fetch(url);

type Guardado<T> = { clave: string; resultado: T };

function useLectura<T>(clave: string | null, leer: () => Promise<T>): { cargando: boolean; resultado: T | null } {
  const [guardado, setGuardado] = useState<Guardado<T> | null>(null);
  useEffect(() => {
    if (clave === null) return;
    let vigente = true;
    void leer().then((resultado) => {
      if (vigente) setGuardado({ clave, resultado });
    });
    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  if (clave === null) return { cargando: false, resultado: null };
  if (guardado === null || guardado.clave !== clave) return { cargando: true, resultado: null };
  return { cargando: false, resultado: guardado.resultado };
}

export function App() {
  const [intentoProyectos, setIntentoProyectos] = useState(0);
  const [intentoIndice, setIntentoIndice] = useState(0);
  const [hash, setHash] = useState(() => location.hash);
  useEffect(() => {
    const alCambiar = () => setHash(location.hash);
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);

  const proyectos = useLectura<ResultadoProyectos>(`p${intentoProyectos}`, () => leerProyectos(pedir));
  const lista = proyectos.resultado?.tipo === 'ok' ? proyectos.resultado.proyectos : null;
  const proyecto = lista ? proyectoElegido(lista, hash) : null;
  const indice = useLectura<ResultadoIndice>(
    proyecto ? `${proyecto.repo}#${intentoIndice}` : null,
    () => leerIndice(proyecto?.repo ?? '', pedir),
  );

  const fecha = indice.resultado?.tipo === 'ok' ? finMasReciente(indice.resultado.entradas) : null;

  let estado: ReactNode = null;
  if (proyectos.cargando || indice.cargando) {
    estado = <p role="status">Leyendo datos…</p>;
  } else if (proyectos.resultado?.tipo === 'error') {
    estado = (
      <div role="alert">
        <p>No se pudo leer la lista de proyectos.</p>
        <button type="button" onClick={() => setIntentoProyectos((n) => n + 1)}>
          Reintentar
        </button>
      </div>
    );
  } else if (lista !== null && proyecto === null) {
    estado = <p>Todavía no hay proyectos.</p>;
  } else if (proyecto && indice.resultado?.tipo === 'sin-ejecuciones') {
    estado = <p>Este proyecto todavía no tiene ejecuciones.</p>;
  } else if (proyecto && indice.resultado?.tipo === 'error') {
    estado = (
      <div role="alert">
        <p>No se pudieron leer los datos de {proyecto.nombre}.</p>
        <button type="button" onClick={() => setIntentoIndice((n) => n + 1)}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <main>
      <h1>Planta de la factory</h1>
      {fecha && <p className="tenue cifras">{formatearActualizado(fecha)}</p>}
      {lista && proyecto && (
        <SelectorDeProyectos
          nombres={lista.map((p) => p.nombre)}
          elegido={proyecto.nombre}
          alElegir={(nombre) => {
            location.hash = encodeURIComponent(nombre);
          }}
        />
      )}
      {estado}
      {proyecto && (
        <>
          <h2>Línea de {proyecto.nombre}</h2>
          <section aria-label={`Línea de ${proyecto.nombre}`}>
            {indice.resultado?.tipo === 'ok' && (
              <Linea entradas={indice.resultado.entradas} repo={proyecto.repo} />
            )}
            {indice.resultado?.tipo === 'sin-ejecuciones' && <Linea entradas={[]} repo={proyecto.repo} />}
          </section>
        </>
      )}
    </main>
  );
}
