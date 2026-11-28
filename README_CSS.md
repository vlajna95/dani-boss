# CSS y Sass en el kit compartido 

Este documento explica cómo está organizado el CSS de `dani-boss` (el theme que comparten NarraTerra, Traumdschungel y Tetkino) y cómo funciona la compilación de Sass con Hugo — para agregar un color, un componente nuevo, o entender por qué algo se ve como se ve. 


## 1. De dónde viene esto 

El sitio arrancó con un solo archivo `assets/css/main.css` en CSS plano. Se convirtió a Sass (`.scss`) para poder usar variables/mapas, `@each`, anidamiento y un mixin en vez de repetir el mismo bloque de declaraciones seis veces — sin cambiar una sola regla visual: el CSS que le llega al navegador es, salvo reordenamiento, el mismo de antes. 


## 2. Estructura de archivos 

```
assets/css/
  main.scss         <- punto de entrada, solo @use — sin reglas propias
  _tokens.scss       <- $mapas de colores, $variables de radio, el mixin `card`
  _palette.scss       <- :root: los colores del sitio y la tipografía base (§8)
  _base.scss           <- reset, layout, header/nav, toc, tablas
  _shortcodes.scss    <- wrap / speak / admonition / details / tabs
  _exercises.scss      <- exercise (question/cloze/matching/ordering), h5p-embed, series-nav
  _lists.scss           <- share/downloads/tags/category-grid/post-list/tag-cloud
  _media.scss            <- song (Able Player), spotify, placeholder de medios
  _syntax.scss           <- resaltado de código (clases de Chroma) con la paleta
```

Los archivos que empiezan con `_` son **partials**: Sass no los compila como archivos independientes, solo existen para que `main.scss` (u otro partial) los traiga con `@use "nombre"` (sin el `_` ni la extensión). Si mañana hace falta un componente nuevo grande, el patrón es: crear `_lo-que-sea.scss` y agregar `@use "lo-que-sea";` en `main.scss`. 


## 3. Dos niveles de "variable", a propósito 

- **Variables Sass** (`$wrap-colors`, `$radius-md`...) — existen solo en tiempo de compilación. Sirven para generar CSS sin repetirlo (ver §4) y para el mixin `card`. No están disponibles en el navegador ni se pueden cambiar en runtime. 
- **CSS custom properties** (`--bg`, `--wrap-pink`, `--admonition-tip`...) — existen en el navegador, dentro de `:root` en `_palette.scss`. Son las que permiten que cada sitio tenga su propia paleta sin duplicar una sola regla: el resto del CSS usa `var(--nombre)` en vez del color final, así que basta con redefinir esas variables (§8) para que cambie el sitio entero. 

`_palette.scss` genera las custom properties de color **a partir de** los mapas Sass de `_tokens.scss`, así que un color nuevo se agrega en un solo lugar (§4) y aparece en los dos niveles solo. 


## 4. Mapas + `@each`: colores base y el shortcode `wrap` 

El shortcode `wrap` (`layouts/shortcodes/wrap.html`) **no tiene presets con nombre ni
genera clases**: sus dos parámetros, `color` (texto) y `bg` (fondo), aceptan
directamente cualquier valor de color CSS (`"#ffb3a3"`, `"peachpuff"`, `"rgb(...)"`) o
cualquier variable CSS (`"--mi-acento"` o `"var(--mi-acento)"`), aplicado en línea vía
`style="..."`. No hay ningún archivo que tocar acá para usar un color nuevo — se
escribe directo en el parámetro, en el post. 

Lo que sí sigue viviendo en `_tokens.scss` es un mapa de colores base, pensados y
comprobados en contraste contra el fondo oscuro del sitio (ver §8), expuestos como
variables CSS para quien los quiera usar por nombre en vez de escribir un hex a mano: 

```scss
$wrap-colors: (
  "pink": #ee8fb8,
  "green": #a3d977,
  "turquoise": #6fd8d0,
  "violet": #c9a0f0,
);
```

