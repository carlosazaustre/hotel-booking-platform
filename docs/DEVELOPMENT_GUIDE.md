# Guía de Desarrollo - Hotel Booking Platform

Esta guía detalla el entorno de desarrollo, herramientas y flujos de trabajo para contribuir al proyecto.

## Tabla de Contenidos

1. [Entorno de Desarrollo](#entorno-de-desarrollo)
2. [Configuración Inicial](#configuración-inicial)
3. [Herramientas y Configuración](#herramientas-y-configuración)
4. [Flujo de Desarrollo](#flujo-de-desarrollo)
5. [Guías de Código](#guías-de-código)
6. [Testing](#testing)
7. [Debugging](#debugging)
8. [Gestión de Versiones y Changelog](#gestión-de-versiones-y-changelog)

## Entorno de Desarrollo

### Requisitos del Sistema

- **Node.js**: v22.x o superior
- **npm**: v10.x o superior
- **MongoDB**: v7.x (local o MongoDB Atlas)
- **Git**: v2.x o superior

### Herramientas Recomendadas

- **IDE**: Visual Studio Code
- **Extensiones VS Code**:
  - Biome (formateo y linting)
  - GitLens
  - Conventional Commits

## Configuración Inicial

### 1. Clonar y Configurar

```bash
# Clonar repositorio
git clone <repository-url>
cd hotel-booking-platform

# Instalar dependencias
npm install

# Copiar configuración de ejemplo
cp .env.example .env

# Configurar base de datos local
# Editar .env con tus credenciales de MongoDB
```

### 2. Variables de Entorno

```env
# Base de datos
MONGODB_URI=mongodb://localhost:27017/hotel-booking

# Autenticación (Clerk)
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Pagos (Stripe)
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...

# API
API_PORT=3000
API_HOST=localhost
```

### 3. Base de Datos

```bash
# Opción 1: MongoDB local
brew install mongodb-community
brew services start mongodb-community

# Opción 2: Docker
docker run -d -p 27017:27017 --name mongodb mongo:7

# Verificar conexión
mongosh mongodb://localhost:27017
```

## Herramientas y Configuración

### TypeScript

Configuración estricta para máxima seguridad de tipos:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true
  }
}
```

### Biome

Formateo y linting unificado:

```bash
# Verificar código
npm run lint

# Formatear código
npm run format

# Verificar un archivo específico
npx biome check src/users/domain/User.ts
```

### Git Hooks

Pre-commit hooks automáticos con Husky:
- Linting de archivos staged
- Verificación de formato de commits
- Ejecución de tests relacionados

## Flujo de Desarrollo

### 1. Crear Feature Branch

```bash
# Desde main actualizado
git checkout main
git pull origin main
git checkout -b feat/user-story-123
```

### 2. Desarrollo TDD

```bash
# 1. Escribir test
npm test -- --watch src/users/domain/User.spec.ts

# 2. Implementar hasta que pase
# 3. Refactorizar
```

### 3. Commits Semánticos

```bash
# Usar commitizen para commits interactivos
npm run commit

# O manualmente siguiendo convención
git commit -m "feat(booking): add availability check"
git commit -m "fix(users): validate email format"
git commit -m "test(rooms): add unit tests for Room entity"
```

#### Tipos de Commits

- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Solo documentación
- `style`: Cambios de formato (no afectan funcionamiento)
- `refactor`: Refactorización de código
- `perf`: Mejoras de rendimiento
- `test`: Añadir o corregir tests
- `chore`: Tareas de mantenimiento

### 4. Push y PR

```bash
# Push branch
git push origin feat/user-story-123

# Crear PR con template
# - Descripción clara
# - Tests pasando
# - Documentación actualizada
```

## Guías de Código

### Estructura de Archivos

```typescript
// Un archivo = una responsabilidad
// user.ts - Entity
export class User extends AggregateRoot { }

// email.value.ts - Value Object
export class Email extends ValueObject { }

// create-user.usecase.ts - Use Case
export class CreateUserUseCase { }
```

### Naming Conventions

```typescript
// Clases: PascalCase
class UserRepository { }

// Interfaces: Sin prefijo I
interface UserRepository { }

// Funciones: camelCase
function createUser() { }

// Constantes: UPPER_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3;

// Archivos: kebab-case
// create-user.usecase.ts
// user-not-found.error.ts
```

### Imports

```typescript
// Orden: built-in → external → internal
import { EventEmitter } from "node:events";

import { v4 as uuid } from "uuid";

import { User } from "@/users/domain/User";
import { Email } from "@/shared/value-objects/email.value";
```

## Testing

### Estructura de Tests

```typescript
describe("User", () => {
  describe("create", () => {
    it("should create a valid user with all required fields", () => {
      // Given
      const props = UserMother.validProps();
      
      // When
      const result = User.create(props);
      
      // Then
      expect(result.isRight()).toBe(true);
    });
  });
});
```

### Ejecutar Tests

```bash
# Todos los tests
npm test

# Tests de un módulo
npm test users

# Con cobertura
npm run test:coverage

# En modo watch
npm test -- --watch
```

### Test Fixtures

```typescript
// Usar builders para datos de prueba
const user = UserMother.create()
  .withEmail("test@example.com")
  .withRole("admin")
  .build();
```

## Debugging

### VS Code Launch Configuration

```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Tests",
  "runtimeExecutable": "npm",
  "runtimeArgs": ["test", "--", "--no-coverage"],
  "console": "integratedTerminal"
}
```

### Logging

```typescript
// Usar el logger centralizado
import { logger } from "@/shared/logger";

logger.info("User created", { userId: user.id.value });
logger.error("Payment failed", { error, bookingId });
```

### Troubleshooting Común

**MongoDB Connection Issues**
```bash
# Verificar servicio
brew services list | grep mongodb

# Verificar logs
tail -f /usr/local/var/log/mongodb/mongo.log
```

**TypeScript Compilation**
```bash
# Limpiar y reconstruir
npm run clean
npm run build

# Verificar tsconfig
npx tsc --showConfig
```

## Gestión de Versiones y Changelog

### Configuración Inicial

El proyecto usa `standard-version` para automatizar:
- Actualización del CHANGELOG.md
- Versionado semántico
- Creación de tags Git

```bash
# Ya incluido en package.json
npm install --save-dev standard-version
```

### Flujo de Trabajo para Releases

#### 1. Durante el Desarrollo

```bash
# Siempre usar commits semánticos
npm run commit  # Commitizen interactivo

# O manualmente con formato correcto:
git commit -m "feat(users): add password reset functionality"
git commit -m "fix(booking): correct price calculation"
git commit -m "docs: update API documentation"
```

#### 2. Preparar Release

```bash
# Ver qué cambiaría sin ejecutar (dry run)
npm run release:dry-run

# Generar release automático (detecta tipo por commits)
npm run release

# O especificar tipo de release
npm run release:patch  # 1.0.0 → 1.0.1
npm run release:minor  # 1.0.0 → 1.1.0
npm run release:major  # 1.0.0 → 2.0.0
```

#### 3. Qué hace el comando release

1. **Analiza commits** desde el último tag
2. **Actualiza CHANGELOG.md** con los cambios agrupados
3. **Incrementa versión** en package.json
4. **Crea commit** con mensaje "chore(release): X.X.X"
5. **Crea tag** con el número de versión

#### 4. Publicar Release

```bash
# Push commits y tags
git push --follow-tags origin main

# Esto activará el workflow de GitHub Actions
# que creará un GitHub Release automáticamente
```

### Ejemplo de CHANGELOG Generado

```markdown
## [1.1.0] (2025-06-01)

### Features
- **booking**: add room availability check ([a1b2c3d])
- **users**: implement password reset ([d4e5f6g])

### Bug Fixes
- **rooms**: fix price calculation ([h7i8j9k])
- **auth**: resolve token expiration issue ([l0m1n2o])

### Documentation
- update API endpoints documentation ([p3q4r5s])
```

### Validación de Commits

Los commits son validados automáticamente por Husky:

```bash
# Si el formato es incorrecto, verás:
⧗   input: add new feature
✖   subject may not be empty [subject-empty]
✖   type may not be empty [type-empty]

# Formato correcto:
⧗   input: feat(booking): add availability check
✔   found 0 problems, 0 warnings
```

### GitHub Actions para Releases

El proyecto incluye un workflow que:
1. Se activa al pushear tags `v*`
2. Crea un GitHub Release
3. Extrae notas del CHANGELOG.md
4. Publica artefactos si es necesario

### Mejores Prácticas

1. **Commits frecuentes y descriptivos**: Facilitan la generación del changelog
2. **Scope consistente**: Usa los nombres de módulos (users, booking, rooms)
3. **Breaking changes**: Incluir `BREAKING CHANGE:` en el body del commit
4. **Revisar antes de release**: Ejecutar `release:dry-run` primero
5. **Tags protegidos**: Solo maintainers pueden crear releases

### Comandos Rápidos

```bash
# Desarrollo diario
npm run commit          # Commit interactivo
npm test               # Ejecutar tests
npm run lint:fix       # Arreglar linting

# Preparar release
npm run release:dry-run # Preview de cambios
npm run release        # Crear release
git push --follow-tags # Publicar

# Rollback si es necesario
git tag -d v1.2.3      # Eliminar tag local
git push origin :refs/tags/v1.2.3  # Eliminar tag remoto
```

---

**Última actualización**: Junio 2025