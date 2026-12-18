# Castor Ski Lodge — propuesta de rediseño

Sitio estático en tres idiomas (es / pt / en), pensado primero para celular.
Sin dependencias: se genera con Node y se sirve como archivos planos.

## Ver el sitio

```bash
cd castor-ski-lodge
node build.mjs                      # genera dist/ (25 páginas)
python3 -m http.server 8765 -d dist # o cualquier servidor estático
# abrir http://localhost:8765/
```

`dist/` ya está generado en el repositorio, así que también se puede subir tal cual
a cualquier hosting estático.

### Vista previa en un solo archivo

```bash
node tools/preview.mjs            # escribe preview.html (~4 MB)
```

Empaqueta las 25 páginas, los estilos, las fuentes y las fotos en un único HTML que se abre
con doble clic, sin servidor. Sirve para revisar o mandar la propuesta; no reemplaza a `dist/`.

## Estructura

| Ruta | Qué es |
| --- | --- |
| `build.mjs` | Generador: plantillas de página, SEO, sitemap, robots |
| `content/es.mjs`, `pt.mjs`, `en.mjs` | Todos los textos, por idioma |
| `content/terminos.es.txt` | Términos y condiciones (texto del sitio actual) |
| `content/images.json` | Manifiesto de fotos (lo escribe `tools/images.py`) |
| `src/styles.css`, `src/app.js` | Estilos e interacciones |
| `tools/images.py` | Convierte las fotos originales a WebP en varios anchos |
| `tools/preview.mjs` | Empaqueta `dist/` en un solo HTML para revisar sin servidor |
| `dist/` | Sitio generado |

## Configuración (`CONFIG` en `build.mjs`)

| Campo | Para qué |
| --- | --- |
| `draft` | `true` marca todo como `noindex` y bloquea robots. Pasar a `false` al publicar. |
| `siteUrl` | Dominio final, usado en canonical, hreflang, Open Graph y sitemap. |
| `email` | Destino de las solicitudes de reserva. |
| `instagram`, `whatsapp` | Vacíos a propósito: completar con los datos reales y aparecen en el pie. |
| `facebook`, `cerro`, `geo` | Enlaces y coordenadas. |

## Pendientes antes de publicar

- **Fotos**: vienen del sitio actual del lodge. Confirmar los derechos de uso o reemplazarlas
  (`python3 tools/images.py <carpeta_con_originales>`).
- **Logo**: el encabezado usa un logotipo tipográfico provisorio, no el oficial.
- **Reservas**: el formulario arma un e-mail a reservas con la solicitud. No consulta
  disponibilidad real ni cobra; para eso hay que conectar un motor de reservas.
- **Teléfono, WhatsApp, Instagram**: no figuran porque no hay datos confirmados.
- **Política de privacidad**: no existe en el sitio actual, falta redactarla.
- **Términos**: solo en español.
