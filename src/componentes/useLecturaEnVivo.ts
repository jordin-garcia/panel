import { useEffect, useRef, useState } from 'react';
import {
  leerIndice,
  leerIssues,
  type Pedir,
  type ResultadoIndice,
  type ResultadoIssues,
} from '../logica/lectura';
import { apiBloqueada, esperaHastaLectura, reinicioDeCupo } from '../logica/refresco';

type IssuesOk = Extract<ResultadoIssues, { tipo: 'ok' }>;
type Estado = { clave: string; indice: ResultadoIndice | null; errorIssues: boolean };

export type LecturaEnVivo = {
  cargando: boolean;
  indice: ResultadoIndice | null;
  issues: IssuesOk | null;
  errorIssues: boolean;
  bloqueoHasta: Date | null;
};

export function useLecturaEnVivo(repo: string | null, intento: number, pedir: Pedir): LecturaEnVivo {
  const clave = repo === null ? null : `${repo}#${intento}`;
  const [estado, setEstado] = useState<Estado | null>(null);
  const [buenos, setBuenos] = useState<Record<string, IssuesOk>>({});
  const [bloqueoHasta, setBloqueoHasta] = useState<Date | null>(null);
  const bloqueo = useRef<Date | null>(null);

  useEffect(() => {
    if (repo === null || clave === null) return;
    let vigente = true;
    let ultima = Date.now();
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const base = (p: Estado | null): Estado => (p && p.clave === clave ? p : { clave, indice: null, errorIssues: false });

    const leer = () => {
      ultima = Date.now();
      void leerIndice(repo, pedir).then((nuevo) => {
        if (!vigente) return;
        setEstado((anterior) => {
          const p = base(anterior);
          const conservar = nuevo.tipo === 'error' && p.indice !== null && p.indice.tipo !== 'error';
          return conservar ? p : { ...p, indice: nuevo };
        });
      });
      if (apiBloqueada(bloqueo.current, ultima)) return;
      bloqueo.current = null;
      setBloqueoHasta(null);
      void leerIssues(repo, pedir, () => new Date()).then((res) => {
        const hasta = reinicioDeCupo(res);
        if (hasta) {
          bloqueo.current = hasta;
          setBloqueoHasta(hasta);
        }
        if (!vigente) return;
        if (res.tipo === 'ok') setBuenos((b) => ({ ...b, [repo]: res }));
        setEstado((p) => ({ ...base(p), errorIssues: res.tipo === 'error' }));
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

    leer();
    programar();
    document.addEventListener('visibilitychange', programar);
    return () => {
      vigente = false;
      clearTimeout(temporizador);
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
    issues: repo === null ? null : (buenos[repo] ?? null),
    errorIssues: actual?.errorIssues ?? false,
    bloqueoHasta,
  };
}
