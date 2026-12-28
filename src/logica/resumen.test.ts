import { expect, test } from 'vitest';
import { resumenDePlanta } from './resumen';
import type { EstadoDeIssue } from './issues';

const t = (numero: number, estado: string, tipo: EstadoDeIssue['tipo'] = 'tarea'): EstadoDeIssue => ({ numero, tipo, estado });

test('sin issues todo es cero y no hay avance', () => {
  expect(resumenDePlanta([], new Set())).toEqual({
    enLinea: 0,
    hechas: 0,
    detenidas: 0,
    especificaciones: 0,
    agentesActivos: 0,
    totalAgentes: 5,
    avance: null,
  });
});

test('cuenta en la línea las estaciones activas, aparte las hechas y las detenidas', () => {
  const r = resumenDePlanta(
    [
      t(1, 'factory:lista', 'especificacion'),
      t(2, 'factory:pendiente'),
      t(3, 'factory:implementar'),
      t(4, 'factory:en-revision'),
      t(5, 'factory:hecha'),
      t(6, 'factory:hecha'),
      t(7, 'factory:bloqueada'),
      t(8, 'factory:en-pausa'),
      t(9, 'factory:en-curso', 'especificacion'),
    ],
    new Set(),
  );
  expect(r.enLinea).toBe(4);
  expect(r.hechas).toBe(2);
  expect(r.detenidas).toBe(2);
  expect(r.especificaciones).toBe(1);
});

test('el avance es la parte de tareas hechas sobre las que están en la planta', () => {
  const r = resumenDePlanta([t(1, 'factory:hecha'), t(2, 'factory:hecha'), t(3, 'factory:hecha'), t(4, 'factory:implementar')], new Set());
  expect(r.avance).toBe(75);
});

test('solo cuenta como agentes activos los roles de la factory', () => {
  const r = resumenDePlanta([], new Set(['revisor', 'implementador', 'desconocido']));
  expect(r.agentesActivos).toBe(2);
  expect(r.totalAgentes).toBe(5);
});
