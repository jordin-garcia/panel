# Diseño

- **HTML semántico.** Un solo `h1` por página, encabezados en orden, `button` para acciones y `a` para navegación.
- **Accesible.** Todo se usa con teclado, el foco se ve, cada control tiene nombre accesible y el contraste cumple WCAG AA.
- **Primero el móvil.** La página funciona desde 320 px de ancho sin desplazamiento horizontal.
- **Ligero.** Sin fuentes, imágenes ni scripts de otros dominios. Todo se sirve desde GitHub Pages.
- **Estados completos.** Cada vista contempla el estado vacío, el de carga y el de error, no solo el caso feliz.
- **Textos claros.** Frases cortas, en español, que dicen qué pasa y qué puede hacer la persona.

## Paleta

| Uso | Color |
| --- | --- |
| Fondo | `#0b1224` |
| Placa | `#111a31` |
| Placa elevada | `#16213d` |
| Pista | `#1f2c4b` |
| Borde | `#26365b` |
| Texto | `#e6edf9` |
| Texto tenue | `#93a3c4` |

## Color y significado

| Color | Estación y agente |
| --- | --- |
| `#8b7cff` | Planificador y Plan |
| `#38bdf8` | Implementador e Implementar |
| `#fbbf24` | Revisor y Revisar |
| `#e879f9` | Puerta y Aprobar |
| `#2dd4bf` | Verificador y Verificar |
| `#4ade80` | Hecha |
| `#f87171` | Bloqueada y En pausa |
| `#93a3c4` | En cola |

## Tipografía

- **Cifras:** `Bahnschrift, "DIN Alternate", "Roboto Condensed", system-ui, sans-serif`.
- **Texto:** `"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif`.

## Línea y adaptación

- Las especificaciones llevan el borde punteado; las tareas, el borde continuo.
- El punto de corte está en 720 px: por debajo, la línea se apila en vertical; desde 720 px, va en horizontal.

## Animaciones

- **Halo del agente (2 s):** un núcleo que trabaja lleva un halo de su color que late alrededor, en ciclos de 2 s. Anima `transform` y `opacity`.
- **Luz de la pista (3 s):** mientras trabaja algún agente, una luz recorre la pista en el sentido de la línea (izquierda a derecha en horizontal, arriba abajo en vertical), en ciclos de 3 s. Anima solo `stroke-dashoffset`.
- **Desplazamiento de la ficha (600 ms):** cuando un refresco cambia un issue de estación, su ficha se desplaza desde la placa de la estación anterior hasta su nuevo sitio. Anima solo `transform`.
- **Fundido de la ficha (600 ms):** una ficha que no estaba antes aparece con un fundido. Lo mismo ocurre al entrar o salir de «Especificaciones en curso», sin desplazamiento. Anima solo `opacity`.
- No se animan el primer dibujo de un proyecto, la sustitución de los datos del índice por los primeros datos reales ni el cambio de proyecto.
- Todo va en CSS y solo se animan `transform`, `opacity` y `stroke-dashoffset`.
- **`prefers-reduced-motion: reduce`:** no se mueve nada. El halo queda fijo y visible, la pista no lleva luz y el texto «trabajando» se sigue leyendo. Las fichas cambian de sitio al instante y no hay fundido.

## Barras

- Las barras apiladas se hacen con HTML y CSS, sin animación, y son decorativas (`aria-hidden`): todo dato que muestran está también en texto a la vista.
- Un tramo por agente, en el orden Planificador, Implementador, Revisor, Otros, con el color del agente. Otros usa el texto tenue `#93a3c4`.
- Entre tramos hay 2 px de separación.
- Empiezan en cero y van en proporción: la barra más larga es la del valor mayor de las que se ven (100 %) y las demás miden su parte de él.
- Las cifras llevan la fuente de las cifras; el texto usa los colores de texto, nunca el color del agente.
