# Documentación del Contexto Users

Gestión de perfiles de usuario siguiendo principios de Arquitectura Limpia y DDD.

**NOTA:** La autenticación ahora es manejada por el contexto `auth` separado. Este contexto solo gestiona datos de perfil de usuario y roles.

## Lenguaje Ubicuo

- **User**: Persona registrada en el sistema con información de perfil
- **UserId**: Identificador único (UUID) para el usuario
- **Email**: Dirección de email única para el usuario
- **UserName**: Nombre completo del usuario
- **UserRole**: Rol del usuario en el sistema (`guest`, `admin`)
- **User Profile**: Colección de datos del usuario excluyendo autenticación

## Dominio

### User (Raíz de Agregado)

**Propiedades:**
- `id`: UserId
- `email`: Email  
- `name`: UserName
- `role`: UserRole
- `createdAt`: Date
- `updatedAt`: Date

**Reglas de Negocio:**
- El email debe ser único en el sistema
- El rol por defecto es `guest`
- Solo los admins pueden crear otros admins
- Los perfiles de usuario están separados de los datos de autenticación

**Comportamientos:**
- `updateProfile()`: Actualiza nombre y email
- `changeRole()`: Cambia el rol del usuario
- La creación emite UserRegisteredDomainEvent

### Objetos de Valor

#### Email
**Reglas:**
- Formato RFC 5322 válido
- Máximo 254 caracteres
- Normalizado a minúsculas
- Inmutable una vez creado

#### UserName
**Reglas:**
- Mínimo 2, máximo 100 caracteres
- Solo letras, espacios y caracteres de nombre

#### UserRole
**Reglas:**
- Valores permitidos: `guest`, `admin`
- Define permisos del sistema
- Métodos de consulta: `isAdmin()`, `canManageRooms()`, etc.

### Eventos de Dominio

- **UserRegisteredEvent**: Emitido cuando se crea el perfil de usuario
- **ProfileUpdatedEvent**: Emitido cuando se actualiza el perfil
- **RoleChangedEvent**: Emitido cuando cambia el rol

### Errores de Dominio

- **InvalidEmailError**: Formato de email inválido
- **UserNotFoundError**: El usuario no existe
- **UserAlreadyExistsError**: Email ya registrado
- **InvalidUserNameError**: Nombre inválido
- **InvalidRoleError**: Rol inválido

### Interfaz de Repositorio

```typescript
interface UserRepository {
  save(user: User): Promise<void>
  findById(id: UserId): Promise<User | null>
  findByEmail(email: Email): Promise<User | null>
  exists(id: UserId): Promise<boolean>
  existsByEmail(email: Email): Promise<boolean>
}
```

## Capa de Aplicación

### Casos de Uso

#### RegisterUserUseCase
**Propósito:** Registrar nuevo perfil de usuario con autenticación externa.

**Dependencias:** 
- UserRepository
- AuthProvider (del módulo auth)

**Flujo:**
1. Validar datos de perfil
2. Verificar si el usuario ya existe
3. Registrar con proveedor de auth externo
4. Crear perfil de usuario
5. Guardar perfil de usuario

### Integración con Módulo Auth

El módulo users ahora trabaja en coordinación con el módulo auth:

- **Flujo de Registro:** RegisterUserUseCase delega autenticación al AuthProvider
- **Autenticación:** Manejada completamente por el módulo auth
- **Gestión de Usuarios:** Este módulo maneja solo datos de perfil y rol
- **Separación:** Sin almacenamiento de contraseñas o lógica de autenticación

```typescript
// Ejemplo de uso
const authProvider = new ClerkAuthProvider();
const userRepository = new MongoUserRepository();
const registerUseCase = new RegisterUserUseCase(userRepository, authProvider);

const result = await registerUseCase.execute({
  email: "user@example.com",
  password: "password123", // Manejado por el proveedor auth
  name: "John Doe",
  role: "guest"
});
```

## Servicios de Dominio

No hay servicios de dominio en este módulo. La lógica de negocio está encapsulada en la entidad User.