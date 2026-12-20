import { expect, test } from 'vitest';
import { proyectoElegido } from './fragmento';

const P = (nombre: string) => ({ nombre, repo: 'o/x', descripcion: '', plantilla: '', creado: '' });
const lista = [P('Alfa'), P('Beta uno'), P('Gamma')];

test('hash vacío o sin proyecto devuelve el primero', () => {
  expect(proyectoElegido(lista, '')).toBe(lista[0]);
  expect(proyectoElegido(lista, '#')).toBe(lista[0]);
  expect(proyectoElegido(lista, '#no-existe')).toBe(lista[0]);
});
test('coincide por nombre, con o sin #', () => {
  expect(proyectoElegido(lista, '#Gamma')).toBe(lista[2]);
  expect(proyectoElegido(lista, 'Gamma')).toBe(lista[2]);
});
test('nombre codificado con encodeURIComponent', () => {
  expect(proyectoElegido(lista, '#' + encodeURIComponent('Beta uno'))).toBe(lista[1]);
});
test('fragmento mal codificado devuelve el primero', () => {
  expect(proyectoElegido(lista, '#%E0%A4%A')).toBe(lista[0]);
});
test('sin proyectos devuelve null', () => {
  expect(proyectoElegido([], '#x')).toBeNull();
});
