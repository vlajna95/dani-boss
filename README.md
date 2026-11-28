# dani-boss

Theme de Hugo compartido por los sitios de DaniLoquium (NarraTerra,
Traumdschungel, Tetkino, Worknotes y Dani-seny): plantillas, shortcodes, CSS/Sass,
JS e i18n (ca, de, en, es, sr). Oscuro, sin interruptor de tema, pensado para
WCAG 2.2 AAA.

- CSS/Sass, paletas y contraste: [`README_CSS.md`](README_CSS.md)
- Parámetros de los shortcodes y guía para un sitio nuevo: `README.md` y
  `GUIA_NUEVO_SITIO.md` de la carpeta `F:\dev\Hugo` (fuera de este repositorio).

## Requisitos

- Hugo **extended** (probado con 0.165.0).
- **Dart Sass** en el `PATH` (`sass --version`): `layouts/partials/head.html`
  compila `assets/css/main.scss` con `transpiler = "dartsass"`, que Hugo no trae
  incorporado. En Windows: `choco install sass` o `winget install DartSass`; en
  GitHub Actions: `sudo snap install dart-sass`.

## Cómo lo usa un sitio

**Carpeta compartida** (los sitios de `F:\dev\Hugo`):

```toml
theme = ["dani-boss"]
themesDir = "../themes"
```

**Submódulo de Git** (un sitio con repositorio propio, como Dani-seny):

```
git submodule add https://github.com/vlajna95/dani-boss themes/dani-boss
```

```toml
theme = "dani-boss"
```

Para traer los cambios nuevos del theme a un sitio con submódulo:
`git submodule update --remote themes/dani-boss`, y commit del sitio.

## Parámetros opcionales del sitio (`[params]`)

| Parámetro | Qué hace |
| --- | --- |
| `description` | Descripción del sitio (`<meta name="description">`) |
| `subtitle` | Subtítulo debajo del nombre del sitio, en la cabecera |
| `categoriesMenu` | Texto del botón del desplegable de categorías |
| `reading_speed` | Palabras por minuto para el tiempo de lectura (212 por defecto) |
| `whatsappChannel`, `whatsappChannelImage` | Recuadro «Seguir en WhatsApp» de la portada |
| `homeSections` | Lista de secciones cuyos artículos salen en la portada (p. ej. `["ressenyes"]`). Sin él, todas las páginas, también las sueltas como «Sobre mí» |
| `navRSS` | `true` añade un enlace «RSS» al final del menú principal |

El menú principal muestra siempre las secciones de primer nivel y el desplegable
de categorías (y de series, si hay). Lo que no es una sección — una página suelta
o el índice de etiquetas — se añade con `[[menus.main]]` y `pageRef`:

```toml
[[menus.main]]
  name = "Sobre mí"
  pageRef = "/sobre-mi"
  weight = 10
```

## Puntos de extensión

Sin copiar ninguna plantilla entera, un sitio puede crear estos archivos con la
misma ruta; Hugo usa siempre el del sitio antes que el del theme (aquí están
vacíos):

| Archivo del sitio | Dónde aparece |
| --- | --- |
| `layouts/partials/hooks/post-list-meta.html` | En cada elemento de las listas de artículos (portada, secciones, términos), después de la fecha. Recibe la página del artículo |
| `layouts/partials/hooks/post-before-content.html` | En el artículo, entre la cabecera (y el índice) y el texto. Recibe la página |
| `assets/css/_palette.scss` | Los colores y la tipografía del sitio (README_CSS.md §8) |
| `assets/css/_custom.scss` | Reglas CSS propias del sitio; se cargan las últimas |

Para los títulos de las páginas de taxonomía (por ejemplo, que `/tags/` se llame
«Etiquetes» y no «Tags»), el sitio crea `content/tags/_index.md` con su `title`.
