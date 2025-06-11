# Documentación del Contexto Payments

Gestión de pagos del sistema siguiendo Clean Architecture y DDD.

## Lenguaje Ubicuo

- **Payment**: Transacción financiera asociada a una reserva del hotel
- **PaymentId**: Identificador único (UUID) del pago
- **BookingId**: Identificador de la reserva asociada
- **UserId**: Identificador del usuario que realiza el pago
- **Money**: Importe del pago (Value Object compartido)
- **PaymentStatus**: Estado actual del pago (`pending`, `completed`, `failed`, `cancelled`, `refunded`)
- **Provider**: Proveedor de pago externo (`stripe`, `paypal`, `manual`)
- **ProviderTransactionId**: Identificador de la transacción en el sistema del proveedor
- **Timestamps**: Fechas de creación, completado, fallo, reembolso, etc.

## Dominio

### Payment (Aggregate Root)

**Propiedades:**
- `id`: PaymentId
- `bookingId`: BookingId
- `userId`: UserId
- `amount`: Money
- `status`: PaymentStatus
- `provider`: Provider
- `providerTransactionId`: string (opcional)
- `createdAt`: Date
- `completedAt`: Date (opcional)
- `failedAt`: Date (opcional)
- `refundedAt`: Date (opcional)

**Reglas de negocio:**
- Un pago solo puede asociarse a una reserva
- El importe debe ser positivo
- Estado inicial es `pending`
- Solo pagos completados pueden ser reembolsados
- No se puede cambiar el proveedor una vez creado
- Los pagos fallidos pueden reintentarse

**Comportamientos:**
- `complete()`: Marca el pago como completado
- `fail()`: Marca el pago como fallido
- `cancel()`: Cancela un pago pendiente
- `refund()`: Reembolsa un pago completado
- `canBeRefunded()`: Verifica si puede ser reembolsado
- `isPending()`: Verifica si está pendiente

### Value Objects

#### PaymentId
**Reglas:**
- UUID v4 válido
- Inmutable una vez creado
- Tipo: `Id<'payment'>`

#### PaymentStatus
**Estados:**
- `pending`: Pago iniciado pero no completado
- `completed`: Pago procesado exitosamente
- `failed`: Pago rechazado o con error
- `cancelled`: Pago cancelado antes de completarse
- `refunded`: Pago devuelto al usuario

**Métodos:**
- `isPending()`, `isCompleted()`, `isFailed()`, `isCancelled()`, `isRefunded()`
- `canTransitionTo(newStatus)`: Valida transiciones permitidas

#### Provider
**Valores permitidos:**
- `stripe`: Pagos con tarjeta vía Stripe
- `paypal`: Pagos con PayPal
- `manual`: Pagos manuales/efectivo

**Métodos:**
- `isStripe()`, `isPayPal()`, `isManual()`
- `requiresExternalProcessing()`: Indica si necesita procesamiento externo

### Eventos de Dominio

- **PaymentCreatedEvent**: Emitido al crear un pago
- **PaymentCompletedEvent**: Emitido cuando el pago se completa exitosamente
- **PaymentFailedEvent**: Emitido cuando el pago falla
- **PaymentRefundedEvent**: Emitido cuando se reembolsa el pago

### Errores de Dominio

- **InvalidPaymentError**: Datos de pago inválidos
- **InvalidPaymentStatusError**: Transición de estado no permitida
- **InvalidPaymentProviderError**: Proveedor de pago no válido
- **PaymentNotFoundError**: Pago no existe
- **PaymentAlreadyExistsError**: Ya existe un pago con ese ID
- **PaymentCannotBeRefundedError**: El pago no puede ser reembolsado

### Repository Interface

```typescript
interface PaymentRepository {
  save(payment: Payment): Promise<void>
  findById(id: PaymentId): Promise<Payment | null>
  findByBookingId(bookingId: BookingId): Promise<Payment[]>
  findByUserId(userId: UserId): Promise<Payment[]>
  findByStatus(status: PaymentStatus): Promise<Payment[]>
  exists(id: PaymentId): Promise<boolean>
}
```

## Servicios de Dominio

No hay servicios de dominio en este módulo. La lógica está encapsulada en la entidad Payment.