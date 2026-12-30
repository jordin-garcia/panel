# Diseño

- **HTML semántico.** Un solo `h1` por página, encabezados en orden, `button` para acciones y `a` para navegación.
- **Accesible.** Todo se usa con teclado, el foco se ve, cada control tiene nombre accesible y el contraste cumple WCAG AA.
- **Primero el móvil.** La página funciona desde 320 px de ancho sin desplazamiento horizontal.
- **Ligero.** Sin fuentes, imágenes ni scripts de otros dominios. Todo se sirve desde GitHub Pages.
- **Estados completos.** Cada vista contempla el estado vacío, el de carga y el de error, no solo el caso feliz.
- **Textos claros.** Frases cortas, en español, que dicen qué pasa y qué puede hacer la persona.

## Identidad

El panel lleva la identidad «IA Software Factory»: un tema oscuro tecnológico. El fondo es casi negro y lleva un detalle: un resplandor azul centrado a 560 px del borde superior. Las secciones y bloques son placas de vidrio: fondo translúcido en degradado, borde fino y un brillo tenue. La página y la cabecera miden 1440 px como mucho. Los acentos de neón usan el color de cada agente y estación (ver «Color y significado»); los colores de significado no cambian.

## Estilo HUD

- Las tarjetas tienen las esquinas redondeadas (10 px), borde `#16386a`, fondo en degradado y brillo tenue. El estado de error lleva el borde rojo y el vacío, discontinuo. El orquestador y el contenedor de Métricas no llevan tarjeta.
- Los rótulos son técnicos: mayúsculas, letra pequeña y espaciado ancho, en el color `--rotulo`.
- El acento naranja `#ff8a3d` marca lo detenido y los iconos de la barra inferior.

## Tablero

- **Orquestador:** esfera de puntos enlazados con un hexágono «IA», circuitos, haz y plataforma; de la esfera salen rayos de tres trazos con brillo hacia los cinco agentes, cada uno en un hexágono de vidrio. El rayo de un agente que trabaja va opaco y con luz, y junto a su modelo se lee «· trabajando»; los demás van a 0.28. Por debajo de 720 px las letras de nombres y modelos son mayores, y un modelo que no cabe centrado se ancla al borde. Nombres y modelos llevan un contorno del color del fondo. Abajo, una placa dice si la planta está en vivo, con «en vivo» en verde.
- **«Agentes»:** tarjeta con los cinco roles, cada uno con su hexágono de vidrio, y si trabajan. La insignia «Activo» es verde.
- **«Avance»:** dona de hechas, en proceso y detenidas, con el porcentaje de hechas y una leyenda en texto.
- Desde 1200 px van en tres columnas centradas en vertical (Agentes 300 px, Orquestador el resto, Avance 300 px); desde 720 px el orquestador ocupa toda la fila y por debajo todo se apila.

## Gráficos

- **Gráfica de costo**, **donas**, **medidor semicircular de Delegación**, **barras de Herramientas**, y las **placas y núcleos hexagonales** de la Línea.
- Las donas, el medidor, las barras y las placas y núcleos de la Línea son decorativos (`aria-hidden`): sus datos están en texto a la vista.
- La gráfica de costo se recorre con ratón, toque y teclado. Su dibujo sigue con `aria-hidden`, y los issues que no salen en la lista de los 15 más recientes están en el recuadro y en la tabla desplegable.

## Barra inferior

- Va al final de la página, tras Métricas, y solo si hay proyecto elegido. Es una lista («Estado del panel») de cinco tarjetas: «Fuente de datos» (GitHub), «Refresco» (cada 3 minutos), «Zona horaria» (UTC-6), «Proyecto» (el elegido) y «Agentes» (5 roles).
- Es una sola pieza: una placa de vidrio con un borde exterior y brillo azul en el borde superior. Las cinco tarjetas van dentro, sin borde, fondo ni brillo propios.
- Cada tarjeta lleva un icono decorativo (`aria-hidden`) en un hexágono y dos líneas: rótulo y valor. Los textos son estáticos.
- Ocupa todo el ancho y las tarjetas saltan de fila (`flex-wrap`): a 320 px hay dos o más filas, sin desplazamiento horizontal. No lleva animaciones.