Ese mapa alimenta, vía `@each $name, $color in $wrap-colors` en `_base.scss`, las
variables `--wrap-pink`, `--wrap-green`, `--wrap-turquoise`, `--wrap-violet` — nada
más. `wrap.html` no las conoce ni las trata distinto de cualquier otra variable: son
simplemente **una de las variables CSS válidas** que `color`/`bg` aceptan: 

```md
{{</* wrap color="--wrap-green" */>}}texto con el verde del kit, contraste ya comprobado{{</* /wrap */>}}
```

Agregar una entrada nueva a este mapa (por ejemplo `"amber": #e0b34d`) agrega
`--wrap-amber` a `_base.scss` sin tocar ese archivo — pero, a diferencia de antes, es
un paso **opcional**: cualquiera puede usar `color="#e0b34d"` directo en un post sin
pasar por acá para nada. Vale la pena agregar una entrada solo cuando un color se va a
reutilizar seguido y conviene tenerlo ya comprobado en contraste, documentado en un
solo lugar. 

⚠️ **Ojo si escribís `color="pink"` (o `"green"`/`"turquoise"`/`"violet"`) a secas,
sin el prefijo `--wrap-`**: son también nombres de color CSS estándar, así que
`wrap.html` los toma como color libre (§ arriba), **no** como los tonos ajustados de
este mapa — y el verde estándar de CSS (`#008000`, oscuro) es casi invisible sobre el
`--bg` de este sitio (ver §8). Para el tono pensado para este fondo, hay que escribir
`--wrap-green`, no `green`. 

**Ojo con las comillas en las claves** del mapa: `"pink"`, `"green"` y `"violet"` son
también nombres de color válidos en Sass. Sin comillas, Sass los interpreta como el
color literal (no como texto) al interpolarlos con `#{$name}`, y tira un warning real
de Dart Sass ("You probably don't mean to use the color value..."). Con comillas, son
un string y punto — es el error real que salió la primera vez que se armó este
pipeline. 

`$admonition-colors` es un mapa distinto y funciona distinto: alimenta las clases
`.admonition--note/tip/warning/important` que sí sigue generando `_shortcodes.scss`,
porque `admonition` (a diferencia de `wrap`) solo acepta esos 4 tipos fijos — cada uno
trae también su propio texto e ícono vía `i18n`, no es un color suelto, así que no
tiene (ni necesita) un camino de "valor libre". 


## 5. El mixin `card` 

Cuatro componentes (`.toc`, `.admonition`, `.exercise`, `details.details-block`) comparten el mismo patrón visual: borde, radio, padding, margen, fondo. En vez de repetirlo, `_tokens.scss` define: 

```scss
@mixin card($radius: $radius-md, $border: 1px solid var(--border)) {
  border: $border;
  border-radius: $radius;
  padding: 0.75rem 1rem;
  margin: 1.5rem 0;
  background: var(--card-bg);
}
```

y cada componente hace `@include card;` (o `@include card($radius-sm);` si necesita un radio distinto, como `.admonition`). Cambiar el padding de "todas las cajas del sitio" es una sola línea acá, no cuatro búsquedas. 


## 6. Cómo compila Hugo el Sass 

En `layouts/partials/head.html`: 

```go-html-template
{{ $sassOpts := dict "transpiler" "dartsass" "targetPath" "css/main.css" "outputStyle" "compressed" }}
{{ with resources.Get "css/main.scss" | css.Sass $sassOpts }}
  {{ $css := . | fingerprint }}
  <link rel="stylesheet" href="{{ $css.RelPermalink }}">
{{ end }}
```

Paso a paso: 

1. `resources.Get "css/main.scss"` toma el archivo de entrada como recurso de Hugo. 
2. `css.Sass $sassOpts` lo compila. `transpiler: "dartsass"` fuerza Dart Sass (ver §7 — sin esto, en este entorno el resultado fue el archivo `.scss` sin procesar, sin ningún error). `outputStyle: "compressed"` minifica. `targetPath` fija el nombre de salida (si no se pone, Hugo genera uno derivado del path de entrada). 
3. `fingerprint` le agrega el hash SHA al nombre de archivo para cache-busting — igual que a los `.js` del sitio (ver `layouts/_default/baseof.html`). 
4. `{{ with ... }}` evita que, si por lo que sea la compilación no devuelve nada, se rompa el `<head>` con un `RelPermalink` sobre `nil`. 

