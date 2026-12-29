import { describe, expect, it } from 'vitest';
import { calcularCifrasClave } from './cifrasClave';
import type { Entrada } from './indice';
import type { EstadoDeIssue } from './issues';

const t = (numero: number, estado: string): EstadoDeIssue => ({ numero, tipo: 'tarea', estado });
const esp = (numero: number): EstadoDeIssue => ({ numero, tipo: 'especificacion', estado: 'factory:en-curso' });
const costo = (c: number | null): Entrada => ({
  issue: 1, tipo: 'tarea', rol: 'revisor', modelo: null, fin: null, estadoResultante: 'factory:hecha',
  costoEstimadoUsd: c, herramientas: {},
});
const sin = new Set<string>();
const cifra = (r: ReturnType<typeof calcularCifrasClave>, etiqueta: string) => r.find((c) => c.etiqueta === etiqueta)!;

describe('calcularCifrasClave', () => {
  it('En la línea cuenta todo salvo Hecha y detalla las detenidas', () => {
    const r = calcularCifrasClave([t(1, 'factory:lista'), t(2, 'factory:bloqueada'), t(3, 'factory:hecha')], [], sin);
    expect(cifra(r, 'En la línea')).toMatchObject({ valor: '2', detalle: '1 detenida' });
  });
  it('plural y ninguna detenida', () => {
    expect(cifra(calcularCifrasClave([t(1, 'factory:bloqueada'), t(2, 'factory:en-pausa')], [], sin), 'En la línea').detalle).toBe('2 detenidas');
    expect(cifra(calcularCifrasClave([t(1, 'factory:pendiente')], [], sin), 'En la línea').detalle).toBe('Nada detenido');
  });
  it('añade las especificaciones en curso', () => {
    expect(cifra(calcularCifrasClave([t(1, 'factory:pendiente'), esp(2)], [], sin), 'En la línea').detalle).toBe('Nada detenido · 1 especificación en curso');
    expect(cifra(calcularCifrasClave([esp(2), esp(3)], [], sin), 'En la línea').detalle).toBe('Nada detenido · 2 especificaciones en curso');
  });
  it('Tareas hechas con porcentaje', () => {
    const r = calcularCifrasClave([t(1, 'factory:hecha'), t(2, 'factory:pendiente'), t(3, 'factory:pendiente')], [], sin);
    expect(cifra(r, 'Tareas hechas')).toMatchObject({ valor: '1', detalle: '33 % de la planta' });
  });
  it('Tareas hechas sin issues', () => {
    expect(cifra(calcularCifrasClave([], [], sin), 'Tareas hechas')).toMatchObject({ valor: '0', detalle: 'Sin tareas todavía' });
  });
  it('Agentes trabajando en el orden de AGENTES', () => {
    const r = calcularCifrasClave([], [], new Set(['revisor', 'implementador']));
    expect(cifra(r, 'Agentes trabajando')).toMatchObject({ valor: '2 de 5', detalle: 'Implementador, Revisor' });
    expect(cifra(calcularCifrasClave([], [], sin), 'Agentes trabajando')).toMatchObject({ valor: '0 de 5', detalle: 'Todos en espera' });
  });
  it('Costo estimado', () => {
    const r = calcularCifrasClave([], [costo(1), costo(0.25), costo(null)], sin);
    expect(cifra(r, 'Costo estimado')).toMatchObject({ valor: '1,25 USD', detalle: 'en 2 ejecuciones' });
    expect(cifra(calcularCifrasClave([], [costo(null)], sin), 'Costo estimado')).toMatchObject({ valor: '0,00 USD', detalle: 'Sin ejecuciones registradas' });
  });
});
