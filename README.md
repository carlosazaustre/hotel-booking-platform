<!-- Badges -->
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=carlosazaustre_hotel-booking-platform&metric=coverage&token=c3a30024a6418b03704de9d19738db69633d8c6e)](https://sonarcloud.io/summary/new_code?id=carlosazaustre_hotel-booking-platform) [![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=carlosazaustre_hotel-booking-platform&metric=code_smells&token=c3a30024a6418b03704de9d19738db69633d8c6e)](https://sonarcloud.io/summary/new_code?id=carlosazaustre_hotel-booking-platform) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=carlosazaustre_hotel-booking-platform&metric=alert_status&token=c3a30024a6418b03704de9d19738db69633d8c6e)](https://sonarcloud.io/summary/new_code?id=carlosazaustre_hotel-booking-platform) ![Biome Lint](https://img.shields.io/badge/lint-biome-green) ![GitHub Actions Workflow Status](https://img.shields.io/github/actions/workflow/status/carlosazaustre/hotel-booking-platform/ci.yml)


# Hotel Booking Platform

Plataforma de reservas hoteleras construida con Node.js y TypeScript, siguiendo los principios de Clean Architecture, Domain-Driven Design (DDD) y Test-Driven Development (TDD).

## 📑 Tabla de Contenidos

- [Hotel Booking Platform](#hotel-booking-platform)
  - [📑 Tabla de Contenidos](#-tabla-de-contenidos)
  - [🏗️ Arquitectura](#️-arquitectura)
    - [Principios de Diseño](#principios-de-diseño)
  - [📁 Estructura del Proyecto](#-estructura-del-proyecto)
    - [Estructura de un Módulo](#estructura-de-un-módulo)
  - [📚 Documentación de Módulos](#-documentación-de-módulos)
    - [Core Modules](#core-modules)
    - [Aplicaciones](#aplicaciones)
  - [🚀 Inicio Rápido](#-inicio-rápido)
    - [Requisitos](#requisitos)
    - [Instalación](#instalación)
    - [Desarrollo](#desarrollo)
  - [🧪 Testing](#-testing)
  - [🔧 Tecnologías Principales](#-tecnologías-principales)
  - [📖 Recursos Adicionales](#-recursos-adicionales)
  - [📄 Licencia](#-licencia)

## 🏗️ Arquitectura

Este proyecto implementa **Clean Architecture** con vertical slicing, organizando el código por características de negocio en lugar de capas técnicas. Cada módulo contiene sus propias capas de dominio, aplicación, infraestructura y presentación.

### Principios de Diseño

- **Clean Architecture**: Separación clara entre lógica de negocio y detalles de implementación
- **Domain-Driven Design**: El dominio como núcleo del diseño
- **Test-Driven Development**: Tests como guía del desarrollo
- **SOLID**: Principios de diseño orientado a objetos
- **Vertical Slicing**: Organización por features/módulos

Para más detalles sobre la arquitectura y patrones utilizados, consulta [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 📁 Estructura del Proyecto

```
hotel-booking-platform/
├── packages/
│   ├── core/                 # Lógica de negocio central
│   │   └── src/
│   │       ├── _shared/      # Componentes compartidos (VOs, base classes)
│   │       ├── auth/         # Módulo de autenticación (delegación externa)
│   │       ├── users/        # Módulo de usuarios (perfiles y roles)
│   │       ├── rooms/        # Módulo de habitaciones
│   │       ├── booking/      # Módulo de reservas
│   │       └── payments/     # Módulo de pagos
│   ├── api/                  # API REST pública
│   ├── webapp/               # Frontend para usuarios
│   └── admin/                # Frontend administrativo
├── docs/                     # Documentación del proyecto
└── e2e/                      # Tests end-to-end
```

### Estructura de un Módulo

Cada módulo sigue la misma estructura:

```
module/
├── domain/           # Entidades, VOs, eventos, errores
├── application/      # Casos de uso, DTOs, servicios
├── infrastructure/   # Repositorios, adaptadores externos
└── presentation/     # Controladores, validadores
```

## 📚 Documentación de Módulos

### Core Modules

- **[Shared](packages/core/src/_shared/README.md)**: Componentes base y value objects compartidos
- **[Auth](packages/core/src/auth/README.md)**: Autenticación delegada a proveedores externos
- **[Users](packages/core/src/users/README.md)**: Gestión de perfiles de usuario y roles
- **[Rooms](packages/core/src/rooms/README.md)**: Gestión de habitaciones del hotel
- **[Booking](packages/core/src/booking/README.md)**: Sistema de reservas

### Aplicaciones

- **API**: REST API con Express 5 y autenticación JWT
- **WebApp**: Aplicación web para usuarios finales
- **Admin**: Panel de administración

## 🚀 Inicio Rápido

### Requisitos

- Node.js 22.x o superior
- npm 10.x o superior
- MongoDB 7.x

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd hotel-booking-platform

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
```

### Desarrollo

```bash
# Ejecutar tests
npm test

# Ejecutar tests con cobertura
npm run test:coverage

# Linting y formateo
npm run lint
npm run format

# Construcción
npm run build
```

Para una guía completa de desarrollo, consulta [docs/DEVELOPMENT_GUIDE.md](docs/DEVELOPMENT_GUIDE.md).

## 🧪 Testing

El proyecto sigue TDD/BDD con diferentes niveles de testing:

- **Unit Tests**: Para entidades, value objects y casos de uso
- **Integration Tests**: Para repositorios y adaptadores
- **E2E Tests**: Para flujos completos de la API

Usamos Vitest como framework de testing con el patrón Given-When-Then.

## 🔧 Tecnologías Principales

- **Runtime**: Node.js + TypeScript
- **Testing**: Vitest
- **Linting**: Biome
- **Base de datos**: MongoDB
- **Autenticación**: Clerk
- **Pagos**: Stripe
- **API**: Express 5

## 📖 Recursos Adicionales

- [Arquitectura y Diseño](docs/ARCHITECTURE.md)
- [Guía de Desarrollo](docs/DEVELOPMENT_GUIDE.md)
- [Guía de Contribución](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.