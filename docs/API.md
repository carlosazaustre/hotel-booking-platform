# API Documentation

## Estado Actual

⚠️ **En Desarrollo**: La API REST está en planificación. El proyecto actualmente se enfoca en la implementación del core domain.

## Planificación

### Autenticación
- JWT tokens generados por Clerk
- Middleware de autenticación para rutas protegidas
- Roles de usuario (guest, admin)

### Endpoints Planificados

#### Users
- `GET /api/users/profile` - Obtener perfil del usuario
- `PUT /api/users/profile` - Actualizar perfil del usuario

#### Rooms
- `GET /api/rooms` - Listar habitaciones disponibles
- `GET /api/rooms/:id` - Obtener detalles de habitación
- `POST /api/rooms` - Crear habitación (admin)
- `PUT /api/rooms/:id` - Actualizar habitación (admin)

#### Bookings
- `GET /api/bookings` - Listar reservas del usuario
- `POST /api/bookings` - Crear nueva reserva
- `GET /api/bookings/:id` - Obtener detalles de reserva
- `PUT /api/bookings/:id/cancel` - Cancelar reserva

#### Payments
- `POST /api/payments` - Procesar pago
- `GET /api/payments/:id` - Estado del pago
- `POST /api/payments/:id/refund` - Reembolsar pago (admin)

### Documentación OpenAPI

Se implementará documentación automática con Swagger una vez desarrollada la API.

---

**Última actualización**: Junio 2025