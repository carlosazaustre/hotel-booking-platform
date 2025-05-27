# Hotel Booking Platform
>Plataforma de reservas siguiendo Clean Architecture, DDD y TDD/BDD, con un enfoque de vertical slicing y monorepo.

## Índice

- [Hotel Booking Platform](#hotel-booking-platform)
  - [Índice](#índice)
  - [1. Definición de alcance y contexto](#1-definición-de-alcance-y-contexto)
  - [2. Estructura del Monorepo](#2-estructura-del-monorepo)
    - [Paquetes principales](#paquetes-principales)
    - [Separación por vertical slicing](#separación-por-vertical-slicing)
  - [3. Arquitectura y Capas por Feature](#3-arquitectura-y-capas-por-feature)
  - [4. Dependencias externas y patrones de integración](#4-dependencias-externas-y-patrones-de-integración)
  - [5. Testing/TDD](#5-testingtdd)
  - [6. Roadmap](#6-roadmap)
    - [1. Preparación inicial](#1-preparación-inicial)
    - [2. Definir el dominio (feature por feature, ejemplo: `Users`)](#2-definir-el-dominio-feature-por-feature-ejemplo-users)
    - [3. Desarrollar capa de dominio (TDD)](#3-desarrollar-capa-de-dominio-tdd)
    - [4. Desarrollar Use Cases (Application)](#4-desarrollar-use-cases-application)
    - [5. Infraestructura](#5-infraestructura)
    - [6. Presentación y API](#6-presentación-y-api)
    - [7. Integración Frontales](#7-integración-frontales)
    - [8. Pagos e integración externa](#8-pagos-e-integración-externa)
    - [9. Observabilidad, logging, seguridad](#9-observabilidad-logging-seguridad)
    - [10. Despliegue y contenedores](#10-despliegue-y-contenedores)
  - [7. Resumen de entregables para cada vertical slice](#7-resumen-de-entregables-para-cada-vertical-slice)

## 1. Definición de alcance y contexto
- **Propósito**: Plataforma de reservas de habitaciones de hotel con tres frontales: WebApp de usuario, Backoffice Admin y API pública.

- **Dominio central**: Gestión de usuarios, habitaciones, reservas y pagos.
- **Stakeholders**: Usuarios, Administradores, Propietarios del hotel, Integradores (API).
- **Modelo de negocio:** Usuarios reservan y pagan habitaciones; Admins gestionan y monitorizan.

## 2. Estructura del Monorepo
### Paquetes principales

- `core/`: Código de dominio puro, lógica de aplicación, infraestructura y capa de presentación reusable.
  - `/core/users` (dominio, application, infra, presentation)
  - `/core/rooms`
  - `/core/bookings`
  - `/core/payments`
  - `/core/common` (DTOs, utilidades, shared mappers, etc.)

- `webapp/`: Lógica de presentación (React, Next.js, etc.) para usuarios.
- `admin/`: Lógica de presentación y servicios para admins.
- `api/`: API RESTful (Express 5) expuesta públicamente.

(Opcional) /scripts, /e2e, /docs, /infra (infraestructura como código)

### Separación por vertical slicing
- Cada feature (users, rooms, bookings, payments) es un “vertical slice” con sus propias carpetas de dominio, aplicación, infraestructura y presentación dentro de core.

## 3. Arquitectura y Capas por Feature
Cada slice (ej. users) debe tener:

- `domain/`
  - Entities (User, Email, Password, Room, Booking, etc.)
  - ValueObjects (Email, Money, DateRange, etc.)
  - Aggregates, AggregateRoots
  - Domain services, Interfaces de Repositorio
  - Eventos de dominio (BookingCreated, PaymentSucceeded, etc.)
- `application/`
  - Use Cases (Command & Query, siguiendo CQRS si aplica)
  - DTOs de entrada y salida (diferentes a los de Infra y Presentation)
  - Interfaces de servicios externos (PaymentProvider, AuthProvider, etc.)
  - Application services, handlers de eventos
- `infra/`
  - Implementaciones de repositorios (MongoDB, etc.)
  - Mappers y DAOs
  - Adaptadores para servicios externos (Stripe, Clerk)
  - Factories y configuración
- `presentation/`
  - Adaptadores de controladores REST (Express), GraphQL, WebSockets, etc.
  - Serializadores y validadores
  - Controladores, Middlewares
  
## 4. Dependencias externas y patrones de integración
- **Persistencia**: MongoDB, acceso siempre a través de repositorios.
- **Autenticación**: Clerk como proveedor, desacoplado mediante interfaces en Application.
- **Pagos**: Stripe, también desacoplado mediante interfaces.
- **Mensajería/eventos**: Si necesitas Event Bus (ej: para notificar por email), usar adaptadores en Infra.

## 5. Testing/TDD
- **Testing unitario**: Cada entidad, *value object*, *use case*, servicio y repositorio tiene su propio fichero de test (`*.spec.ts`) usando *vitest*.
- **Testing de integración:** Repositorios y adaptadores externos con dobles (mocks/fakes).
- **Testing E2E**: Desde la API usando supertest o equivalente.
> Práctica: Siempre escribir primero el test del comportamiento esperado antes de implementar la lógica.

## 6. Roadmap
### 1. Preparación inicial
- [ ] Inicializar el monorepo (npm workspaces, tsconfig base, biome, vitest).
- [ ] Definir estructura de carpetas y paquetes.
- [ ] Setup CI/CD mínimo.

### 2. Definir el dominio (feature por feature, ejemplo: `Users`)
- [ ] Brainstorming con el equipo (ubiquitous language, contexto, actores).
- [ ] Modelar entidades principales (User, Room, Booking, Payment) como diagramas de clases simples.
- [ ] Escribir los primeros tests para ValueObjects y Entities (ej: Email, Password, Room).

### 3. Desarrollar capa de dominio (TDD)
- [ ] **Test first**: validaciones, invariantes, métodos de comparación.

- [ ] Entities y Aggregates: User, Room, Booking, Payment.
- [ ] **Test first**: reglas de negocio, métodos de acceso, restricciones.

- [ ] Eventos de dominio.

### 4. Desarrollar Use Cases (Application)
- [ ] Commands y Queries para cada feature (ej: RegisterUser, CreateBooking, PayBooking, etc.).
- [ ] Interfaces de servicios externos.
- [ ] **Test first**: Casos de éxito y errores.

### 5. Infraestructura
- [ ] Repositorios MongoDB (implementan las interfaces del dominio).
- [ ] Adaptadores Stripe, Clerk.
- [ ] **Test first:** Repositorio en memoria/fake y luego real.
- [ ] Mappers infra <-> dominio.

### 6. Presentación y API
- [ ] Controladores Express por feature.
- [ ] Middlewares de seguridad (Helmet, CORS, Rate Limit, Logger).
- [ ] Validadores de entrada y DTOs para la capa presentation.
- [ ] **Test first:** Rutas y controladores con mocks de los use cases.

### 7. Integración Frontales
- [ ] `webapp/` consume la API.
- [ ] `admin/` consume la API y/o expone recursos propios si procede.

### 8. Pagos e integración externa
- [ ] Integrar Stripe en Application vía interface + adapter en Infra.
- [ ] Testear lógica de pagos y casos de fallo.

### 9. Observabilidad, logging, seguridad
- [ ] Logging consistente siguiendo las recomendaciones OWASP.
- [ ] Manejo de errores seguro.
- [ ] Seguridad REST API (validación, control de acceso, métodos HTTP permitidos, CORS, HTTPS only, JWT con Clerk, protección de endpoints admin, etc.)

### 10. Despliegue y contenedores
- [ ] Dockerfiles siguiendo buenas prácticas de OWASP NodeJS 
- [ ] Entornos de desarrollo, staging y producción.
- [ ] CI/CD con tests automáticos.

## 7. Resumen de entregables para cada vertical slice
1. ValueObjects y Entities con sus tests unitarios.
2. UseCases (Commands/Queries) y tests.
3. Interfaces de Repositorio y Adapters reales/fakes.
4. Infraestructura conectada (Mongo, Stripe, Clerk).
5. API REST documentada (OpenAPI).
6. Frontends conectados a la API.