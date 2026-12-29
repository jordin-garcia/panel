import { describe, expect, it } from 'vitest';
import { calcularAvance } from './avance';
import { calcularCifrasClave } from './cifrasClave';
import type { EstadoDeIssue } from './issues';

const t = (numero: number, estado: string): EstadoDeIssue => ({ numero, tipo: 'tarea', estado });

describe('calcularAvance', () => {
  it('reparte hechas, en la línea y detenidas sumando el total', () => {
    const estados = [
      t(1, 'factory:hecha'),
      t(2, 'factory:hecha'),
      t(3, 'factory:implementar'),
      t(4, 'factory:en-revision'),
      t(5, 'factory:bloqueada'),
      t(6, 'factory:en-pausa'),
      t(7, 'factory:pendiente'),
    ];
    const r = calcularAvance(estados);
    expect(r).toMatchObject({ hechas: 2, detenidas: 2, enLinea: 3, total: 7, porcentajeHechas: 29 });
    expect(r.hechas + r.enLinea + r.detenidas).toBe(r.total);
    const cifra = calcularCifrasClave(estados, [], new Set()).find((c) => c.etiqueta === 'Tareas hechas')!;
    expect(cifra.detalle).toBe(`${r.porcentajeHechas} % de la planta`);
  });

  it('con 0 issues da 0 %', () => {
    expect(calcularAvance([])).toEqual({ hechas: 0, detenidas: 0, enLinea: 0, total: 0, porcentajeHechas: 0 });
  });
});
