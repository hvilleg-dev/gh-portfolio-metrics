# gh-portfolio-metrics

[English](README.md) · **Español**

> Estrellas, forks, lenguajes, licencias y actividad reciente de los repositorios públicos de cualquier usuario de GitHub, en un informe markdown o un resumen rápido en la terminal. Comando (CLI) y GitHub Action, sin dependencias.

[![CI](https://github.com/hvilleg-dev/gh-portfolio-metrics/actions/workflows/ci.yml/badge.svg)](https://github.com/hvilleg-dev/gh-portfolio-metrics/actions/workflows/ci.yml)
[![CodeQL](https://github.com/hvilleg-dev/gh-portfolio-metrics/actions/workflows/codeql.yml/badge.svg)](https://github.com/hvilleg-dev/gh-portfolio-metrics/actions/workflows/codeql.yml)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-blue.svg)](LICENSE)
![Node.js 20+](https://img.shields.io/badge/node-%3E%3D20-blue.svg)
![Dependencias: 0](https://img.shields.io/badge/dependencias-0-brightgreen.svg)

<p align="center">
  <img src="docs/summary-octocat.svg" alt="Terminal con gh-portfolio-metrics summary octocat: 6 repositorios públicos, 22,806 estrellas, 172,277 forks, el más popular es Spoon-Knife" width="760">
</p>

<sub>Números reales de <code>@octocat</code> tomados de la API de GitHub el 31 de diciembre de 2026.</sub>

## Qué hace

Quieres ver de un vistazo cómo se ve tu trabajo público: qué repositorios reciben estrellas, qué lenguajes usas más, qué tocaste este mes. GitHub lo muestra repartido en muchas páginas. `gh-portfolio-metrics` lee todos los repositorios públicos de un usuario desde la API de GitHub y los junta en un informe que puedes pegar en un README, en tu perfil o en tu portafolio.

<p align="center">
  <img src="docs/how-it-works.svg" alt="Cómo funciona: usuario de GitHub, API REST de GitHub, métricas, y luego un informe markdown o un resumen" width="760">
</p>

- **Datos reales:** cada número viene de la API REST de GitHub, leyendo todas las páginas.
- **Sin forks** por defecto, para que los números muestren tu propio trabajo (`--include-forks` para contarlos).
- **Tres salidas:** informe markdown, resumen corto en la terminal o JSON para tus propios scripts.
- **GitHub Action:** actualiza el informe cada semana y guárdalo en el repositorio de tu perfil.
- **Sin dependencias:** solo Node.js 20 o superior.

## Inicio rápido

Pruébalo sin instalar nada:

```bash
npx github:hvilleg-dev/gh-portfolio-metrics summary octocat
```

Guarda un informe markdown completo en un archivo:

```bash
npx github:hvilleg-dev/gh-portfolio-metrics report tu-usuario -o PORTAFOLIO.md
```

> La versión de npm (1.0.0) es la antigua y no funciona. Hasta la próxima versión en npm, úsalo desde GitHub como arriba.

El token es opcional. Sin token, GitHub permite 60 consultas por hora, suficiente para varias ejecuciones. Para tener más, usa un token sin permisos:

```bash
export GITHUB_TOKEN=tu-token   # PowerShell: $env:GITHUB_TOKEN = "tu-token"
```

## Comandos

| Comando | Qué obtienes |
|---|---|
| `report <usuario>` | Informe markdown: resumen, repositorios principales, lenguajes, licencias, temas y actividad reciente |
| `summary <usuario>` | Los números clave en la terminal |

| Opción | Significado |
|---|---|
| `-o, --output <archivo>` | Guardar en un archivo en vez de mostrar en la terminal |
| `--json` | Mostrar las métricas en JSON |
| `--include-forks` | Contar también los forks |
| `--token <token>` | Token de GitHub (mejor usa `GITHUB_TOKEN` o `GH_TOKEN`) |
| `-h, --help` / `-v, --version` | Ayuda y versión |

Códigos de salida: `0` todo bien, `1` error de GitHub (usuario inexistente, límite de consultas, token inválido), `2` uso incorrecto.

El informe sale en inglés, para que sirva en cualquier README.

## GitHub Action

Mantén un informe al día en el repositorio de tu perfil:

```yaml
name: Métricas del portafolio
on:
  schedule:
    - cron: '0 6 * * 1'   # cada lunes
  workflow_dispatch:

permissions:
  contents: write

jobs:
  metrics:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: hvilleg-dev/gh-portfolio-metrics@master
        id: metrics
        with:
          username: ${{ github.repository_owner }}
          output-file: PORTFOLIO_METRICS.md
      - run: echo "Estrellas: ${{ steps.metrics.outputs.total-stars }}"
      - name: Guardar el informe
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add PORTFOLIO_METRICS.md
          git commit -m "docs: actualizar métricas del portafolio" || echo "Sin cambios"
          git push
```

El informe también aparece en la página de resumen de la ejecución.

| Entrada | Por defecto | Significado |
|---|---|---|
| `username` | dueño del repositorio | Usuario a analizar |
| `github-token` | token del workflow | Token para la API de GitHub |
| `output-file` | `PORTFOLIO_METRICS.md` | Dónde guardar el informe |
| `include-forks` | `false` | Contar también los forks |

Salidas: `repo-count`, `total-stars`, `total-forks`, `report-file`, `metrics` (JSON) y `report` (markdown).

## Desde código

Instálalo desde GitHub (`npm install github:hvilleg-dev/gh-portfolio-metrics`) y luego:

```js
const { getPortfolioMetrics, formatMarkdown } = require('gh-portfolio-metrics');

const { username, user, metrics } = await getPortfolioMetrics('octocat', { token: process.env.GITHUB_TOKEN });
console.log(metrics.totalStars);
console.log(formatMarkdown(username, metrics, { user }));
```

## Si usabas la 1.0.0

La versión 1.0.0 mostraba números fijos de ejemplo y al paquete le faltaba el comando. La versión 2 lee datos reales. Ahora el usuario es el argumento: `report <usuario>` reemplaza a `collect <token> --username <usuario>`. La forma antigua sigue funcionando por ahora y muestra un aviso. El token va en `GITHUB_TOKEN`. Se quitó el conteo de "issues cerrados" porque nunca fue real.

## Contribuir

Ideas y arreglos son bienvenidos. Mira [CONTRIBUTING.es.md](CONTRIBUTING.es.md), el [código de conducta](CODE_OF_CONDUCT.es.md) y la [política de seguridad](SECURITY.es.md).

## Licencia

[MIT](LICENSE) © Harold Villegas
