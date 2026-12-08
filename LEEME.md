# Web de Talleres Terol

Web estática de 8 páginas, en HTML, CSS y JavaScript, sin dependencias. Se puede abrir con doble clic en `index.html` para verla en el ordenador. El formulario y el mapa solo funcionan cuando la web está publicada.

## Páginas
- `index.html`: Inicio
- `chapa-y-pintura.html`, `restauracion-de-clasicos.html`, `lunas-y-faros.html`: Servicios
- `seguros.html`: Seguros
- `trabajos.html`: Trabajos, con filtros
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
- Opiniones de Google (Inicio): copiar 3 reseñas reales, con la nota media y el número de reseñas.
- Plazos de reparación y de respuesta al presupuesto, plazo de garantía y zona de recogida a domicilio.
- Logos de las aseguradoras (Seguros).
- Fotos que faltan: cabina de pintura, lunas y faros, otros clásicos.
- Textos legales: NIF y datos registrales. Conviene que los revise su asesoría.
- Confirmar que el móvil 633 753 221 tiene WhatsApp (botón flotante y cabecera).

## Fotos que conviene cambiar
`reparacion.jpg` (solo 259 px de ancho) y `bancada.jpg` (516 px) vienen de la web antigua y se ven pequeñas. Basta con sustituirlas en `img/` con el mismo nombre (y su versión `-800`).

## Notas técnicas
- Las tipografías (Oswald, Inter, JetBrains Mono) se cargan de Google Fonts. Para cumplir mejor con el RGPD se pueden alojar en la propia web.
- `canonical`, `og:` y `sitemap.xml` usan `https://www.talleresterol.es`. Si el dominio final es otro, búscalo y cámbialo.
- Datos estructurados (Google): AutoBodyShop en Inicio y FAQPage en Preguntas.
- Accesibilidad: menú para móvil, textos alternativos en las fotos, y respeta "reducir movimiento" del sistema.

## Fase 2 (propuesta, no incluida)
Avisos automáticos por WhatsApp o SMS: "tu coche está listo", recordatorio de recogida y petición de reseña en Google.
