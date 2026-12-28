# Diseño

- **HTML semántico.** Un solo `h1` por página, encabezados en orden, `button` para acciones y `a` para navegación.
- **Accesible.** Todo se usa con teclado, el foco se ve, cada control tiene nombre accesible y el contraste cumple WCAG AA.
- **Primero el móvil.** La página funciona desde 320 px de ancho sin desplazamiento horizontal.
- **Ligero.** Sin fuentes, imágenes ni scripts de otros dominios. Todo se sirve desde GitHub Pages.
- **Estados completos.** Cada vista contempla el estado vacío, el de carga y el de error, no solo el caso feliz.
- **Textos claros.** Frases cortas, en español, que dicen qué pasa y qué puede hacer la persona.

## Identidad

El panel es la sala de control de una IA Software Factory: fondo casi negro con una rejilla tenue y dos halos de luz (violeta y cian) arriba, placas de vidrio oscuro con un filo de luz, y cada agente con su color de neón. La cabecera lleva la marca (un núcleo dentro de un hexágono), el rótulo «IA Software Factory», el `h1` y la señal de estado («En vivo» con un punto verde que late, o la fecha de la última actualización).

Debajo del selector de proyectos van cuatro cifras clave (en la línea, tareas hechas, agentes trabajando y costo estimado), y luego las secciones numeradas «01 Línea» y «02 Métricas». Todo lo que dicen los medidores, chispas y anillos decorativos (`aria-hidden`) está también en texto.

## Paleta

| Uso | Color |
| --- | --- |
| Fondo | `#050816` |
| Placa | `#0d142a` |
| Placa elevada | `#121b36` |
| Pista | `#131d38` |
| Borde | `#1e2b4f` |
| Texto | `#e6edf9` |
| Texto tenue | `#93a3c4` |
| Rótulos y numeración | `#7dd3fc` |
| Foco | `#8cc4ff` |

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

- **Señal en vivo (2 s):** el punto verde de «En vivo» emite una onda que se expande y se apaga. Anima `transform` y `opacity`.
- **Órbita del agente (10 s):** el anillo punteado de un núcleo que trabaja gira despacio. Anima `transform`.
- **Halo del agente (2 s):** un núcleo que trabaja lleva un halo de su color que late alrededor, en ciclos de 2 s. Anima `transform` y `opacity`.
- **Luz de la pista (3 s):** mientras trabaja algún agente, una luz recorre la pista en el sentido de la línea (izquierda a derecha en horizontal, arriba abajo en vertical), en ciclos de 3 s. Anima solo `stroke-dashoffset`.
- **Desplazamiento de la ficha (600 ms):** cuando un refresco cambia un issue de estación, su ficha se desplaza desde la placa de la estación anterior hasta su nuevo sitio. Anima solo `transform`.
- **Fundido de la ficha (600 ms):** una ficha que no estaba antes aparece con un fundido. Lo mismo ocurre al entrar o salir de «Especificaciones en curso», sin desplazamiento. Anima solo `opacity`.
- No se animan el primer dibujo de un proyecto, la sustitución de los datos del índice por los primeros datos reales ni el cambio de proyecto.
- Todo va en CSS y solo se animan `transform`, `opacity` y `stroke-dashoffset` (los brillos son sombras fijas, no animadas).
- **`prefers-reduced-motion: reduce`:** no se mueve nada. El halo queda fijo y visible, la órbita no gira, la señal en vivo no late, la pista no lleva luz y el texto «trabajando» se sigue leyendo. Las fichas cambian de sitio al instante y no hay fundido.

## Barras

- Las barras apiladas se hacen con HTML y CSS, sin animación, con los extremos redondeados y un brillo del color del tramo, y son decorativas (`aria-hidden`): todo dato que muestran está también en texto a la vista.
- Un tramo por agente, en el orden Planificador, Implementador, Revisor, Otros, con el color del agente. Otros usa el texto tenue `#93a3c4`.
- Entre tramos hay 2 px de separación.
- Empiezan en cero y van en proporción: la barra más larga es la del valor mayor de las que se ven (100 %) y las demás miden su parte de él.
- Las cifras llevan la fuente de las cifras; el texto usa los colores de texto, nunca el color del agente.
