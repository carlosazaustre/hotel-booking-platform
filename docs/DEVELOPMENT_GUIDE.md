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
  - MongoDB for VS Code
  - Thunder Client (testing de API)
  - GitLens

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
# Formato: type(scope): message
git commit -m "feat(booking): add availability check"
git commit -m "fix(users): validate email format"
git commit -m "test(rooms): add unit tests for Room entity"
```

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

---

**Última actualización**: Mayo 2025