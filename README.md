# Para Luciana

Pagina web de una sola pieza (HTML, CSS y JS puro, sin dependencias de build).

## Estructura

```
index.html      estructura de las 3 secciones
style.css       diseño y tokens de color/tipografia
script.js       animaciones, particulas, tarjetas
assets/audio/   aqui va la cancion de fondo
```

## Personalizar

1. **Musica**: copia tu archivo de audio y renombralo a `musica.mp3` dentro de
   `assets/audio/`. Si no agregas archivo, la pagina funciona igual, solo sin sonido.
2. **Las 9 dedicatorias**: abre `script.js`, busca el arreglo `DEDICATORIAS`
   al inicio del archivo y reemplaza cada frase por la tuya (deben ser 9).
3. **Nombre e inicial**: si algo cambia, las variables `NOMBRE` e
   `INICIAL_CORRECTA` estan justo arriba de `DEDICATORIAS`.

## Ver la pagina

Ahora todo es HTML, CSS y JS puro (sin librerias externas ni modulos), asi
que podes abrir `index.html` con doble clic y va a funcionar, corazon
incluido. Lo unico que sigue recomendado es subirlo a un hosting gratuito,
porque Safari en iPhone bloquea el autoplay de audio en archivos locales:

- **Netlify Drop**: arrastra la carpeta completa en https://app.netlify.com/drop
- **GitHub Pages**: sube los archivos a un repositorio y activa Pages

Cualquiera de las dos te da un link que podes enviarle directo por chat.

## Notas tecnicas

- Sin frameworks ni librerias externas. El corazon "3D" se dibuja con Canvas
  2D puro: las partículas se ubican en un espacio de coordenadas propio y se
  proyectan a la pantalla con una perspectiva simple hecha a mano, asi que
  funciona en cualquier navegador sin depender de WebGL.
- Las particulas caen desde la letra L, se juntan en un monton, se levantan
  girando y forman el corazon rojo; despues alternan en bucle infinito entre
  el corazon y "Luciana", con las mismas particulas. Abajo queda siempre un
  charco de particulas propio, que no participa del bucle.
- Se puede arrastrar con el mouse o el dedo para girar el corazon.
- El render se pausa automaticamente cuando esa sección no está en pantalla,
  para que las tarjetas del final se sientan livianas y fluidas.
- Probado con foco en el viewport de iPhone 14 (390 x 844), pero es responsive
  para cualquier tamaño de pantalla, con ajustes especificos para desktop.
- Respeta `prefers-reduced-motion`: si el sistema del usuario pide menos
  animacion, las secuencias se reducen automaticamente.
