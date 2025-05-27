# Configuración de Desarrollo - Hotel Booking Platform

Este documento describe la configuración del entorno de desarrollo y las herramientas utilizadas en el proyecto Hotel Booking Platform.

## Índice

- [Configuración de Desarrollo - Hotel Booking Platform](#configuración-de-desarrollo---hotel-booking-platform)
  - [Índice](#índice)
  - [Requisitos Previos](#requisitos-previos)
  - [Configuración Inicial](#configuración-inicial)
  - [Herramientas de Desarrollo](#herramientas-de-desarrollo)
    - [🔧 TypeScript](#-typescript)
    - [🎨 Biome (Linter y Formatter)](#-biome-linter-y-formatter)
    - [🧪 Vitest (Testing Framework)](#-vitest-testing-framework)
    - [🚀 Git Hooks con Husky](#-git-hooks-con-husky)
    - [📝 Lint-staged](#-lint-staged)
    - [✅ Commitlint](#-commitlint)
  - [Estructura del Proyecto](#estructura-del-proyecto)
  - [Scripts Disponibles](#scripts-disponibles)
  - [Flujo de Trabajo](#flujo-de-trabajo)
    - [1. Desarrollo](#1-desarrollo)
    - [2. Commit](#2-commit)
    - [3. Push y Pull Request](#3-push-y-pull-request)
  - [Próximos Pasos](#próximos-pasos)

## Requisitos Previos

- **Node.js**: Versión 22.x o superior
- **npm**: Gestor de paquetes recomendado
- **Git**: Control de versiones
- **VS Code**: Editor recomendado (con extensiones sugeridas)

## Configuración Inicial

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd hotel-booking-platform
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar hooks de Git**
   ```bash
   npm prepare
   ```

## Herramientas de Desarrollo

### 🔧 TypeScript

**Archivo de configuración**: `tsconfig.base.json`

- **Target**: ES2022
- **Module System**: NodeNext
- **Strict Mode**: Activado
- Configuración compartida para todos los paquetes del monorepo

### 🎨 Biome (Linter y Formatter)

**Archivo de configuración**: `biome.json`

- **Formatter**:
  - Estilo de indentación: Espacios (2 espacios)
  - Ancho de línea: 120 caracteres
  - Comillas: Dobles (`"`)
  
- **Linter**: Reglas recomendadas activadas
- **Organize Imports**: Activado para ordenar automáticamente las importaciones

**Comando para verificar código**:
```bash
npm run lint
```

**Comando para formatear código**:
```bash
npm format
```

### 🧪 Vitest (Testing Framework)

**Archivo de configuración**: `vitest.config.mjs`

- **Entorno**: Node.js
- **Globals**: Activado (no requiere importar `describe`, `it`, etc.)
- **Patrón de archivos**: `packages/**/*.spec.ts`
- **Coverage**: Reportes en texto, JSON y HTML

**Comandos de testing**:
```bash
# Ejecutar tests
npm test

# Generar reporte de cobertura
npm test:coverage
```

### 🚀 Git Hooks con Husky

**Directorio de configuración**: `.husky/`

- **Pre-commit**: Ejecuta lint-staged antes de cada commit
- Garantiza que el código cumple con los estándares antes de ser comprometido

### 📝 Lint-staged

**Archivo de configuración**: `.lintstagedrc.json`

- Ejecuta Biome en archivos staged (`*.{ts,tsx,js,jsx,json}`)
- Solo verifica los archivos modificados en el commit

### ✅ Commitlint

**Archivo de configuración**: `commitlint.config.mjs`

- Sigue la convención [Conventional Commits](https://www.conventionalcommits.org/)
- Formato de commits: `type(scope): description`

**Tipos de commit permitidos**:
- `feat`: Nueva funcionalidad
- `fix`: Corrección de bugs
- `docs`: Cambios en documentación
- `style`: Cambios de formato (no afectan funcionalidad)
- `refactor`: Refactorización de código
- `test`: Añadir o modificar tests
- `chore`: Tareas de mantenimiento

**Ejemplo de commit válido**:
```bash
git commit -m "feat(booking): add hotel search functionality"
```

## Estructura del Proyecto

```
hotel-booking-platform/
├── docs/                    # Documentación del proyecto
├── packages/               # Paquetes del monorepo
├── .husky/                # Git hooks
├── biome.json             # Configuración de Biome
├── commitlint.config.mjs  # Configuración de commitlint
├── tsconfig.base.json     # Configuración base de TypeScript
├── vitest.config.mjs      # Configuración de Vitest
└── .lintstagedrc.json     # Configuración de lint-staged
```

## Scripts Disponibles

Los scripts del proyecto se definen en el `package.json` principal:

```json
{
  "scripts": {
    "prepare": "husky",
    "format": "npm run format --workspaces --if-present",
    "lint": "npm run lint --workspaces --if-present",
    "test": "npm test --workspaces --if-present",
    "test:coverage": "npm test -- --coverage --workspaces --if-present",
    "build": "npm run build --workspaces --if-present"
  }
}
```

**Descripción de los scripts**:

- **`npm run prepare`**: Configura los hooks de Git con Husky (se ejecuta automáticamente después de `npm install`)
- **`npm run format`**: Ejecuta el formateo de código en todos los workspaces del monorepo
- **`npm run lint`**: Ejecuta el linter en todos los workspaces del monorepo
- **`npm test`**: Ejecuta los tests en todos los workspaces del monorepo
- **`npm run test:coverage`**: Ejecuta los tests con reporte de cobertura en todos los workspaces
- **`npm run build`**: Construye todos los paquetes del monorepo

**Nota**: Estos scripts utilizan la funcionalidad de workspaces de npm para ejecutar los comandos correspondientes en cada paquete del monorepo. El flag `--if-present` asegura que el comando solo se ejecute si el script existe en el workspace.

## Flujo de Trabajo

### 1. Desarrollo

1. Crear una nueva rama desde `main`
   ```bash
   git checkout -b feature/nombre-funcionalidad
   ```

2. Desarrollar la funcionalidad siguiendo las guías de arquitectura

3. Ejecutar tests localmente
   ```bash
   npm test
   ```

4. Verificar el código
   ```bash
   npm lint
   ```

### 2. Commit

1. Añadir archivos al staging
   ```bash
   git add .
   ```

2. Hacer commit (se ejecutará automáticamente el pre-commit hook)
   ```bash
   git commit -m "feat(scope): descripción del cambio"
   ```

3. Si el commit falla:
   - Por linting: Corregir los errores indicados
   - Por formato de mensaje: Seguir la convención de commits

### 3. Push y Pull Request

1. Subir los cambios
   ```bash
   git push origin feature/nombre-funcionalidad
   ```

2. Crear Pull Request hacia `main`

3. Esperar revisión de código y CI/CD

## Próximos Pasos

- [ ] Configurar CI/CD con GitHub Actions
- [ ] Añadir configuración de Docker
- [ ] Documentar arquitectura del proyecto
- [ ] Añadir guías de contribución

---

**Última actualización**: Mayo 2025