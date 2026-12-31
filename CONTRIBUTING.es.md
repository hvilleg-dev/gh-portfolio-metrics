# Contribuir a gh-portfolio-metrics

[English](CONTRIBUTING.md) · **Español**

Gracias por ayudar. Los pull requests pequeños y enfocados son los más fáciles de revisar.

## Preparación

No hay nada que instalar: el proyecto no tiene dependencias.

```bash
git clone https://github.com/hvilleg-dev/gh-portfolio-metrics.git
cd gh-portfolio-metrics
npm test
node bin/gh-portfolio-metrics.js summary octocat
```

Necesitas Node.js 20 o superior.

## Cómo hacer cambios

1. Crea una rama: `git checkout -b feat/nueva-metrica`.
2. Agrega o actualiza pruebas en `tests/`. Usan el ejecutor `node:test` incluido en Node y un `fetch` falso, así que nunca llaman a GitHub.
3. Ejecuta `npm test`.
4. Usa [Conventional Commits](https://www.conventionalcommits.org/es/): `feat: agregar bytes por lenguaje`, `fix: manejar usuarios sin repos`.
5. Abre el pull request contra `master`. CI corre en Linux, Windows y macOS con Node.js 20, 22 y 24.

## Dónde está cada cosa

- `src/fetcher.js` lee los repositorios y el perfil desde la API de GitHub.
- `src/analyzer.js` los convierte en métricas.
- `src/report.js` escribe el informe markdown y el resumen de la terminal.
- `src/cli.js` es el comando y `src/action.js` la GitHub Action.

Por favor, mantén el proyecto sin dependencias de ejecución.
