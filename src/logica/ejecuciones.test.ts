import { describe, expect, it } from 'vitest';
import { agentesTrabajando, hayIssuesParaAgentes, validarEjecuciones } from './ejecuciones';
import type { Ejecucion } from './ejecuciones';
import type { IssueDeApi } from './issues';

const issue = (numero: number, etiquetas: string[], abierto = true): IssueDeApi => ({
  numero,
  titulo: `Tarea ${numero}`,
  abierto,
  etiquetas,
});

const ejec = (p: Partial<Ejecucion>): Ejecucion => ({
  nombre: 'factory',
  evento: 'issues',
  titulo: null,
  rama: null,
  ...p,
});

const filas = [
  { rol: 'planificador', etiqueta: 'factory:lista', evento: 'issues', por: 'titulo' },
  { rol: 'implementador', etiqueta: 'factory:implementar', evento: 'issues', por: 'titulo' },
  { rol: 'implementador', etiqueta: 'factory:cambios-pedidos', evento: 'issues', por: 'titulo' },
  { rol: 'revisor', etiqueta: 'factory:en-revision', evento: 'issues', por: 'titulo' },
  { rol: 'puerta', etiqueta: 'factory:esperando-aprobacion', evento: 'pull_request_review', por: 'rama' },
  { rol: 'verificador', etiqueta: 'factory:fusionada', evento: 'pull_request', por: 'rama' },
] as const;

describe('agentesTrabajando', () => {
  for (const f of filas) {
    const correcta = f.por === 'titulo' ? { titulo: 'Tarea 7' } : { rama: 'factory/tarea-7' };
    const otra = f.por === 'titulo' ? { titulo: 'Tarea 8' } : { rama: 'factory/tarea-8' };
    const issues = [issue(7, [f.etiqueta])];

    it(`${f.rol} con ${f.etiqueta}: la ejecución correspondiente lo activa`, () => {
      const r = agentesTrabajando(issues, [ejec({ evento: f.evento, ...correcta })]);
      expect([...r]).toEqual([f.rol]);
    });
    it(`${f.rol} con ${f.etiqueta}: una ejecución de otro issue no lo activa`, () => {
      expect(agentesTrabajando(issues, [ejec({ evento: f.evento, ...otra })]).size).toBe(0);
    });
    it(`${f.rol} con ${f.etiqueta}: nombre distinto de factory no lo activa`, () => {
      expect(agentesTrabajando(issues, [ejec({ nombre: 'ci', evento: f.evento, ...correcta })]).size).toBe(0);
    });
    it(`${f.rol} con ${f.etiqueta}: evento equivocado no lo activa`, () => {
      expect(agentesTrabajando(issues, [ejec({ evento: 'push', ...correcta })]).size).toBe(0);
    });
  }

  it('un issue con dos etiquetas factory:* está bloqueado', () => {
    const i = [issue(7, ['factory:lista', 'factory:implementar'])];
    expect(agentesTrabajando(i, [ejec({ titulo: 'Tarea 7' })]).size).toBe(0);
  });

  it('un issue cerrado no activa a nadie', () => {
    const i = [issue(7, ['factory:lista'], false)];
    expect(agentesTrabajando(i, [ejec({ titulo: 'Tarea 7' })]).size).toBe(0);
  });
});

describe('hayIssuesParaAgentes', () => {
  it('falso con issues cerrados o en estados fuera de la tabla', () => {
    expect(
      hayIssuesParaAgentes([
        issue(1, ['factory:en-revision'], false),
        issue(2, ['factory:pendiente']),
        issue(3, ['factory:hecha']),
        issue(4, ['factory:lista', 'factory:en-revision']),
      ]),
    ).toBe(false);
  });
  it('verdadero con un issue abierto en factory:en-revision', () => {
    expect(hayIssuesParaAgentes([issue(1, ['factory:en-revision'])])).toBe(true);
  });
});

describe('validarEjecuciones', () => {
  it('ok:false si no es un objeto o workflow_runs no es lista', () => {
    expect(validarEjecuciones(null)).toEqual({ ok: false });
    expect(validarEjecuciones([])).toEqual({ ok: false });
    expect(validarEjecuciones('x')).toEqual({ ok: false });
    expect(validarEjecuciones({})).toEqual({ ok: false });
    expect(validarEjecuciones({ workflow_runs: {} })).toEqual({ ok: false });
  });
  it('convierte ejecuciones e ignora las que no tienen name o event de texto', () => {
    const r = validarEjecuciones({
      workflow_runs: [
        { name: 'factory', event: 'issues', display_title: 'T', head_branch: 'main' },
        { name: 'factory', event: 'issues', display_title: 3 },
        { event: 'issues' },
        { name: 'factory' },
        { name: 1, event: 'issues' },
        null,
      ],
    });
    expect(r).toEqual({
      ok: true,
      ejecuciones: [
        { nombre: 'factory', evento: 'issues', titulo: 'T', rama: 'main' },
        { nombre: 'factory', evento: 'issues', titulo: null, rama: null },
      ],
    });
  });
});
