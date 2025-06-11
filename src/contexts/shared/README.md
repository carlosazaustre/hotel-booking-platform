# Documentación del Contexto Shared

Componentes compartidos fundamentales para la implementación de Clean Architecture y DDD.

## Componentes de Dominio

### ValueObject
Clase base abstracta para todos los Value Objects del dominio.

**Características:**
- Inmutabilidad garantizada mediante `Object.freeze`
- Comparación por valor con método `equals()`
- Patrón factory con validación `create()`

### AggregateRoot
Clase base para todos los Aggregate Roots del dominio.

**Funcionalidades:**
- Gestión de eventos de dominio
- Método `addDomainEvent()` para agregar eventos
- Método `pullDomainEvents()` para extraer y limpiar eventos

### DomainEvent
Interface para estructurar eventos de dominio.

**Propiedades requeridas:**
- `occurredOn`: Fecha de ocurrencia
- `eventName()`: Nombre del evento
- `aggregateId()`: ID del agregado que emite el evento

### Either
Implementación del patrón Either para manejo funcional de errores.

**Uso:**
- `Either.left()` para errores
- `Either.right()` para valores exitosos

## Value Objects Compartidos

### Id
Value Object genérico para identificadores únicos.

**Reglas de negocio:**
- Debe ser UUID v4 válido
- Sistema de tipos genérico: `Id<T>`
- Inmutable y comparable por valor

### Money
Value Object para representar valores monetarios.

**Reglas de negocio:**
- Cantidad debe ser positiva
- Máximo 2 decimales
- Siempre incluye moneda (currency)
- Operaciones aritméticas básicas implementadas

## Errores

### ValidationError
Clase base para errores de validación del dominio.

### InvalidIdError
Error cuando el formato UUID es inválido.

### InvalidIdTypeError
Error cuando no se especifica el tipo de entidad para el ID.

### InvalidMoneyError
Error cuando el valor monetario es inválido.

### NegativeMoneyError
Error cuando se intenta crear Money con valor negativo.

## Fixtures (Test Builders)

Utilidades para testing siguiendo el patrón Given-When-Then, organizadas por dominio:
- Primitives: UUIDs, strings, emails, passwords, números
- ID fixtures: Builders para IDs tipados
- Room fixtures: Datos de prueba para el dominio Room
- User fixtures: Datos de prueba para el dominio User
- Booking fixtures: Datos de prueba para el dominio Booking