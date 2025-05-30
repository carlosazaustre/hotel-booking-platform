# Rooms Module Documentation

Este módulo implementa la gestión de habitaciones del hotel siguiendo los principios de Clean Architecture y DDD. Contiene toda la lógica de negocio relacionada con las habitaciones, sus tipos, capacidades y amenidades.

## Estructura del Módulo

```
rooms/
├── domain/
│   ├── entities/
│   │   └── Room.ts
│   ├── errors/
│   │   ├── invalid-capacity.error.ts
│   │   ├── invalid-room-number.error.ts
│   │   ├── invalid-room-type.error.ts
│   │   └── room-not-found.error.ts
│   ├── events/
│   │   ├── room-created.event.ts
│   │   └── room-updated.event.ts
│   ├── repositories/
│   │   └── room.repository.ts
│   └── value-objects/
│       ├── capacity.ts
│       ├── price.ts
│       ├── room-number.ts
│       ├── room-status.ts
│       └── room-type.ts
├── application/
│   ├── use-cases/
│   │   ├── create-room.usecase.ts
│   │   ├── get-available-rooms.usecase.ts
│   │   ├── get-room-by-id.usecase.ts
│   │   └── update-room.usecase.ts
│   └── dtos/
│       ├── create-room.dto.ts
│       ├── room.dto.ts
│       └── update-room.dto.ts
├── infrastructure/
│   ├── persistence/
│   │   ├── in-memory/
│   │   │   └── in-memory-room.repository.ts
│   │   └── mappers/
│   │       └── room.mapper.ts
│   └── http/
│       ├── controllers/
│       │   └── room.controller.ts
│       └── routes/
│           └── room.routes.ts
└── README.md
```

---

## Lenguaje Ubicuo

- **Room**: Espacio físico del hotel que puede ser reservado
- **RoomId**: Identificador único (UUID) de la habitación
- **RoomType**: Tipo o categoría de la habitación (`single`, `double`, `suite`)
- **RoomNumber**: Código o número visible de la habitación (ej: "101", "202A")
- **Capacity**: Número máximo de huéspedes que puede alojar la habitación
- **Amenity**: Servicios/ventajas asociadas (wifi, desayuno, vista mar, etc.)
- **Price**: Precio base por noche
- **RoomStatus**: Estado actual de la habitación (`available`, `occupied`, `maintenance`)

---

## Domain Components

### Room Entity

Entidad principal que representa una habitación del hotel. Es un Aggregate Root que encapsula todas las reglas de negocio relacionadas con las habitaciones.

```ts
export class Room extends AggregateRoot {
  private constructor(
    private readonly id: RoomId,
    private roomNumber: RoomNumber,
    private roomType: RoomType,
    private capacity: Capacity,
    private price: Price,
    private status: RoomStatus,
    private amenities: string[]
  ) {
    super();
  }

  static create(props: RoomProps): Either<ValidationError[], Room>
  
  // Comportamientos
  updatePrice(newPrice: Price): void
  changeStatus(newStatus: RoomStatus): void
  addAmenity(amenity: string): void
  removeAmenity(amenity: string): void
}
```

### Value Objects

#### RoomNumber

Representa el número visible de la habitación en el hotel.

```ts
export class RoomNumber extends ValueObject<string> {
  static create(value: string): Either<ValidationError[], RoomNumber>
}
```

**Reglas de negocio:**
- No puede estar vacío
- Solo permite caracteres alfanuméricos
- Longitud máxima de 10 caracteres

#### RoomType

Define el tipo o categoría de la habitación.

```ts
export enum RoomTypeEnum {
  SINGLE = "single",
  DOUBLE = "double",
  SUITE = "suite"
}

export class RoomType extends ValueObject<RoomTypeEnum> {
  static create(value: string): Either<ValidationError[], RoomType>
}
```

#### Capacity

Número máximo de huéspedes que puede alojar la habitación.

```ts
export class Capacity extends ValueObject<number> {
  static create(value: number): Either<ValidationError[], Capacity>
}
```

