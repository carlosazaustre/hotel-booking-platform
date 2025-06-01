# Payments Module Documentation

TODO: descripción

## Lenguaje Ubicuo 

- **Payment (Pago)**: Transacción financiera asociada a una reserva (Booking).
- **PaymentId:** Identificador único (Id<'payment'>).
- **BookingId:** Id de la reserva asociada.
- **UserId:** Id del usuario que paga (puede coincidir con GuestId del booking).
- **Money:** Importe pagado (VO Money, de shared).
- **PaymentStatus:** Estado del pago (pending, completed, failed, cancelled, refunded).
- **Provider:** Proveedor externo (stripe, paypal, manual, ...).
- **ProviderTransactionId:** Identificador de la transacción en el sistema del proveedor.
- **Timestamps:** Fechas de creación, completado, fallo, etc.
- **Agregado raíz:** Payment.
- **Eventos de dominio esperables:** PaymentCreated, PaymentCompleted, PaymentFailed, PaymentRefunded.