Con esto, **todos los sitios de la familia** comparten el mismo CSS compilado desde el mismo Sass — no hay que tocar nada en `NarraTerra/`, `Traumdschungel/` ni `Tetkino/` para que un cambio acá se vea en los tres. Lo único que un sitio puede desviar para sí es la paleta, y con un solo archivo: ver §8. 


## 7. Requisito: Dart Sass tiene que estar instalado aparte 

**Tener Hugo Extended instalado NO alcanza en Windows.** `hugo v0.X.Y+extended` trae el soporte para *hablar* con Dart Sass, pero no lo trae embebido — necesita encontrar un Dart Sass real en el `PATH`. Sin eso, `css.Sass` no tira un error claro por defecto: si no se especifica `transpiler: "dartsass"` explícitamente, el resultado observado fue directamente el `.scss` sin compilar, servido tal cual (sin frenar el build). Recién al forzar `transpiler: "dartsass"` Hugo tira el error real: 

```
TOCSS-DART: failed to transform "/css/main.scss" ...
You need to install Dart Sass
```

Instalación en Debian/Windows: 

```sh
# Debian
sudo snap install dart-sass
# o el binario de https://github.com/sass/dart-sass/releases

# Windows
choco install sass
# o scoop install sass
```

Verificación: 

```sh
hugo env | grep sass
# github.com/sass/dart-sass/compiler="1.x.x"   <- tiene que aparecer esto
```


## 8. La paleta: un solo archivo, sobrescribible por sitio 

Todos los sitios tienen un único tema oscuro, **sin** `prefers-color-scheme` ni
interruptor manual: es la única paleta de cada sitio, a propósito. Lo que cambia de
un sitio a otro son los colores, y viven todos en `_palette.scss`: 

```scss
:root {
  --bg: #14261b;      /* verde bosque muy oscuro */
  --fg: #f5eedc;      /* crema claro */
  --muted: #adc2b1;   /* texto secundario, salvia clara */
  --accent: #dda63f;  /* dorado cálido: enlaces, botones activos */
  --border: #33513f;
  --card-bg: #1c3628; /* un punto más claro que --bg, para las "cajas" */
  /* ...más las variables --wrap-* y --admonition-* generadas desde los mapas */

  font-family: "Georgia", "Iowan Old Style", serif;
}
```

Esa es la paleta **por defecto del kit** (la que usan NarraTerra y Traumdschungel),
no un ejemplo. Como todo el resto del CSS usa `var(--algo)` y nunca un color fijo,
no hace falta ninguna regla adicional en ningún otro partial para que un componente
nuevo respete la paleta: basta con que use `var(--fg)`, `var(--accent)`, etc. 

### Darle a un sitio su propia paleta 

Un solo archivo, con la ruta exacta del que se quiere pisar: 

```
MiSitio/assets/css/_palette.scss
```

Hugo resuelve los `@use` de Sass contra el sistema de archivos virtual de
`assets/` — la unión del sitio y del theme, con el sitio teniendo prioridad — así
que el `@use "palette"` de `_base.scss` encuentra el del sitio y no el del theme.
Los sitios que no tengan el suyo siguen con la paleta de arriba, sin enterarse. 

Ejemplo real: `Tetkino/assets/css/_palette.scss` cambia el verde bosque por una
ciruela oscura y cálida, el dorado por albaricoque y el Georgia por una pila de
palo seco redondeada. Es lo **único** que ese sitio toca del CSS compartido — ni
una regla de layout ni de componentes duplicada. 

Dos cosas que un `_palette.scss` de sitio tiene que conservar: 

- `@use "tokens" as *;` arriba, y los dos bucles `@each` que generan `--wrap-*` y
  `--admonition-*` desde los mapas. Sin `--admonition-*`, las cajas de `admonition`
  se quedan sin color de borde. 
- Definir las seis variables base (`--bg`, `--fg`, `--muted`, `--accent`,
  `--border`, `--card-bg`). No hay valores de respaldo: lo que no definas, no
  existe. 

