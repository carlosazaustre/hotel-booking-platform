# Lenguaje ubicuo y contexto de Booking

- **Booking (Reserva)**: Reserva realizada por un usuario (User) para una o varias habitaciones (Room) en unas fechas determinadas.
- **BookingId**: Identificador único de la reserva.
- **DateRange**: VO con fechas de check-in y check-out.
- **BookingStatus**: Estado de la reserva (pending, confirmed, cancelled, checked_in, checked_out).
- **GuestId**: UserId del huésped que reserva.
- **Rooms**: Array de RoomId (una reserva puede ser para varias habitaciones).
- **TotalPrice**: Precio total de la reserva.
- **PaymentId**: Relacionada con pagos (llegará después).
- **Events esperable**s: BookingCreated, BookingCancelled, etc.
- **Agregado raíz**: Booking será el agregado raíz (agregando habitaciones y fechas).