**Reglas de negocio:**
- Debe ser un número entero positivo
- Mínimo 1, máximo 10 personas

#### Price

Precio base por noche de la habitación.

```ts
export class Price extends ValueObject<number> {
  static create(value: number): Either<ValidationError[], Price>
}
```

**Reglas de negocio:**
- Debe ser un número positivo
- Se almacena en centavos para evitar problemas de precisión
- Máximo 2 decimales

#### RoomStatus

Estado actual de la habitación.

```ts
export enum RoomStatusEnum {
  AVAILABLE = "available",
  OCCUPIED = "occupied",
  MAINTENANCE = "maintenance"
}

export class RoomStatus extends ValueObject<RoomStatusEnum> {
  static create(value: string): Either<ValidationError[], RoomStatus>
  
  isAvailable(): boolean
  isOccupied(): boolean
  isUnderMaintenance(): boolean
}
```

### Domain Events

#### RoomCreatedEvent

Evento emitido cuando se crea una nueva habitación.

```ts
export class RoomCreatedEvent implements DomainEvent {
  constructor(
    public readonly roomId: string,
    public readonly roomNumber: string,
    public readonly roomType: string,
    public readonly occurredOn: Date
  ) {}
}
```

#### RoomUpdatedEvent

Evento emitido cuando se actualiza información de una habitación.

```ts
export class RoomUpdatedEvent implements DomainEvent {
  constructor(
    public readonly roomId: string,
    public readonly changes: Partial<RoomProps>,
    public readonly occurredOn: Date
  ) {}
}
```

### Repository Interface

```ts
export interface RoomRepository {
  save(room: Room): Promise<void>;
  findById(id: RoomId): Promise<Room | null>;
  findByNumber(number: RoomNumber): Promise<Room | null>;
  findAvailable(): Promise<Room[]>;
  findByType(type: RoomType): Promise<Room[]>;
  exists(id: RoomId): Promise<boolean>;
}
```

---

## Application Layer

### Use Cases

#### CreateRoomUseCase

Crea una nueva habitación en el sistema.

```ts
export class CreateRoomUseCase {
  execute(dto: CreateRoomDTO): Promise<Either<ValidationError[], RoomDTO>>
}
```

**Flujo:**
1. Valida que no exista otra habitación con el mismo número
2. Crea la entidad Room con los datos proporcionados
3. Guarda en el repositorio
4. Emite evento `RoomCreatedEvent`
5. Retorna DTO con los datos de la habitación creada

#### GetAvailableRoomsUseCase

Obtiene todas las habitaciones disponibles.

```ts
export class GetAvailableRoomsUseCase {
  execute(): Promise<RoomDTO[]>
}
```

#### GetRoomByIdUseCase

Obtiene una habitación por su ID.

```ts
export class GetRoomByIdUseCase {
  execute(roomId: string): Promise<Either<ValidationError[], RoomDTO>>
}
```

#### UpdateRoomUseCase

Actualiza información de una habitación existente.

```ts
export class UpdateRoomUseCase {
  execute(roomId: string, dto: UpdateRoomDTO): Promise<Either<ValidationError[], RoomDTO>>
}
```

### DTOs

#### CreateRoomDTO

```ts
export interface CreateRoomDTO {
  roomNumber: string;
  roomType: string;
  capacity: number;
  price: number;
  amenities?: string[];
}
```

#### RoomDTO

```ts
export interface RoomDTO {
  id: string;
  roomNumber: string;
  roomType: string;
  capacity: number;
  price: number;
  status: string;
  amenities: string[];
  createdAt: string;
  updatedAt: string;
}
```

#### UpdateRoomDTO

```ts
export interface UpdateRoomDTO {
  price?: number;
  status?: string;
  amenities?: string[];
}
```

---

## Infrastructure Layer

### Persistence

#### InMemoryRoomRepository

Implementación en memoria del repositorio para desarrollo y testing.

