# Calidad — Análisis estático

## Herramienta

**ESLint** ejecutado vía `next lint`.

Configuración (`.eslintrc.json`): base `next/core-web-vitals` + reglas
adicionales para subir el estándar:

| Regla | Efecto |
|-------|--------|
| `eqeqeq: ["error","always"]` | Obliga `===` / `!==` (evita coerciones sutiles) |
| `prefer-const: error` | Variables no reasignadas deben ser `const` |
| `no-console: warn` | Marca `console.log` olvidados (permite `warn`/`error`) |
| `no-unused-vars: warn` | Detecta código muerto |

## Cómo ejecutar

```bash
npm run lint
```

## Resultado / métricas

Estado tras la corrección de hallazgos:

```
✔ 0 errores
⚠ 1 advertencia   (no-unused-vars en una firma de tipo — sin impacto funcional)
Archivos analizados: src/**/*.{ts,tsx}
```

### Hallazgos corregidos durante el desarrollo

| # | Archivo | Regla | Acción |
|---|---------|-------|--------|
| 1 | `src/app/api/productos/route.ts` | `eqeqeq` (2) | Reemplazado `== null` por chequeo explícito `=== null \|\| === undefined` |

> Captura sugerida para el PDF: salida de la terminal de `npm run lint` y, si se
> usa SonarQube/SonarCloud, el panel con Bugs / Code Smells / Coverage.

## (Opcional) SonarCloud

Si el docente exige SonarQube, la vía gratuita es **SonarCloud**:

1. [sonarcloud.io](https://sonarcloud.io) → login con GitHub → importar el repo.
2. Analysis Method: **GitHub Actions**.
3. Añadir `sonar-project.properties` con `sonar.projectKey` y `sonar.organization`.
4. El panel muestra Bugs, Vulnerabilities, Code Smells, Duplications y Coverage
   — pantallazo directo para el informe.
