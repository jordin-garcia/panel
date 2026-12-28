import { useEffect, useState, type ReactNode } from 'react';
import { useLecturaEnVivo, usePestanaVista } from './componentes/useLecturaEnVivo';
import { Linea } from './componentes/Linea';
import { Logo } from './componentes/Logo';
import { Metricas } from './componentes/Metricas';
import { Resumen } from './componentes/Resumen';
import { SelectorDeProyectos } from './componentes/SelectorDeProyectos';
import { formatearActualizado, formatearCupoAgotado, formatearEnVivo } from './logica/fechas';
import { combinarConIndice } from './logica/issues';
import { proyectoElegido } from './logica/fragmento';
import { finMasReciente } from './logica/indice';
import {
  leerProyectos,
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

  const vista = usePestanaVista();
  const proyectos = useLectura<ResultadoProyectos>(vista ? `p${intentoProyectos}` : null, () => leerProyectos(pedir));
  const lista = proyectos.resultado?.tipo === 'ok' ? proyectos.resultado.proyectos : null;
  const proyecto = lista ? proyectoElegido(lista, hash) : null;
  const vivo = useLecturaEnVivo(proyecto ? proyecto.repo : null, intentoIndice, pedir);
  const indice = { resultado: vivo.indice };
  const issuesOk = vivo.issues;
  const entradas = indice.resultado?.tipo === 'ok' ? indice.resultado.entradas : [];
  const estados = combinarConIndice(issuesOk ? issuesOk.issues : null, entradas);

  const fecha = indice.resultado?.tipo === 'ok' ? finMasReciente(indice.resultado.entradas) : null;

  let estado: ReactNode = null;
  if (!vista || proyectos.cargando || vivo.cargando) {
    estado = (
      <p role="status" className="estado cargando">
        Leyendo datos…
      </p>
    );
  } else if (proyectos.resultado?.tipo === 'error') {
    estado = (
      <div role="alert" className="estado">
        <p>No se pudo leer la lista de proyectos.</p>
        <button type="button" onClick={() => setIntentoProyectos((n) => n + 1)}>
          Reintentar
        </button>
      </div>
    );
  } else if (lista !== null && proyecto === null) {
    estado = <p className="estado">Todavía no hay proyectos.</p>;
  } else if (proyecto && indice.resultado?.tipo === 'sin-ejecuciones' && estados.length === 0) {
    estado = <p className="estado">Este proyecto todavía no tiene ejecuciones.</p>;
  } else if (proyecto && indice.resultado?.tipo === 'error') {
    estado = (
      <div role="alert" className="estado">
        <p>No se pudieron leer los datos de {proyecto.nombre}.</p>
        <button type="button" onClick={() => setIntentoIndice((n) => n + 1)}>
          Reintentar
        </button>
      </div>
    );
  }

  const datosListos = indice.resultado?.tipo === 'ok' || indice.resultado?.tipo === 'sin-ejecuciones';

  return (
    <main>
      <header className="cabecera">
        <div className="marca">
          <Logo />
          <div className="marca-textos">
            <p className="sobretitulo">IA Software Factory</p>
            <h1>Planta de la factory</h1>
          </div>
        </div>
        <div className="estado-planta">
          {issuesOk ? (
            <p className="cifras senal senal-viva">
              <span className="pulso" aria-hidden="true" />
              {formatearEnVivo(issuesOk.leidoEn)}
            </p>
          ) : (
            fecha && (
              <p className="tenue cifras senal">
                <span className="pulso" aria-hidden="true" />
                {formatearActualizado(fecha)}
              </p>
            )
          )}
          {vivo.bloqueoHasta && <p className="tenue aviso">{formatearCupoAgotado(vivo.bloqueoHasta)}</p>}
          {vivo.errorIssues && (
            <p className="tenue aviso">No se pudo leer el estado en vivo. Se volverá a intentar en 3 minutos.</p>
          )}
        </div>
      </header>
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
          {datosListos && (
            <Resumen nombre={proyecto.nombre} estados={estados} entradas={entradas} trabajando={vivo.trabajando} />
          )}
          <div className="titulo-seccion">
            <span className="numero-seccion" aria-hidden="true">01</span>
            <h2>Línea de {proyecto.nombre}</h2>
          </div>
          <section aria-label={`Línea de ${proyecto.nombre}`} className="seccion-linea">
            {indice.resultado?.tipo === 'ok' && (
              <Linea entradas={indice.resultado.entradas} estados={estados} repo={proyecto.repo} trabajando={vivo.trabajando} enVivo={issuesOk !== null} lecturas={vivo.lecturas} />
            )}
            {indice.resultado?.tipo === 'sin-ejecuciones' && (
              <Linea entradas={[]} estados={estados} repo={proyecto.repo} trabajando={vivo.trabajando} enVivo={issuesOk !== null} lecturas={vivo.lecturas} />
            )}
          </section>
          <Metricas nombre={proyecto.nombre} resultado={indice.resultado} metricas={vivo.metricas} />
        </>
      )}
      <footer className="pie">
        <p>Datos de los repositorios en GitHub. El panel los vuelve a leer cada 3 minutos.</p>
      </footer>
    </main>
  );
}
