# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Estudiantes, docentes y comunidad de la Licenciatura en Ciencias de la Computación (LCC) de la Universidad de Sonora (UNISON) que consultan, publican y debaten sobre programación, materias, proyectos y temas generales desde navegador de escritorio y móvil.

## Product Purpose

LCC-chan es un foro abierto por comunidades temáticas (`r/subforo`) donde cualquier participante puede crear subforos, publicar hilos con texto, código e imágenes, votar (`like` / `dislike`) y responder con comentarios permanentes sin necesidad de registro de cuenta ni contraseña.

## Positioning

Participación abierta e inmediata por alias (`u/autor`) conectada en tiempo real a la API REST del servidor académico (`https://157.245.161.37/api`), combinando la organización por subforos con perfiles de historial de autor en 1 clic (`#/u/:author`).

## Operating Context

Uso cotidiano en sesiones de estudio, laboratorio y móvil: lectura rápida de hilos, comparación de fragmentos de código, subida de capturas o fotografías mediante arrastrar y soltar (Drag & Drop), filtrado por fecha/multimedia/votos y navegación rápida entre comunidades.

## Capabilities and Constraints

- Cumplimiento estricto de los 13 endpoints del contrato API REST (`GET/POST /subforums`, `GET/PATCH /subforums/:name`, `GET/POST /subforums/:name/posts`, `GET/PATCH/DELETE /subforums/:name/posts/:postId`, `POST .../like`, `POST .../dislike`, `GET/POST .../comments`).
- Orden de visualización obligatorio dentro de cada publicación: 1° `title`, 2° `content`, 3° `imageUrl` (si existe).
- Los subforos y los comentarios son permanentes; solo las publicaciones individuales admiten `DELETE` (`204 No Content`).

## Brand Commitments

- Identidad vinculada a **LCC (`https://cc.unison.mx/`)** y **Universidad de Sonora (`https://www.unison.mx/`)** con sus emblemas oficiales en `public/lcc-logo.png` y `public/unison-logo.png`.
- **Directriz explícita del usuario:** No copiar el diseño de Reddit literalmente; tomar únicamente ideas y detalles funcionales útiles (como la simplicidad de lectura y acciones claras), manteniendo una interfaz limpia, sin sobrecarga de elementos ni abuso de sombras, y ofreciendo **varias opciones de diseño distintas entre sí** (que cambien de verdad la estructura y personalidad visual) para poder compararlas e iterar hasta elegir el diseño definitivo.

## Evidence on Hand

- Emblema oficial LCC: `public/lcc-logo.png`
- Escudo oficial UNISON: `public/unison-logo.png`
- API activa en producción: `https://157.245.161.37/api`

## Product Principles

1. **Claridad sin sobrecarga:** Mostrar solo la información necesaria para leer y participar en el foro sin saturar la pantalla con cajas innecesarias.
2. **Identidad propia (no clon de Reddit):** Tomar la fluidez de lectura de los foros modernos pero con una composición, tipografía y estructura distintivas para LCC-chan.
3. **Iteración visual en vivo:** Permitir explorar y alternar entre propuestas de diseño verdaderamente distintas entre sí para refinar el estilo final.
