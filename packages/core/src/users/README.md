# Users Module Documentation

Gestión de usuarios del sistema siguiendo Clean Architecture y DDD.

## Lenguaje Ubicuo

- **User**: Persona registrada en el sistema que puede realizar reservas
- **UserId**: Identificador único (UUID) del usuario
- **Email**: Dirección de correo electrónico única del usuario
- **Password**: Contraseña hasheada del usuario
- **UserName**: Nombre completo del usuario
- **UserRole**: Rol del usuario en el sistema (`guest`, `admin`)
- **Authentication**: Proceso de verificar la identidad del usuario
- **Authorization**: Proceso de verificar los permisos del usuario

## Dominio

### User (Aggregate Root)

**Propiedades:**
- `id`: UserId
- `email`: Email
- `password`: Password
- `name`: UserName
- `role`: UserRole
- `createdAt`: Date
- `updatedAt`: Date

**Reglas de negocio:**
- Email debe ser único en el sistema
- Password debe cumplir requisitos de seguridad
- Rol por defecto es `guest`
- Solo admins pueden crear otros admins

**Comportamientos:**
- `changePassword()`: Cambia la contraseña emitiendo evento
- `updateProfile()`: Actualiza nombre y email
- `changeRole()`: Cambia el rol del usuario
- `verifyPassword()`: Verifica contraseña en texto plano

### Value Objects

#### Email
**Reglas:**
- Formato RFC 5322 válido
- Máximo 254 caracteres
- Se normaliza a lowercase
- Inmutable una vez creado

#### Password
**Reglas:**
- Mínimo 8 caracteres
- Debe contener mayúsculas, minúsculas y números
- Se almacena hasheada con bcrypt
- No recuperable en texto plano

#### UserName
**Reglas:**
- Mínimo 2, máximo 100 caracteres
- Solo letras, espacios y caracteres de nombres

#### UserRole
**Reglas:**
- Valores permitidos: `guest`, `admin`
- Define permisos del sistema
- Métodos de consulta: `isAdmin()`, `canManageRooms()`, etc.

### Eventos de Dominio

- **UserCreatedEvent**: Emitido al registrar usuario
- **PasswordChangedEvent**: Emitido al cambiar contraseña
- **ProfileUpdatedEvent**: Emitido al actualizar perfil
- **RoleChangedEvent**: Emitido al cambiar rol

### Errores de Dominio

- **InvalidEmailError**: Email con formato inválido
- **WeakPasswordError**: Contraseña no cumple requisitos
- **UserNotFoundError**: Usuario no existe
- **UserAlreadyExistsError**: Email ya registrado
- **InvalidUserNameError**: Nombre inválido
- **InvalidRoleError**: Rol no permitido

### Repository Interface

```typescript
interface UserRepository {
  save(user: User): Promise<void>
  findById(id: UserId): Promise<User | null>
  findByEmail(email: Email): Promise<User | null>
  exists(id: UserId): Promise<boolean>
  existsByEmail(email: Email): Promise<boolean>
}
```

## Servicios de Dominio

No hay servicios de dominio en este módulo. La lógica está encapsulada en la entidad User.