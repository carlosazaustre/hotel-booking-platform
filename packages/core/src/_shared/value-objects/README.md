# Shared Module Documentation

Este módulo contiene los componentes compartidos fundamentales para la implementación de Clean Architecture y DDD en el proyecto.

## Estructura del Módulo

```
_shared/
├── domain/
│   ├── aggregate-root.ts
│   ├── domain-event.ts
│   ├── either.ts
│   └── value-object.ts
├── errors/
│   ├── invalid-id-type.error.ts
│   └── invalid-id.error.ts
├── fixtures/
│   ├── id.ts
│   ├── index.ts
│   ├── primitives.ts
│   ├── rooms.ts
│   └── users.ts
├── validation/
│   └── validation-error.ts
└── value-objects/
    ├── id.spec.ts
    ├── id.ts
    └── README.md
```

---

## Domain Components

### AggregateRoot

Clase base para todos los Aggregate Roots del dominio. Proporciona funcionalidad para gestión de eventos de dominio.

```ts
export abstract class AggregateRoot {
  private domainEvents: DomainEvent[] = [];
  
  protected addDomainEvent(event: DomainEvent): void
  pullDomainEvents(): DomainEvent[]
}
```

### DomainEvent

Interface que define la estructura de los eventos de dominio:

```ts
export interface DomainEvent {
  occurredOn: Date;
  eventName(): string;
  aggregateId(): string;
}
```

### Either

Implementación del patrón Either para manejo funcional de errores, permitiendo retornar valores o errores de forma explícita.

### ValueObject

Clase base para todos los Value Objects del dominio que proporciona:

- **Inmutabilidad**: Los Value Objects se congelan en el constructor
- **Getter `value`**: Acceso al valor interno
- **Método `equals()`**: Comparación por valor
- **Método `toString()`**: Representación en string
- **Patrón factory `create()`**: Validación y creación con manejo de errores

---

## Value Objects

### Id Value Object

`Id` es un Value Object genérico que encapsula identificadores únicos para cualquier entidad del dominio. Utiliza un sistema de tipos genérico para garantizar type safety.

#### Características:

- Genera y valida UUID v4
- Sistema de tipos genérico: `Id<T>` donde T es el tipo de entidad
- Inmutable y comparable por valor
- Factory pattern con validación

#### Uso:

```ts
// Tipos específicos por entidad
type UserId = Id<"user">;
type RoomId = Id<"room">;

// Crear nuevo ID generado automáticamente
const userId = Id.generate("user");

// Crear desde string existente
const roomId = Id.generate("room", "123e4567-e89b-12d3-a456-426614174000");

// Comparación
if (user1.id.equals(user2.id)) {
  // Son el mismo usuario
}
```

---

## Errors

### InvalidIdError

Error lanzado cuando se intenta crear un ID con formato UUID inválido.

### InvalidIdTypeError  

Error lanzado cuando se intenta crear un ID sin especificar el tipo de entidad.

---

## Validation

### ValidationError

Clase base para todos los errores de validación del dominio. Extiende de `Error` y proporciona una estructura consistente para errores de validación.

---

## Fixtures (Test Builders)

Builders para facilitar la creación de datos de prueba siguiendo el patrón Given-When-Then.

### Primitives

Builders para tipos primitivos comunes:

```ts
// UUIDs
givenValidUuid(): string
givenAnotherValidUuid(): string
givenInvalidUuid(): string

// Strings
givenEmptyString(): string
givenWhitespaceString(): string

// Emails
givenValidEmailString(): string
givenInvalidEmailString(): string

// Passwords
givenValidPasswordString(): string
givenWeakPasswordString(): string

// Numbers
givenValidPrice(): number
givenZeroPrice(): number
givenNegativeNumber(): number

// Room specific
givenValidRoomNumberString(): string
givenValidRoomTypeString(): string
givenValidCapacityNumber(): number
```

### ID Fixtures

Builders específicos para IDs:

```ts
givenValidId(type: string, uuid?: string): Id<string>
givenInvalidId(type: string): Either<ValidationError[], never>
```

### Room Fixtures

Builders para entidades y value objects del dominio Room:

```ts
// Value Objects
givenValidRoomId(uuid?: string): RoomId
givenValidRoomNumber(number?: string): RoomNumber
givenValidRoomType(type?: string): RoomType
givenValidRoomPrice(price?: number): Price
givenValidCapacity(capacity?: number): Capacity

// Room Status
givenAvailableRoomStatus(): RoomStatus
givenOccupiedRoomStatus(): RoomStatus
givenMaintenanceRoomStatus(): RoomStatus

// Room Props
givenValidRoomProps(overrides?: RoomPropsOverrides): RoomProps
givenSingleRoomProps(overrides?: RoomPropsOverrides): RoomProps
givenDoubleRoomProps(overrides?: RoomPropsOverrides): RoomProps
givenSuiteRoomProps(overrides?: RoomPropsOverrides): RoomProps
givenOccupiedRoomProps(overrides?: RoomPropsOverrides): RoomProps
givenMaintenanceRoomProps(overrides?: RoomPropsOverrides): RoomProps
```

### User Fixtures

Builders para el dominio User:

```ts
givenValidUserProps(overrides?: UserPropsOverrides): UserProps
givenAdminUserProps(overrides?: UserPropsOverrides): UserProps
givenEmptyNameUserProps(overrides?: UserPropsOverrides): UserProps
givenInvalidRoleUserProps(overrides?: UserPropsOverrides): UserProps
```

---

## Guías de Uso

### Creación de nuevos Value Objects

Para crear un nuevo Value Object:

1. Extender de `ValueObject<T>` donde T es el tipo del valor interno
2. Constructor privado que llama a `super(value)`
3. Implementar método estático `create()` con validaciones
4. Retornar `Either<ValidationError[], ValueObject>`
5. Opcionalmente override `equals()` o `toString()` si se necesita lógica especial

Ejemplo:

```ts
export class Money extends ValueObject<number> {
  private constructor(value: number) {
    super(value);
  }

  static create(amount: number): Either<ValidationError[], Money> {
    if (amount < 0) {
      return left([new NegativeAmountError()]);
    }

    return right(new Money(Math.round(amount * 100) / 100));
  }

  toString(): string {
    return `€${this._value.toFixed(2)}`;
  }
}
```

### Escritura de Tests

Usar los fixtures para mantener los tests limpios y expresivos:

```ts
describe("Room", () => {
  it("should create a valid room", () => {
    // Given
    const props = givenValidRoomProps();
    
    // When
    const result = Room.create(props);
    
    // Then
    expect(result.isRight()).toBe(true);
  });
  
  it("should not create room with invalid capacity", () => {
    // Given
    const props = givenValidRoomProps({
      capacity: givenCapacityNegative()
    });
    
    // When
    const result = Room.create(props);
    
    // Then
    expect(result.isLeft()).toBe(true);
  });
});
```

### Ventajas en Clean Architecture y DDD

- **Separación de capas**: La infraestructura nunca dicta formatos al dominio
- **Dominio autónomo**: Política de identificación independiente de decisiones técnicas
- **Type Safety**: Sistema de tipos robusto que previene errores en tiempo de compilación
- **Testabilidad**: Fixtures facilitan la escritura de tests expresivos y mantenibles
- **Inmutabilidad**: Value Objects garantizan consistencia del estado
- **Manejo de errores explícito**: Either pattern hace visible el manejo de errores
