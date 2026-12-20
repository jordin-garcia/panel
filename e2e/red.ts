import type { Page } from '@playwright/test';

export type RespuestaSimulada = { estado: number; cuerpo: string };

// Aborta todo lo que no sea el propio sitio y simula raw.githubusercontent.com.
// `datos` se indexa por URL completa; lo que no esté responde 404.
export async function simularRed(page: Page, datos: Record<string, RespuestaSimulada>): Promise<void> {
  await page.route('**/*', async (ruta) => {
    const url = new URL(ruta.request().url());
    if (url.hostname === 'localhost') return ruta.continue();
    if (url.hostname === 'raw.githubusercontent.com') {
      const respuesta = datos[url.href];
      if (!respuesta) return ruta.fulfill({ status: 404, body: '' });
      return ruta.fulfill({
        status: respuesta.estado,
        contentType: 'application/json',
        body: respuesta.cuerpo,
      });
    }
    return ruta.abort();
  });
}