```ts
export class InMemoryRoomRepository implements RoomRepository {
  private rooms: Map<string, Room> = new Map();
  
  async save(room: Room): Promise<void>
  async findById(id: RoomId): Promise<Room | null>
  // ... resto de métodos
}
```

#### RoomMapper

Convierte entre entidades de dominio y modelos de persistencia.

```ts
export class RoomMapper {
  static toDomain(persistence: RoomPersistence): Room
  static toPersistence(domain: Room): RoomPersistence
  static toDTO(domain: Room): RoomDTO
}
```

### HTTP Layer

#### RoomController

Maneja las peticiones HTTP relacionadas con habitaciones.

```ts
export class RoomController {
  async createRoom(req: Request, res: Response): Promise<void>
  async getRoomById(req: Request, res: Response): Promise<void>
  async getAvailableRooms(req: Request, res: Response): Promise<void>
  async updateRoom(req: Request, res: Response): Promise<void>
}
```

#### Room Routes

Define las rutas HTTP del módulo.

```ts
// POST /rooms - Crear habitación
// GET /rooms/:id - Obtener habitación por ID
// GET /rooms/available - Obtener habitaciones disponibles
// PATCH /rooms/:id - Actualizar habitación
```

---

## Testing

### Unit Tests

Ejemplo de test para Room entity:

```ts
describe("Room", () => {
  it("should create a valid room", () => {
    // Given
    const props = givenValidRoomProps();
    
    // When
    const result = Room.create(props);
    
    // Then
    expect(result.isRight()).toBe(true);
    const room = result.value as Room;
    expect(room.roomNumber.value).toBe(props.roomNumber);
  });

  it("should emit RoomCreatedEvent when created", () => {
    // Given
    const props = givenValidRoomProps();
    
    // When
    const result = Room.create(props);
    const room = result.value as Room;
    const events = room.pullDomainEvents();
    
    // Then
    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(RoomCreatedEvent);
  });
});
```

### Integration Tests

Ejemplo de test para CreateRoomUseCase:

```ts
describe("CreateRoomUseCase", () => {
  it("should create a room successfully", async () => {
    // Given
    const repository = new InMemoryRoomRepository();
    const useCase = new CreateRoomUseCase(repository);
    const dto = givenValidCreateRoomDTO();
    
    // When
    const result = await useCase.execute(dto);
    
    // Then
    expect(result.isRight()).toBe(true);
    const roomDTO = result.value as RoomDTO;
    expect(roomDTO.roomNumber).toBe(dto.roomNumber);
  });
});
```

---

## Guías de Uso

### Agregar una nueva amenidad

1. Actualizar el tipo de amenidades si es necesario
2. Implementar validación en el método `addAmenity` de Room
3. Actualizar los DTOs si se requieren nuevos campos
4. Agregar tests para el nuevo comportamiento

### Implementar un nuevo tipo de habitación

1. Agregar el nuevo tipo al enum `RoomTypeEnum`
2. Actualizar validaciones en `RoomType.create()`
3. Ajustar reglas de negocio si el tipo requiere comportamiento especial
4. Actualizar fixtures de testing

### Cambiar estado de una habitación

```ts
// En el use case correspondiente
const room = await roomRepository.findById(roomId);
room.changeStatus(RoomStatus.create("maintenance"));
await roomRepository.save(room);
```

---

## Consideraciones de Diseño

### Separación de Responsabilidades

- **Room Entity**: Solo contiene lógica de negocio de la habitación
- **Availability**: Se gestiona en un módulo separado (booking/calendar)
- **Pricing**: Price es un VO simple, lógica compleja de precios va en un módulo aparte

### Extensibilidad

- Sistema de amenidades flexible mediante array de strings
- Eventos de dominio permiten reaccionar a cambios sin acoplar módulos
- Value Objects facilitan agregar nuevas validaciones sin romper código existente

### Integración con otros módulos

- Los bookings referencian rooms por `RoomId`
- El módulo de calendario consulta disponibilidad pero no modifica rooms
- Pricing strategies pueden aplicarse sin modificar la entidad Room

