# Documentación del Contexto Rooms

Gestión de habitaciones del hotel siguiendo Clean Architecture y DDD.

## Lenguaje Ubicuo

- **Room**: Espacio físico del hotel que puede ser reservado
- **RoomId**: Identificador único (UUID) de la habitación
- **RoomNumber**: Código visible de la habitación (ej: "101", "202A")
- **RoomType**: Categoría de la habitación (`single`, `double`, `suite`)
- **Capacity**: Número máximo de huéspedes
- **Price**: Precio base por noche
- **RoomStatus**: Estado actual (`available`, `occupied`, `maintenance`)
- **Amenity**: Servicios/características de la habitación

## Dominio

### Room (Aggregate Root)

**Propiedades:**
- `id`: RoomId
- `number`: RoomNumber
- `type`: RoomType
- `price`: Money
- `capacity`: Capacity
- `status`: RoomStatus

**Reglas de negocio:**
- Número de habitación debe ser único
- Precio debe ser positivo
- Capacidad mínima 1, máxima 10 personas
- Solo habitaciones disponibles pueden ser reservadas
- Estado inicial es `available`

**Comportamientos:**
- `markAsOccupied()`: Cambia estado a ocupado
- `markAsAvailable()`: Cambia estado a disponible
- `markForMaintenance()`: Cambia estado a mantenimiento
- `isAvailable()`: Verifica si está disponible

### Value Objects

#### RoomNumber
**Reglas:**
- No vacío
- Solo caracteres alfanuméricos
- Máximo 10 caracteres
- Único en el sistema

#### RoomType
**Valores permitidos:**
- `single`: Habitación individual
- `double`: Habitación doble
- `suite`: Suite

#### Capacity
**Reglas:**
- Número entero positivo
- Mínimo 1, máximo 10

#### RoomStatus
**Estados:**
- `available`: Disponible para reserva
- `occupied`: Ocupada por huéspedes
- `maintenance`: En mantenimiento

**Métodos:**
- `isAvailable()`, `isOccupied()`, `isInMaintenance()`

### Eventos de Dominio

- **RoomCreatedEvent**: Emitido al crear habitación
- **RoomStatusChangedEvent**: Emitido al cambiar estado
- **RoomMarkedForMaintenanceEvent**: Emitido al entrar en mantenimiento

### Errores de Dominio

- **InvalidRoomNumberError**: Número de habitación inválido
- **InvalidRoomTypeError**: Tipo de habitación no existe
- **InvalidCapacityError**: Capacidad fuera de rango
- **RoomNotFoundError**: Habitación no existe
- **RoomAlreadyExistsError**: Número duplicado

### Repository Interface

```typescript
interface RoomRepository {
  save(room: Room): Promise<void>
  findById(id: RoomId): Promise<Room | null>
  findByNumber(number: RoomNumber): Promise<Room | null>
  findAvailable(): Promise<Room[]>
  findByType(type: RoomType): Promise<Room[]>
  exists(id: RoomId): Promise<boolean>
}
```

## Servicios de Dominio

No hay servicios de dominio en este módulo. La lógica está encapsulada en la entidad Room.

