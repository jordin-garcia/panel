import { useEffect, useRef, useState } from 'react';
import { agentesTrabajando, hayIssuesParaAgentes } from '../logica/ejecuciones';
import {
  leerEjecuciones,
  leerIndice,
  leerIssues,
  leerMetricas,
  type Pedir,
  type ResultadoIndice,
  type ResultadoMetricas,
  type ResultadoIssues,
} from '../logica/lectura';
import { apiBloqueada, esperaHastaLectura, reinicioDeCupo } from '../logica/refresco';

type IssuesOk = Extract<ResultadoIssues, { tipo: 'ok' }>;
type Estado = { clave: string; indice: ResultadoIndice | null; errorIssues: boolean };

export type LecturaEnVivo = {
  cargando: boolean;
  indice: ResultadoIndice | null;
  /** Criterio de delegación del proyecto actual; null mientras no llega nada. */
  metricas: ResultadoMetricas | null;
  issues: IssuesOk | null;
  errorIssues: boolean;
  bloqueoHasta: Date | null;
  trabajando: Set<string>;
  /** Lecturas reales de issues recibidas del proyecto actual desde que se abrió (0 si solo hay datos guardados). */
  lecturas: number;
};

const SIN_ROLES: Set<string> = new Set();

/** Dice si la pestaña se ha visto alguna vez desde que se abrió el panel. */
export function usePestanaVista(): boolean {
  const [vista, setVista] = useState(() => document.visibilityState !== 'hidden');
  useEffect(() => {
    if (vista) return;
    let activo = true;
    const alCambiar = () => {
      if (activo && document.visibilityState !== 'hidden') setVista(true);
    };
    document.addEventListener('visibilitychange', alCambiar);
    // Puede haberse visto entre el primer dibujo y esta suscripción: se vuelve a mirar.
    queueMicrotask(alCambiar);
    return () => {
      activo = false;
      document.removeEventListener('visibilitychange', alCambiar);
    };
  }, [vista]);
  return vista;
}

export function useLecturaEnVivo(repo: string | null, intento: number, pedir: Pedir): LecturaEnVivo {
  const clave = repo === null ? null : `${repo}#${intento}`;
  const [estado, setEstado] = useState<Estado | null>(null);
  const [buenos, setBuenos] = useState<Record<string, IssuesOk>>({});
  const [bloqueoHasta, setBloqueoHasta] = useState<Date | null>(null);
  const [trabajando, setTrabajando] = useState<{ repo: string; roles: Set<string> } | null>(null);
  const [lecturas, setLecturas] = useState<{ repo: string; n: number } | null>(null);
  if (repo !== null && (lecturas === null || lecturas.repo !== repo)) setLecturas({ repo, n: 0 });
  const [metricas, setMetricas] = useState<{ repo: string; valor: ResultadoMetricas } | null>(null);
  const bloqueo = useRef<Date | null>(null);

  useEffect(() => {
    if (repo === null || clave === null) return;
    let vigente = true;
    let ultima = Date.now();
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const base = (p: Estado | null): Estado => (p && p.clave === clave ? p : { clave, indice: null, errorIssues: false });

    const leer = () => {
      ultima = Date.now();
      void leerMetricas(repo, pedir).then((nuevo) => {
        if (!vigente) return;
        setMetricas((anterior) => {
          const previo = anterior !== null && anterior.repo === repo ? anterior.valor : null;
          const conservar = nuevo.tipo === 'error' && previo !== null && previo.tipo !== 'error';
          return conservar ? anterior : { repo, valor: nuevo };
        });
      });
      void leerIndice(repo, pedir).then((nuevo) => {
        if (!vigente) return;
        setEstado((anterior) => {
          const p = base(anterior);
          const conservar = nuevo.tipo === 'error' && p.indice !== null && p.indice.tipo !== 'error';
          return conservar ? p : { ...p, indice: nuevo };
        });
      });
      if (apiBloqueada(bloqueo.current, ultima)) {
        setTrabajando({ repo, roles: SIN_ROLES });
        return;
      }
      bloqueo.current = null;
      setBloqueoHasta(null);
      void leerIssues(repo, pedir, () => new Date()).then((res) => {
        const hasta = reinicioDeCupo(res);
        if (hasta) {
          bloqueo.current = hasta;
          setBloqueoHasta(hasta);
        }
        if (!vigente) return;
        if (res.tipo === 'ok') {
          setBuenos((b) => ({ ...b, [repo]: res }));
          setLecturas((l) => ({ repo, n: l !== null && l.repo === repo ? l.n + 1 : 1 }));
        }
        setEstado((p) => ({ ...base(p), errorIssues: res.tipo === 'error' }));
        if (res.tipo !== 'ok') {
          setTrabajando({ repo, roles: SIN_ROLES });
          return;
        }
        if (!hayIssuesParaAgentes(res.issues) || apiBloqueada(bloqueo.current, Date.now())) {
          setTrabajando({ repo, roles: SIN_ROLES });
          return;
        }
        void leerEjecuciones(repo, pedir).then((ej) => {
          const hastaEj = reinicioDeCupo(ej);
          if (hastaEj) {
            bloqueo.current = hastaEj;
            setBloqueoHasta(hastaEj);
          }
          if (!vigente) return;
          setTrabajando({
            repo,
            roles: ej.tipo === 'ok' ? agentesTrabajando(res.issues, ej.ejecuciones) : SIN_ROLES,
          });
        });
      });
    };

    const programar = () => {
      clearTimeout(temporizador);
      if (document.visibilityState === 'hidden') return;
      temporizador = setTimeout(() => {
        if (document.visibilityState === 'hidden') return;
        leer();
        programar();
      }, esperaHastaLectura(ultima, Date.now()));
    };

    const arrancar = () => {
      leer();
      programar();
      document.addEventListener('visibilitychange', programar);
    };
    const alVerse = () => {
      if (document.visibilityState === 'hidden') return;
      document.removeEventListener('visibilitychange', alVerse);
      arrancar();
    };
    if (document.visibilityState === 'hidden') document.addEventListener('visibilitychange', alVerse);
    else arrancar();
    return () => {
      vigente = false;
      clearTimeout(temporizador);
      document.removeEventListener('visibilitychange', alVerse);
      document.removeEventListener('visibilitychange', programar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  useEffect(() => {
    if (bloqueoHasta === null) return;
    const t = setTimeout(() => setBloqueoHasta(null), Math.max(0, bloqueoHasta.getTime() - Date.now()));
    return () => clearTimeout(t);
  }, [bloqueoHasta]);

  const actual = estado !== null && estado.clave === clave ? estado : null;
  return {
    cargando: clave !== null && (actual === null || actual.indice === null),
    indice: actual?.indice ?? null,
    metricas: metricas !== null && metricas.repo === repo ? metricas.valor : null,
    issues: repo === null ? null : (buenos[repo] ?? null),
    errorIssues: actual?.errorIssues ?? false,
    lecturas: lecturas !== null && lecturas.repo === repo ? lecturas.n : 0,
    bloqueoHasta,
    trabajando: trabajando !== null && trabajando.repo === repo ? trabajando.roles : SIN_ROLES,
  };
}