Además de pisarlas, un sitio puede **añadir** variables propias — `Tetkino` declara
`--tetkino-peach` y `--tetkino-lemon`, que no son presets de ningún shortcode sino
variables CSS como cualquier otra, usables por nombre desde un artículo:
`{{</* wrap color="--tetkino-peach" */>}}`. 

### El contraste no es opcional: WCAG 2.2 AAA

La familia entera apunta a **WCAG 2.2 AAA**. Para los colores, eso significa:

- **Texto: >= 7:1** (1.4.6) contra **cada** fondo real donde puede caer — `--bg` y
  `--card-bg` en todos los sitios, y en Worknotes además el panel de cristal sobre
  una estrella blanca (#282d40, el peor caso). Vale para `--fg`, `--muted`,
  `--accent`, los ocho colores de `$wrap-colors`/`$admonition-colors` y cualquier
  variable propia de un sitio (`--tetkino-peach`...). El texto atenuado con
  `opacity` cuenta con su color ya mezclado con el fondo: por eso el theme ya no
  atenúa nada que sea texto (el `#` de los títulos, la paginación deshabilitada).
- **Bordes que identifican un control: >= 3:1** (1.4.11). `--border` es decorativo
  (tarjetas, separadores) y puede ser tenue; los controles cuyo borde los dibuja
  (píldoras de etiquetas, botones de ordenar, la línea de las pestañas) usan
  `--muted`.
- **Foco: anillo de 3px en `--accent`** (2.4.13), definido una sola vez en
  `_base.scss` (`:focus-visible`). Un componente con fondo `--accent` tiene que
  pisar el color del anillo (ver `.follow__button`, `.skip-link`).
- **Lavados de color debajo de texto** (`.speakable.is-speaking`, el verso activo
  de `song`, `.chroma .hl`): como máximo 20% de `--accent`, o `--fg` encima baja
  de 7:1 en Tetkino.

Los ocho colores compartidos son mapas comunes a las tres paletas, así que se
aclararon (mismo tono, más luminosidad) hasta pasar 7:1 contra el peor de los seis
fondos de la familia: si cambiás uno, comprobalo contra todos, no solo contra el
de tu sitio. Valores actuales: el más justo de los compartidos es `tip`, 7.20:1
sobre la `--card-bg` del kit; `--fg`/`--muted`/`--accent` de cada paleta están en
la tabla del encabezado de su `_palette.scss`.

Sobre un fondo tan oscuro, lo que hace legible a un color es su **luminosidad, no
su tono** — un verde "correcto" en teoría puede resultar casi invisible sobre un
fondo que también es verde. Para subir un color a 7:1 sin cambiarle el carácter,
basta con aclararlo manteniendo el tono y la saturación (HSL).

Los colores libres de `wrap` (`color="#..."`) no los comprueba nadie más que quien
los escribe: misma regla, >= 7:1 contra `--bg` y `--card-bg`.

### Si alguna vez se quisiera un tema claro 

El sitio para hacerlo es el `_palette.scss` correspondiente: envolver la paleta
clara en un `@media (prefers-color-scheme: light) { :root { ... } }` que
sobrescriba estas mismas variables. Al estar todo en un archivo por sitio, se puede
hacer en uno solo sin tocar los demás. 


## 9. Agregar un componente nuevo 

1. Crear `assets/css/_mi-componente.scss`. 
2. `@use "tokens" as *;` arriba si necesita `$radius-*`, los mapas de color, o el mixin `card`. 
3. Agregar `@use "mi-componente";` en `main.scss`. 
4. Usar `var(--algo)` para cualquier color, nunca un hex fijo, así el modo oscuro lo cubre gratis. 
5. Accesibilidad (WCAG 2.2 AAA, ver §8): todo enlace o botón que no esté dentro de una frase de texto corrido lleva `@include target;` (44×44 px, 2.5.5); el foco ya lo pone `:focus-visible` global, no lo anules con `outline: none`; nada de `opacity` sobre texto; un borde que identifique un control, en `--muted`. 

No hace falta tocar `head.html` ni nada del pipeline: `main.scss` es el único punto que Hugo compila, y cualquier partial que se `@use`e desde ahí (directa o indirectamente) entra en el mismo archivo de salida. 
