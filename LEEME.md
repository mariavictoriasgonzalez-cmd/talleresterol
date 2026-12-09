# Web de Talleres Terol

Web estática de 9 páginas, en HTML, CSS y JavaScript, sin dependencias. Se puede abrir con doble clic en `index.html` para verla en el ordenador. El formulario y el mapa solo funcionan cuando la web está publicada.

## Páginas
- `index.html`: Inicio
- `chapa-y-pintura.html`, `restauracion-de-clasicos.html`, `lunas-y-faros.html`: Servicios
- `seguros.html`: Seguros
- `trabajos.html`: Trabajos, con filtros
- `quienes-somos.html`: Quiénes somos (historia, el taller por dentro y opiniones)
- `preguntas-frecuentes.html`: Preguntas frecuentes
- `presupuesto.html`: Presupuesto con fotos (formulario). Después de enviar se muestra `gracias.html`.
- `aviso-legal.html`, `privacidad.html`, `cookies.html`: plantillas legales

## Cómo publicarla (recomendado: Netlify)
1. Crea una cuenta en netlify.com y arrastra esta carpeta a "Deploy manually".
2. Formulario: Netlify detecta solo el formulario `presupuesto` (`data-netlify="true"`). En Forms > Notifications, añade el email del taller para recibir cada petición con sus fotos. El plan gratuito incluye 100 envíos al mes. Las fotos del móvil se reducen solas antes de enviarse, para no pasar el límite de tamaño de cada envío.
3. Dominio: en Domain management, añade `talleresterol.es` y `www.talleresterol.es`. Cambia los DNS en el proveedor del dominio según indique Netlify. El HTTPS se activa solo.
4. Google: da de alta la web en Search Console y envía `sitemap.xml`. Pon el enlace en la ficha de Google Maps.

Si se publica en otro alojamiento que no sea Netlify, el formulario necesita otro servicio (por ejemplo Formspree o un PHP del hosting): cambia `action` en `presupuesto.html`.

## Pendiente de completar (todo lo que va [entre corchetes])
- Opiniones de Google (Inicio): hechas (4,9 con 46 reseñas en diciembre de 2026). Actualizar la nota y el número de vez en cuando.
- Plazos de reparación y de respuesta al presupuesto, plazo de garantía y zona de recogida a domicilio.
- Fotos que faltan: cabina de pintura, lunas y faros, otros clásicos.
- Textos legales: NIF y datos registrales. Conviene que los revise su asesoría.
- Confirmar que el móvil 633 753 221 tiene WhatsApp (botón flotante y cabecera).

## Estructura
- Menú: Servicios (desplegable con las tres páginas de servicio), Seguros, Trabajos, Quiénes somos, Contacto y Presupuesto con fotos. Preguntas frecuentes está en el pie y en los bloques de enlaces.
- Pie de todas las páginas con enlaces a toda la web.
- En el móvil, barra fija abajo con Llamar, WhatsApp y Presupuesto.
- Las opiniones de Google se muestran en la portada (justo después de los servicios) y en Quiénes somos. Para cambiarlas, edita los bloques `opiniones-destacadas` de `index.html` y `quienes-somos.html`.
- Quiénes somos lleva un comentario en el HTML con lo que falta: fundador, si es negocio familiar, quién lo lleva hoy y foto del equipo.

## Cabeceras de las páginas interiores
- Chapa y pintura y Quiénes somos: foto a todo lo ancho (`cabecera-foto`).
- Seguros: cabecera roja (`cabecera-roja`) y cinta de logos en movimiento (`img/aseguradoras-tira.jpg`).
- Restauración de clásicos: antes y después para arrastrar en la cabecera.
- Lunas y faros: ilustración de un faro, a la espera de fotos reales.
- Chapa y pintura incluye también «Así reparamos un coche» (la misma pieza animada de Inicio).

## Movimiento y fotos
- Portada: tres fotos de fondo que se cambian cada 6 segundos con un zoom lento (taller, clásico restaurado y fachada). Para cambiarlas, edita el bloque `portada__fotos` de `index.html` y los textos de los botones `portada__puntos`.
- Bajo el titular, la frase «Reparamos…» va rotando. Las palabras están en el bloque `rota` de `index.html`.
- Las cifras con `data-contar` cuentan desde 0 al aparecer en pantalla.
- La franja azul es una cinta que se mueve (se para al pasar el ratón).
- «El taller en marcha» (Inicio, sección `taller-vivo`): dos coches reales reparados paso a paso (Así llegó, Diagnóstico/Desmontaje, Reparado/Restaurado y Entrega). Cada paso cambia con zoom de cámara, un círculo que se abre desde el daño y, al final, un panel claro que barre desde la derecha. Los textos, fotos, focos y fichas de cada coche están en la lista `COCHES` de `js/main.js`. Para añadir otro coche, se añade un bloque a esa lista y un botón en `tv-coches`.
- Las fotos del golpe frontal están separadas en `img/golpe-antes.jpg` y `img/golpe-despues.jpg`.
- Todas las fotos de la web se amplían a pantalla completa al pulsarlas, con flechas, teclado y deslizar el dedo en el móvil. No hay que hacer nada para que una foto nueva se pueda ampliar.
- Los bloques aparecen suavemente al hacer scroll.
- Quien tenga activado «reducir movimiento» en su dispositivo ve la web quieta.

## Fotos que conviene cambiar
`reparacion.jpg` (solo 259 px de ancho) y `bancada.jpg` (516 px) vienen de la web antigua y se ven pequeñas. Basta con sustituirlas en `img/` con el mismo nombre (y su versión `-800`).

## Notas técnicas
- Versión del CSS y del JS: cada página los carga con `?v=número`. Al cambiar `css/styles.css` o `js/main.js`, sube ese número en todas las páginas (buscar y reemplazar) para que los navegadores no usen la versión guardada en caché.
- Las tipografías (Oswald, Inter, JetBrains Mono) se cargan de Google Fonts. Para cumplir mejor con el RGPD se pueden alojar en la propia web.
- `canonical`, `og:` y `sitemap.xml` usan `https://www.talleresterol.es`. Si el dominio final es otro, búscalo y cámbialo.
- Datos estructurados (Google): AutoBodyShop en Inicio y FAQPage en Preguntas.
- Accesibilidad: menú para móvil, textos alternativos en las fotos, y respeta "reducir movimiento" del sistema.

## Fase 2 (propuesta, no incluida)
Avisos automáticos por WhatsApp o SMS: "tu coche está listo", recordatorio de recogida y petición de reseña en Google.
