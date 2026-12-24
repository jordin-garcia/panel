import { expect, test } from 'vitest';
import { AGENTES, modelosDeAgentes } from './agentes';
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