## Paleta

| Uso | Valor |
| --- | --- |
| Fondo | `#01040c` |
| Resplandor del fondo | `#07275a` → `rgba(3, 12, 32, 0.6)` |
| Placa (vidrio) | `rgba(11, 29, 60, 0.82)` → `rgba(3, 9, 24, 0.92)` |
| Píldora de la cabecera | `rgba(6, 14, 32, 0.78)` |
| Borde de tarjeta | `#16386a` |
| Placa elevada | `rgba(26, 38, 66, 0.85)` |
| Placa opaca (línea) | `#111a31` |
| Pista de la línea | `#1f2c4b` |
| Pista de las barras (trama inclinada) | `#123461` sobre `#0a2146` |
| Borde de botones e insignias | `#27385e` |
| Brillo (acento) | `#8cc4ff` |
| Acento naranja | `#ff8a3d` |
| Texto | `#e6edf9` |
| Texto tenue | `#9aabc9` |
| Error | `#ffb4b4` |

## Cabecera

- Marca SVG decorativa (`aria-hidden`), el único `h1` «IA Software Factory» y la señal de estado. El `h1` va en mayúsculas por CSS, con peso 600, espaciado 0.12em, color `--rotulo` y tamaño `clamp(1.25rem, 5vw, 2rem)`; puede partirse en dos líneas.
- Desde 720 px la señal va a la derecha del `h1`, en su fila; si no cabe, baja debajo.
- Las horas nombran la zona como «(UTC-6)».
- La señal es una píldora con un punto: «En vivo · leído a las…» con el punto en el color de brillo, o «Actualizado…» con el punto tenue y fijo.

## Cifras clave

- Cuatro cifras en placas, con la fuente de las cifras: cuatro columnas desde 900 px y dos por debajo.
- Desde 720 px las tres primeras llevan un hexágono de vidrio decorativo: controles, marca de verificación y procesador. Solo el procesador se activa, si trabaja algún agente.
- Desde 720 px «Costo estimado» lleva una curva decorativa (`aria-hidden`) con el costo acumulado por issue, del número más bajo al más alto: línea clara con halo azul, relleno en degradado y un punto al final. No aparece con menos de dos issues con costo, se encoge (hasta 24 px) antes que partir la cifra o su detalle y no se anima. Entre 900 y 1279 px la cifra usa todo el ancho y la curva va junto al detalle.

## Métricas

- «Costo», «Herramientas» y «Delegación» son tarjetas (placas de vidrio) con un `h3`: una columna por debajo de 720 px, dos iguales desde 720 px y en proporción 1,25 a 1 desde 1200 px.
- «Delegación» lleva un medidor semicircular de hasta 520 px de ancho (arco de fondo `#4a2a1c` con naranja al 25 %, arco del valor en degradado del azul al naranja con halo azul, escala cada 5 %, aguja en el porcentaje, marca blanca del mínimo con su texto «mín. N %», porcentaje bajo el eje y arco verde cuando se cumple), decorativo y con `aria-hidden`; el porcentaje y el mínimo también están en texto.
- La gráfica de costo muestra todos los issues con costo, por número ascendente: el total en `#e3f6ff` con halo azul y relleno tenue, y la parte del Revisor en `#fbbf24` (las especificaciones no tienen punto en ella), con leyenda en texto. Lleva eje en USD y números de issue; su alto y los números visibles dependen de su ancho (container query, 560 px). Marca el issue más caro, con número y costo, y el último. Las donas muestran el costo por agente (con el total en el centro) y el avance (hechas, en proceso y detenidas). Las dos usan el componente `Dona`: segmentos separados con degradado, brillo y borde claro, dentro de un anillo exterior punteado; un solo valor cierra el anillo y, sin valores, queda la pista. Las donas son decorativas.
- La gráfica de costo se recorre con ratón, toque o flechas (recibe el foco; Escape cierra): una línea vertical marca el issue más cercano y un recuadro (`role="status"`) dice su nombre, total y parte del Revisor. Debajo, un desplegable tiene la tabla con todos los issues. Desde 1200 px, la lista de los 15 más recientes va en dos columnas.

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

