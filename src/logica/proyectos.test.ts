import { expect, test } from 'vitest';
import { validarProyectos } from './proyectos';

test('rechaza lo que no es una lista', () => {
  expect(validarProyectos({})).toEqual({ ok: false });
  expect(validarProyectos(null)).toEqual({ ok: false });
  expect(validarProyectos('texto')).toEqual({ ok: false });
});

test('ignora entradas inválidas y conserva el orden', () => {
  const r = validarProyectos([
    { nombre: 'uno', repo: 'o/uno', descripcion: 'd', plantilla: 'p', creado: 'c' },
    { nombre: 'malo', repo: 'a/b/../c' },
    { repo: 'o/sin-nombre' },
    { nombre: '', repo: 'o/vacio' },
    'texto',
    null,
    { nombre: 'dos', repo: 'o/dos' },
  ]);
  expect(r).toEqual({
    ok: true,
    proyectos: [
      { nombre: 'uno', repo: 'o/uno', descripcion: 'd', plantilla: 'p', creado: 'c' },
      { nombre: 'dos', repo: 'o/dos', descripcion: '', plantilla: '', creado: '' },
    ],
  });
});

test('rellena con cadena vacía los campos que no son texto', () => {
  const r = validarProyectos([{ nombre: 'x', repo: 'o/x', descripcion: 3, plantilla: null }]);
  expect(r).toEqual({
    ok: true,
    proyectos: [{ nombre: 'x', repo: 'o/x', descripcion: '', plantilla: '', creado: '' }],
  });
});
