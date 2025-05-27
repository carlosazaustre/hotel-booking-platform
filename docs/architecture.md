# Hotel Booking Platform

## Ubiquitous Language, Domain Context & Business Rules
## Índice

1. [Visión General del Producto](#1-visión-general-del-producto)
2. [Actores Principales y Roles](#2-actores-principales-y-roles)
3. [Ubiquitous Language (Lenguaje ubicuo)](#3-ubiquitous-language-lenguaje-ubicuo)
4. [Reglas de negocio y lógica clave (Business Rules)](#4-reglas-de-negocio-y-lógica-clave-business-rules)
  - [User & Auth](#user--auth)
  - [Room & Availability](#room--availability)
  - [Booking](#booking)
  - [Payment](#payment)
  - [Admin & Backoffice](#admin--backoffice)
  - [Seguridad & Integridad](#seguridad--integridad)
5. [Casos de uso clave (User Stories de referencia)](#5-casos-de-uso-clave-user-stories-de-referencia)
6. [Diagrama de clases básico (UML simplificado)](#6-diagrama-de-clases-básico-uml-simplificado)
7. [Value Objects y reglas de validación iniciales](#7-value-objects-y-reglas-de-validación-iniciales)
8. [Otras consideraciones](#8-otras-consideraciones)
9. [Ejemplo de flujo de reserva (Happy path)](#9-ejemplo-de-flujo-de-reserva-happy-path)

---
### 1. Visión General del Producto

**Hotel Booking Platform** es una plataforma SaaS que permite a usuarios particulares reservar habitaciones en uno o varios hoteles gestionados por administradores, realizar pagos online y visualizar/modificar sus reservas.

Los administradores disponen de un panel backoffice donde gestionan habitaciones, disponibilidad, reservas, pagos y usuarios.

El sistema cuenta además con una API REST pública para futuras integraciones (por ejemplo, canales de reservas externas).

---

### 2. Actores Principales y Roles

| Actor          | Descripción                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------- |
| **Guest**      | Usuario final, particular, que puede buscar habitaciones, registrarse, reservar y pagar online |
| **Admin**      | Usuario de backoffice; gestiona habitaciones, usuarios, reservas y ve informes/pagos           |
| **Owner**      | (Opcional, para multi-hotel) Propietario del hotel que puede consultar métricas y facturación  |
| **API Client** | Sistema externo integrado vía API (agencias, partners)                                         |

---

### 3. Ubiquitous Language (Lenguaje ubicuo)

Aquí se definen los términos y conceptos clave, que deben ser usados de forma consistente por TODO el equipo (tanto técnicos como de negocio):

* **User:** Cualquier persona con cuenta en el sistema (Guest o Admin).
* **Guest:** Usuario final que puede reservar habitaciones.
* **Admin:** Usuario interno del hotel con permisos administrativos.
* **Room:** Espacio individual que puede reservarse; tiene atributos como número, tipo, capacidad, amenities, precio, disponibilidad.
* **RoomType:** Clasificación de habitaciones (ej: Individual, Doble, Suite, etc.).
* **Booking:** Reserva realizada por un Guest para una o varias habitaciones, en un periodo de tiempo concreto.
* **BookingStatus:** Estado de una reserva (Pending, Confirmed, Cancelled, CheckedIn, CheckedOut).
* **Payment:** Transacción asociada a una Booking, puede estar pendiente, completada, fallida, reembolsada.
* **Availability:** Estado de una Room en un periodo concreto (disponible/no disponible).
* **CheckIn/CheckOut:** Fechas/hitos de entrada y salida de la habitación.
* **Amenity:** Característica o extra de una Room (wifi, parking, desayuno, etc.).
* **Price:** Valor monetario de una Room para un periodo concreto (puede variar según fechas).
* **CancellationPolicy:** Reglas sobre cuándo y cómo se puede cancelar una reserva.
* **Invoice:** Documento de facturación emitido al completar un pago.
* **PaymentProvider:** Servicio externo que procesa pagos (ej: Stripe).
* **AuthProvider:** Servicio externo de autenticación (ej: Clerk).
* **Promotion:** Descuento aplicable bajo ciertas condiciones.
* **API Key:** Credencial de acceso para API externa.

---

### 4. Reglas de negocio y lógica clave (Business Rules)

#### **User & Auth**

* Un User debe registrarse con un email único y contraseña segura (mínimo 8 caracteres, al menos una mayúscula y un número).
* Los Admins sólo pueden ser creados por otros Admins con permisos.
* El login y registro se gestiona mediante un AuthProvider externo (Clerk).

#### **Room & Availability**

* Una Room debe tener número identificador único dentro de cada hotel.
* El RoomType determina la capacidad máxima de huéspedes.
* Una Room puede tener múltiples amenities asociados.
* La disponibilidad se gestiona por fecha (no se puede reservar una habitación ya ocupada).
* El precio puede variar según la temporada (alta/baja, eventos, etc.).

#### **Booking**

* Un Guest puede reservar una o más Rooms para un rango de fechas (check-in/check-out).
* No se pueden solapar reservas de la misma Room en fechas coincidentes.
* Al crear una Booking, su estado inicial es `Pending` hasta que el Payment sea `Completed`.
* Si el Payment falla o expira, la Booking pasa a `Cancelled` automáticamente.
* Un Guest puede cancelar su Booking bajo la `CancellationPolicy` vigente.
* El estado de Booking evoluciona: Pending → Confirmed → CheckedIn → CheckedOut o Cancelled.

#### **Payment**

* Cada Booking tiene asociada al menos una transacción Payment.
* El Payment se procesa mediante Stripe; puede tener estado: Pending, Completed, Failed, Refunded.
* Al completar el pago, la Booking pasa a Confirmed.
* Si la Booking es Cancelled antes de la fecha de check-in y cumple condiciones de la `CancellationPolicy`, puede emitirse un Refund.
* El sistema debe registrar el identificador de la transacción Stripe para cada Payment.

#### **Admin & Backoffice**

* Los Admins pueden ver y gestionar todas las Bookings, Rooms, Users y Payments.
* Los Admins pueden crear, editar y desactivar Rooms.
* Los Admins pueden ver informes de ocupación, ingresos, pagos fallidos, etc.

#### **Seguridad & Integridad**

* Todas las acciones administrativas requieren autenticación y autorización.
* Los endpoints de la API deben protegerse (autenticación JWT + roles).
* El sistema debe registrar eventos críticos (login, reservas, pagos, cambios de estado).

---

### 5. Casos de uso clave (User Stories de referencia)

* Como Guest, quiero buscar habitaciones disponibles para unas fechas y ver precios y amenities.
* Como Guest, quiero registrarme, iniciar sesión, crear/cancelar mis reservas y gestionar mis pagos.
* Como Guest, quiero recibir confirmación por email de mi reserva y notificaciones relevantes.
* Como Admin, quiero gestionar el catálogo de habitaciones, su disponibilidad y precios.
* Como Admin, quiero consultar, filtrar y exportar el histórico de reservas y pagos.
* Como Admin, quiero emitir reembolsos según las políticas de cancelación.
* Como API Client, quiero consultar disponibilidad y crear reservas de forma programática.

---

### 6. Diagrama de clases básico (UML simplificado)

```mermaid
classDiagram
  class User {
    +UUID id
    +string name
    +string email
    +Password password
    +UserRole role
  }
  
  class Room {
    +UUID id
    +string number
    +RoomType type
    +Money price
    +number capacity
    +Amenity[] amenities
  }
  
  class Booking {
    +UUID id
    +UUID guestId
    +UUID[] roomIds
    +BookingStatus status
    +Date checkIn
    +Date checkOut
    +UUID paymentId
  }
  
  class Payment {
    +UUID id
    +UUID bookingId
    +Money amount
    +PaymentStatus status
    +string stripeId
  }
  
  User "1" o-- "*" Room : manages
  User "1" --> "0..*" Booking : creates
  Booking "1" --> "1" Payment : has
```

### 7. Value Objects y reglas de validación iniciales

* **Email:** formato válido, único, normalizado (lowercase), no puede cambiarse tras el registro.
* **Password:** mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número, se almacena hasheada.
* **Money:** cantidad mayor a 0, dos decimales, siempre con currency (EUR, USD, etc.).
* **DateRange:** check-in < check-out, fechas no pasadas.

---

### 8. Otras consideraciones

* **Internacionalización:** Los textos del sistema deben estar preparados para multi-idioma en la webapp.
* **Escalabilidad:** El modelo debe soportar varios hoteles, aunque inicialmente sea para uno solo.
* **Integración:** La API pública se diseña para facilitar la integración con otros canales (tours, agencias).

---

### 9. Ejemplo de flujo de reserva (Happy path)

1. Guest busca habitaciones y elige fechas.
2. Sistema muestra habitaciones disponibles y precios.
3. Guest selecciona Room(s), introduce datos y realiza el pago.
4. El Payment se procesa con Stripe.
5. Si el pago es correcto, se confirma la Booking y se notifica al Guest.
6. Admin ve la reserva y puede gestionar el check-in/out desde el backoffice.

---

Última actualización: Mayo 2025

> 📄 **Este documento debe revisarse y mantenerse actualizado cuando evolucione el negocio o el producto.**
