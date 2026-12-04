# Guía de publicación de Storm Studios Learning

El sitio público corre en Cloudflare Workers con OpenNext. El Worker `storm-studios` usa el plan de pago y atiende `www.stormstudios.com.mx`. El dominio sin `www` redirige al canónico. Los dominios del Worker están declarados en [wrangler.jsonc](wrangler.jsonc).

## Publicar cambios

1. Abre un PR hacia `main` en [luisca66/StormStudios](https://github.com/luisca66/StormStudios).
2. Espera a que pasen `verify`, `security` y `firestore` en [el workflow de calidad](.github/workflows/quality.yml). `verify` también comprueba el bundle de OpenNext.
3. Con el visto bueno de Luis, integra el PR. Cloudflare Workers Builds compila y despliega `main`.
4. Confirma que **Workers Builds: storm-studios** terminó correctamente para el commit integrado. Abre la ruta modificada en [el sitio público](https://www.stormstudios.com.mx) y comprueba el cambio.

## Diagnosticar un despliegue

- Revisa el check de Workers Builds del commit o el historial del Worker `storm-studios` en el panel de Cloudflare. Desde el repositorio, `npx wrangler deployments status --name storm-studios` muestra la versión activa.
- Para revisar errores en ejecución, abre **Observability** en el Worker o usa `npx wrangler tail storm-studios`. Si una publicación debe revertirse, identifica primero la última versión correcta en el historial de despliegues de Cloudflare.
- Para validar un cambio del Worker en local, usa `npm run cf:preview`. El comando `npm run cf:deploy` queda como vía manual para un despliegue autorizado. Compila y comprueba que el bundle público excluya el modo autor del secuenciador.

## Secretos y configuración

Configura `RESEND_API_KEY` como secreto del Worker desde Cloudflare. El formulario de contacto usa esta clave para entregar mensajes a `info@stormstudios.com.mx`. Mantén las claves fuera de Git y de cualquier variable `NEXT_PUBLIC_`.

Para publicar código usa el flujo del PR. Los cambios al DNS o al correo se gestionan aparte.
