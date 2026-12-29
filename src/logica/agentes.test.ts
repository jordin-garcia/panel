import { expect, test } from 'vitest';
import { AGENTES, modelosDeAgentes, nombreDeModelo } from './agentes';
import type { Entrada } from './indice';

const e = (rol: string, modelo: string | null): Entrada => ({
  issue: 1, tipo: 'tarea', rol, modelo, fin: null, estadoResultante: 'x', costoEstimadoUsd: null, herramientas: {},
});

test('AGENTES lista los cinco agentes', () => {
  expect(AGENTES.map((a) => [a.estacion, a.nombre, a.rol])).toEqual([
    ['plan', 'Planificador', 'planificador'],
    ['implementar', 'Implementador', 'implementador'],
    ['revisar', 'Revisor', 'revisor'],
    ['aprobar', 'Puerta', 'puerta'],
    ['verificar', 'Verificador', 'verificador'],
  ]);
});

test('toma el modelo de la última entrada de cada rol', () => {
  const r = modelosDeAgentes([e('implementador', 'a'), e('revisor', 'r'), e('implementador', 'b')]);
  expect(r.implementador).toEqual({ tipo: 'modelo', modelo: 'b' });
  expect(r.revisor).toEqual({ tipo: 'modelo', modelo: 'r' });
});

test('sin-modelo si el modelo es null y sin-ejecuciones si no aparece', () => {
  const r = modelosDeAgentes([e('implementador', 'a'), e('implementador', null)]);
  expect(r.implementador).toEqual({ tipo: 'sin-modelo' });
  expect(r.planificador).toEqual({ tipo: 'sin-ejecuciones' });
  expect(r.puerta).toEqual({ tipo: 'sin-ejecuciones' });
  expect(r.verificador).toEqual({ tipo: 'sin-ejecuciones' });
});

test('muestra la versión que respondió, y el alias si la última ejecución no la trae', () => {
  const con = (rol: string, modelos: string[]): Entrada => ({ ...e(rol, 'opus'), modelos });
  const r = modelosDeAgentes([con('planificador', ['claude-opus-5-6']), con('revisor', ['claude-opus-5-6']), e('revisor', 'opus')]);
  expect(r.planificador).toEqual({ tipo: 'modelo', modelo: 'Opus 5.6' });
  expect(r.revisor).toEqual({ tipo: 'modelo', modelo: 'opus' });
});

test('si cambió de modelo a mitad, muestra el último', () => {
  const r = modelosDeAgentes([{ ...e('revisor', 'opus'), modelos: ['claude-opus-5-6', 'claude-opus-4-8'] }]);
  expect(r.revisor).toEqual({ tipo: 'modelo', modelo: 'Opus 4.8' });
});

test.each([
  ['claude-sonnet-5-6', 'Sonnet 5.6'],
  ['claude-fable-5', 'Fable 5'],
  ['claude-haiku-4-5-20251001', 'Haiku 4.5'],
  ['claude-opus-4-20250514', 'Opus 4'],
  ['claude-3-5-haiku-20241022', 'claude-3-5-haiku-20241022'],
])('nombreDeModelo de %s es %s', (id, nombre) => expect(nombreDeModelo(id)).toBe(nombre));
