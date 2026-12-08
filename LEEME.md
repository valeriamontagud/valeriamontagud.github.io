# Portfolio · La colección personal

## Cómo abrirlo
1. Abre esta carpeta en VS Code (**Archivo → Abrir carpeta…**).
2. Instala la extensión **Live Server** (de Ritwick Dey).
3. Haz clic derecho en `index.html` → **Open with Live Server**.

> Importante: si abres `index.html` con doble clic, la estantería no carga. El navegador bloquea la lectura de `datos/proyectos.json` desde un archivo suelto, así que siempre hay que abrirla con Live Server (o publicada en internet).

## Dónde se cambia cada cosa

| Quiero cambiar… | Archivo | Qué tocar |
|---|---|---|
| Títulos, descripciones u orden de la estantería | `datos/proyectos.json` | Cada bloque `{ }` es un objeto, en el mismo orden en que aparece en la balda |
| Qué proyecto abre una página | `datos/proyectos.json` | `"pagina": "proyectos/imagin.html"` o `null` si aún no tiene |
| Colores y tipografías generales | `css/estilos.css` | Variables al principio (`--papel`, `--choco`…) |
| Velocidad del giro, separación, movimiento de cámara | `js/estanteria.js` | Bloque `AJUSTES` al principio |
| Textos de la página de imagin | `proyectos/imagin.html` | Directamente en el HTML |
| Diseño de las páginas de proyecto | `css/proyecto.css` | |
| Lomos y tapas de los objetos | `media/texturas/` | Sustituye la imagen manteniendo el nombre y la proporción |
| Vídeos | `media/videos/` | Sustituye el archivo manteniendo el nombre |

## Estructura
```
index.html            la estantería 3D
proyectos/imagin.html página del proyecto Nº01
css/estilos.css       estilos comunes y de la estantería
css/proyecto.css      estilos de las páginas de proyecto (hoja de archivador)
js/estanteria.js      la escena 3D (Three.js)
js/vendor/            Three.js, copiado para no depender de otra web
datos/proyectos.json  los 9 proyectos
media/                texturas, imágenes y vídeos
```