- Cada estación y rama es una placa de vidrio con la esquina superior derecha cortada, en horizontal y en vertical: degradado de su color, filo claro arriba y trazos abajo. Con issues brilla más y lleva dos esquinas marcadas; vacía, se atenúa y no las lleva.
- La pista lleva un brillo y los enlaces a las ramas son discontinuos.
- En horizontal, las ramas van justo debajo de las fichas de Implementar y Aprobar (y = 285 como mínimo) y el dibujo termina 10 px después de lo último que se ve.
- Los núcleos de los agentes son hexágonos de vidrio y, si trabajan, llevan halo y anillo y lo dicen en texto.
- Las especificaciones llevan el borde punteado; las tareas, el borde continuo.
- El punto de corte está en 720 px: por debajo, la línea se apila en vertical; desde 720 px, va en horizontal.

## Animaciones

- **Latido del punto de «En vivo» (2 s):** el punto de la señal de la cabecera late en ciclos de 2 s mientras los datos son en vivo. Anima `transform` y `opacity`. Con `prefers-reduced-motion: reduce` queda fijo, sin animación, y el texto de la señal se sigue leyendo.
- **Halo del agente (2 s):** un núcleo que trabaja lleva un halo de su color que late alrededor, en ciclos de 2 s. Anima `transform` y `opacity`.
- **Luz de la pista (3 s):** mientras trabaja algún agente, una luz recorre la pista en el sentido de la línea (izquierda a derecha en horizontal, arriba abajo en vertical), en ciclos de 3 s. Anima solo `stroke-dashoffset`.
- **Escena del orquestador:** la esfera gira (140 s), el aura y el borde de la esfera laten (4 s), las partículas suben (3,6 s) y una luz recorre algunos circuitos (5 s); los rayos de los agentes activos llevan una luz que los recorre (1,8 s). Con `prefers-reduced-motion: reduce` no hay animaciones: `document.getAnimations()` queda vacío y los agentes activos se siguen leyendo en texto.
- **Halo del hexágono de vidrio (4 s):** en el orquestador, en «Agentes», en las cifras clave y en los núcleos de la línea, un hexágono activo lleva un halo intenso que late; uno inactivo, un halo tenue y fijo. Anima solo `opacity`; con `prefers-reduced-motion: reduce` queda fijo.
- **Desplazamiento de la ficha (600 ms):** cuando un refresco cambia un issue de estación, su ficha se desplaza desde la placa de la estación anterior hasta su nuevo sitio. Anima solo `transform`.
- **Fundido de la ficha (600 ms):** una ficha que no estaba antes aparece con un fundido. Lo mismo ocurre al entrar o salir de «Especificaciones en curso», sin desplazamiento. Anima solo `opacity`.
- No se animan el primer dibujo de un proyecto, la sustitución de los datos del índice por los primeros datos reales ni el cambio de proyecto.
- Todo va en CSS y solo se animan `transform`, `opacity` y `stroke-dashoffset`.
- **`prefers-reduced-motion: reduce`:** no se mueve nada. El halo queda fijo y visible, la pista no lleva luz y el texto «trabajando» se sigue leyendo. Las fichas cambian de sitio al instante y no hay fundido.

## Barras

- Las barras apiladas se hacen con HTML y CSS, sin animación, y son decorativas (`aria-hidden`): todo dato que muestran está también en texto a la vista.
- Un tramo por agente, en el orden Planificador, Implementador, Revisor, Otros, con el color del agente. Otros usa `#93a3c4`, el color de En cola (no el texto tenue de la paleta, `#9aabc9`).
- Las barras de costo, herramientas y delegación miden 10 px de alto, con brillo y extremo final redondeado, sobre una pista oscura con trama inclinada que ocupa todo el ancho. La trama va solo en la pista.
- Entre tramos hay 2 px de separación. Un tramo con valor mide 2 px o más; uno de 0 no se dibuja.
- Empiezan en cero y van en proporción: la barra más larga es la del valor mayor de las que se ven (100 %) y las demás miden su parte de él.
- Las cifras llevan la fuente de las cifras; el texto usa los colores de texto, nunca el color del agente.
