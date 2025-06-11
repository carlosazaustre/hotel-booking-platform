# Documentación del Contexto Bookings

Gestión de reservas del hotel siguiendo Clean Architecture y DDD.

## Lenguaje Ubicuo

- **Booking**: Reserva realizada por un huésped para una o varias habitaciones en fechas determinadas
- **BookingId**: Identificador único de la reserva
- **GuestId**: ID del usuario que realiza la reserva
- **DateRange**: Rango de fechas de check-in y check-out
- **BookingStatus**: Estado de la reserva (`pending`, `confirmed`, `cancelled`, `checked_in`, `checked_out`)
- **TotalPrice**: Precio total de la reserva
- **PaymentId**: Referencia al pago asociado

## Dominio

### Booking (Aggregate Root)

**Propiedades:**
- `id`: BookingId
- `guestId`: GuestId
- `roomIds`: RoomId[]
- `dateRange`: DateRange
- `status`: BookingStatus
- `totalPrice`: Money

**Reglas de negocio:**
- Debe tener al menos una habitación
- El precio total debe ser positivo
- No se pueden reservar habitaciones duplicadas
- Estado inicial es `pending`
- Check-in debe ser anterior a check-out

**Comportamientos:**
- `addRoom()`: Agrega habitación y actualiza precio
- `removeRoom()`: Elimina habitación y actualiza precio
- `confirm()`: Confirma la reserva (pending → confirmed)
- `cancel()`: Cancela la reserva
- `checkIn()`: Registra entrada (confirmed → checked_in)
- `checkOut()`: Registra salida (checked_in → checked_out)

### Value Objects

#### BookingId
Identificador único de la reserva (UUID).

#### BookingStatus
**Estados permitidos:**
- `pending`: Pendiente de pago
- `confirmed`: Pago completado
- `cancelled`: Cancelada
- `checked_in`: Huésped registrado
- `checked_out`: Huésped salió

**Reglas de transición:**
- pending → confirmed, cancelled
- confirmed → checked_in, cancelled
- checked_in → checked_out
- cancelled y checked_out son estados finales

#### DateRange
**Reglas:**
- Check-in debe ser fecha futura o presente
- Check-out debe ser posterior a check-in
- Mínimo 1 noche de estadía

### Eventos de Dominio

- **BookingCreatedEvent**: Emitido al crear reserva
- **BookingRoomAddedEvent**: Emitido al agregar habitación
- **BookingRoomRemovedEvent**: Emitido al eliminar habitación
- **BookingConfirmedEvent**: Emitido al confirmar
- **BookingCancelledEvent**: Emitido al cancelar
- **BookingCheckedInEvent**: Emitido al check-in
- **BookingCheckedOutEvent**: Emitido al check-out

### Errores de Dominio

- **BookingEmptyRooms**: Intento de crear sin habitaciones
- **BookingPriceError**: Precio inválido o negativo
- **InvalidBookingRoomError**: Habitación duplicada
- **BookingRoomNotFoundError**: Habitación no existe en la reserva
- **InvalidBookingStatusTransition**: Transición de estado no permitida
- **InvalidDateRangeError**: Fechas inválidas

### Repository Interface

```typescript
interface BookingRepository {
  save(booking: Booking): Promise<void>
  findById(id: BookingId): Promise<Booking | null>
  findByGuestId(guestId: GuestId): Promise<Booking[]>
  findByRoomAndDateRange(roomId: RoomId, dateRange: DateRange): Promise<Booking[]>
  exists(id: BookingId): Promise<boolean>
}
```

## Servicios de Dominio

### AvailabilityService
Verifica disponibilidad de habitaciones para un rango de fechas.

```typescript
interface AvailabilityService {
  checkRoomAvailability(roomId: RoomId, dateRange: DateRange): Promise<boolean>
  findAvailableRooms(dateRange: DateRange): Promise<RoomId[]>
}
```

