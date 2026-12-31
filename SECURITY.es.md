# Seguridad

[English](SECURITY.md) · **Español**

Reporta los problemas de seguridad en privado con los [avisos de seguridad de GitHub](https://github.com/hvilleg-dev/gh-portfolio-metrics/security/advisories/new), no en issues públicos. Incluye el comando que usaste, qué pasó y tu versión de Node.js.

## Versiones con soporte

Los arreglos van en la versión más nueva. Actualiza a la última versión antes de reportar.

## Qué hace gh-portfolio-metrics con tus datos

- Solo lee datos públicos de la API REST de GitHub (`api.github.com`). Nunca escribe en GitHub.
- Tu token solo se envía a `api.github.com`, en la cabecera `Authorization`. Nunca se muestra ni se guarda.
- No tiene dependencias ni telemetría.
- Mejor usa `GITHUB_TOKEN` o `GH_TOKEN` que `--token`, para que el token no quede en el historial de tu terminal. Basta un token sin permisos.
