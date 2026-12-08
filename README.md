# Construcción y Reformas

Sitio web institucional de una empresa de construcción, reformas y acabados con atención en la región del ABCD y el litoral.

## Estructura

```
index.html        Página principal
css/styles.css    Estilos base (diseño adaptable a móviles)
css/effects.css   Animaciones, efectos y menú móvil
js/main.js        WhatsApp, menú, animaciones y cambio de idioma
js/i18n.js        Traducciones al portugués
img/              Logo, ilustración de portada e ícono de WhatsApp
```

## Configuración

Reemplazar el número de WhatsApp de ejemplo:

- En `js/main.js`, la constante `WA_NUMBER` (código de país + DDD + número, solo dígitos).
- En `index.html`, los textos que muestran `(11) 99999-9999`.

Revisar también las condiciones de pago (cuotas y tarjetas aceptadas) y el horario de atención.

## Idiomas

El menú tiene un selector ES / PT. Los textos en portugués están en `js/i18n.js`: cada clave es el texto original en español. Si cambias un texto en `index.html`, actualiza también su clave en ese archivo.

## Ver localmente

Abrir `index.html` en el navegador, o publicar la carpeta en cualquier hosting estático (por ejemplo GitHub Pages).
