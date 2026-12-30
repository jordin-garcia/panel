# Referencia de los gráficos

Código de dibujo de la maqueta aprobada el 2026-12-30 para renovar los gráficos del panel. Sirve para copiar formas, medidas y colores. No es código de producción: no se importa, no se compila y se borra cuando terminen las tareas.

- `orquestador.js`: la esfera, los rayos, los circuitos y los agentes. También tiene las utilidades de SVG que usa el otro archivo.
- `graficos.js`: cifras clave, donas, gráfica de costo, barras, medidor, línea y barra inferior. `D` son los datos.
- `estilos.css`: tarjetas, brillos y animaciones.

Al pasarlo a React no se copian el `innerHTML` ni la manipulación directa del DOM.
