# Arquitectura del Sistema - Hotel Booking Platform

## Tabla de Contenidos

1. [Visión General](#visión-general)
2. [Principios Arquitectónicos](#principios-arquitectónicos)
3. [Bounded Contexts](#bounded-contexts)
4. [Estructura de Capas](#estructura-de-capas)
5. [Patrones y Prácticas](#patrones-y-prácticas)
6. [Flujo de Datos](#flujo-de-datos)
7. [Decisiones Técnicas](#decisiones-técnicas)

## Visión General

Hotel Booking Platform implementa Clean Architecture con Domain-Driven Design, organizando el código en bounded contexts que encapsulan toda la funcionalidad relacionada con un área específica del negocio.

```mermaid
graph TB
    subgraph "Presentation Layer (Futuro)"
        API[REST API]
        WEB[Web App]
        ADMIN[Admin Panel]
    end
    
    subgraph "Application Layer"
        UC[Use Cases]
        AS[Application Services]
    end
    
    subgraph "Domain Layer"
        E[Entities]
        VO[Value Objects]
        DS[Domain Services]
        DE[Domain Events]
    end
    
    subgraph "Infrastructure Layer"
        DB[(MongoDB)]
        EXT[External Services]
        REPO[Repositories]
    end
    
    API -.-> UC
    WEB -.-> UC
    ADMIN -.-> UC
    UC --> E
    UC --> DS
    E --> VO
    DS --> DE
    UC --> REPO
    REPO --> DB
    AS --> EXT
```

## Principios Arquitectónicos

### 1. Dependency Rule
Las dependencias solo pueden apuntar hacia adentro. Las capas internas no conocen las externas.

### 2. Screaming Architecture
La estructura de carpetas refleja el dominio del negocio, no los detalles técnicos.

### 3. Ports and Adapters
Interfaces definidas en el dominio, implementaciones en infraestructura.

### 4. Single Responsibility
Cada módulo, clase y función tiene una única razón para cambiar.

## Bounded Contexts

### Users Context
Gestión de usuarios, autenticación y autorización.

**Agregados**:
- User (Aggregate Root)

**Value Objects**:
- Email, Password, UserName, UserRole

**Eventos**:
- UserCreatedEvent, PasswordChangedEvent, ProfileUpdatedEvent

### Rooms Context
Gestión del inventario de habitaciones.

**Agregados**:
- Room (Aggregate Root)

**Value Objects**:
- RoomNumber, RoomType, Capacity, RoomStatus

**Eventos**:
- RoomCreatedEvent, RoomStatusChangedEvent

### Booking Context
Core del negocio - gestión de reservas.

**Agregados**:
- Booking (Aggregate Root)

**Value Objects**:
- BookingId, BookingStatus, DateRange

**Servicios de Dominio**:
- AvailabilityService

**Eventos**:
- BookingCreatedEvent, BookingConfirmedEvent, BookingCancelledEvent

### Payments Context
Procesamiento de pagos y transacciones.

**Agregados**:
- Payment (Aggregate Root)

**Value Objects**:
- PaymentId, PaymentStatus, TransactionReference

**Integración**:
- Stripe Adapter

## Estructura de Capas

### Domain Layer
Contiene la lógica de negocio pura:
- **Entities**: Objetos con identidad y comportamiento
- **Value Objects**: Objetos inmutables definidos por sus valores
- **Domain Services**: Lógica que no pertenece a una entidad específica
- **Domain Events**: Eventos que ocurren en el dominio
- **Repository Interfaces**: Contratos para persistencia

### Application Layer
Orquesta casos de uso:
- **Use Cases**: Flujos de negocio específicos
- **DTOs**: Objetos de transferencia de datos
- **Application Services**: Servicios de orquestación
- **Port Interfaces**: Contratos para servicios externos

### Infrastructure Layer
Implementaciones técnicas:
- **Repositories**: Implementaciones de persistencia
- **External Adapters**: Integraciones (Stripe, Clerk)
- **Mappers**: Conversión entre modelos

### Presentation Layer
Puntos de entrada al sistema:
- **Controllers**: Manejo de requests HTTP
- **Validators**: Validación de entrada
- **Presenters**: Formateo de respuestas

## Patrones y Prácticas

### Repository Pattern
```typescript
// Dominio define la interfaz
interface UserRepository {
  save(user: User): Promise<void>
  findById(id: UserId): Promise<User | null>
}

// Infraestructura la implementa
class MongoUserRepository implements UserRepository {
  // Implementación específica de MongoDB
}
```

### Either Pattern para Manejo de Errores
```typescript
type Either<L, R> = Left<L> | Right<R>

// Uso en casos de uso
async execute(input: CreateUserDTO): Promise<Either<DomainError[], UserDTO>> {
  // Retorna Left para errores, Right para éxito
}
```

### Factory Pattern
```typescript
class UserFactory {
  static create(props: UserProps): Either<ValidationError, User> {
    // Validación y creación
  }
}
```

### Event Sourcing (Parcial)
Los agregados emiten eventos de dominio que pueden ser procesados de forma asíncrona.

## Flujo de Datos

1. **Request**: Llega a un controller en la capa de presentación
2. **Validación**: Se valida la entrada y se convierte a DTO
3. **Use Case**: Se ejecuta el caso de uso correspondiente
4. **Domain Logic**: Se aplican las reglas de negocio
5. **Persistencia**: Se guardan los cambios a través del repositorio
6. **Response**: Se formatea y retorna la respuesta

## Decisiones Técnicas

### TypeScript
- Type safety en tiempo de compilación
- Mejor documentación del código
- Refactoring más seguro

### MongoDB
- Flexibilidad en el modelo de datos
- Escalabilidad horizontal
- Buen soporte para agregados de DDD

### Arquitectura Monolítica Modular
- Separación clara por bounded contexts
- Facilidad de desarrollo inicial
- Preparado para migrar a microservicios si es necesario

### Vitest
- Compatibilidad con Jest
- Mejor performance
- Soporte nativo de TypeScript

### Biome
- Linting y formateo en una herramienta
- Más rápido que ESLint + Prettier
- Configuración mínima

---

**Última actualización**: Junio 2025
