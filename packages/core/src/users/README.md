# Users Module Documentation

Este módulo implementa la gestión de usuarios del sistema siguiendo los principios de Clean Architecture y DDD. Contiene toda la lógica de negocio relacionada con usuarios, autenticación, autorización y perfiles.

## Estructura del Módulo

```
users/
├── domain/
│   ├── entities/
│   │   └── User.ts
│   ├── errors/
│   │   ├── invalid-email.error.ts
│   │   ├── invalid-password.error.ts
│   │   ├── user-not-found.error.ts
│   │   ├── user-already-exists.error.ts
│   │   └── weak-password.error.ts
│   ├── events/
│   │   ├── user-created.event.ts
│   │   ├── user-updated.event.ts
│   │   └── password-changed.event.ts
│   ├── repositories/
│   │   └── user.repository.ts
│   └── value-objects/
│       ├── email.ts
│       ├── password.ts
│       ├── user-name.ts
│       └── user-role.ts
├── application/
│   ├── use-cases/
│   │   ├── create-user.usecase.ts
│   │   ├── authenticate-user.usecase.ts
│   │   ├── get-user-by-id.usecase.ts
│   │   ├── update-user-profile.usecase.ts
│   │   └── change-password.usecase.ts
│   └── dtos/
│       ├── create-user.dto.ts
│       ├── authenticate-user.dto.ts
│       ├── user.dto.ts
│       └── update-user.dto.ts
├── infrastructure/
│   ├── persistence/
│   │   ├── in-memory/
│   │   │   └── in-memory-user.repository.ts
│   │   └── mappers/
│   │       └── user.mapper.ts
│   ├── services/
│   │   ├── bcrypt-password.service.ts
│   │   └── jwt-token.service.ts
│   └── http/
│       ├── controllers/
│       │   └── user.controller.ts
│       └── routes/
│           └── user.routes.ts
└── README.md
```

---

## Lenguaje Ubicuo

- **User**: Persona registrada en el sistema que puede realizar reservas
- **UserId**: Identificador único (UUID) del usuario
- **Email**: Dirección de correo electrónico única del usuario
- **Password**: Contraseña hasheada del usuario
- **UserName**: Nombre completo del usuario
- **UserRole**: Rol del usuario en el sistema (`guest`, `admin`)
- **Authentication**: Proceso de verificar la identidad del usuario
- **Authorization**: Proceso de verificar los permisos del usuario
- **Profile**: Información personal del usuario

---

## Domain Components

### User Entity

Entidad principal que representa un usuario del sistema. Es un Aggregate Root que encapsula todas las reglas de negocio relacionadas con usuarios.

```ts
export class User extends AggregateRoot {
  private constructor(
    private readonly id: UserId,
    private email: Email,
    private password: Password,
    private name: UserName,
    private role: UserRole,
    private readonly createdAt: Date,
    private updatedAt: Date
  ) {
    super();
  }

  static create(props: UserProps): Either<ValidationError[], User>
  
  // Comportamientos
  changePassword(newPassword: Password): void
  updateProfile(name: UserName, email: Email): void
  changeRole(newRole: UserRole): void
  verifyPassword(plainPassword: string): boolean
}
```

### Value Objects

#### Email

Representa una dirección de correo electrónico válida.

```ts
export class Email extends ValueObject<string> {
  static create(value: string): Either<ValidationError[], Email>
}
```

**Reglas de negocio:**
- Debe seguir formato RFC 5322
- Es único en el sistema
- Se normaliza a lowercase
- Máximo 254 caracteres

#### Password

Encapsula una contraseña segura.

```ts
export class Password extends ValueObject<string> {
  static create(plainPassword: string): Either<ValidationError[], Password>
  static fromHash(hashedPassword: string): Password
  
  verify(plainPassword: string): boolean
}
```

**Reglas de negocio:**
- Mínimo 8 caracteres
- Debe contener mayúsculas, minúsculas y números
- Se almacena hasheada (bcrypt)
- No se puede recuperar el texto plano

#### UserName

Nombre completo del usuario.

```ts
export class UserName extends ValueObject<string> {
  static create(value: string): Either<ValidationError[], UserName>
}
```

**Reglas de negocio:**
- No puede estar vacío
- Mínimo 2 caracteres, máximo 100
- Solo permite letras, espacios y caracteres especiales de nombres

#### UserRole

Define el rol y permisos del usuario.

```ts
export enum UserRoleEnum {
  GUEST = "guest",
  ADMIN = "admin"
}

export class UserRole extends ValueObject<UserRoleEnum> {
  static create(value: string): Either<ValidationError[], UserRole>
  
  isAdmin(): boolean
  isGuest(): boolean
  canManageRooms(): boolean
  canViewAllBookings(): boolean
}
```

### Domain Events

#### UserCreatedEvent

Evento emitido cuando se registra un nuevo usuario.

```ts
export class UserCreatedEvent implements DomainEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly role: string,
    public readonly occurredOn: Date
  ) {}
}
```

#### PasswordChangedEvent

Evento emitido cuando un usuario cambia su contraseña.

```ts
export class PasswordChangedEvent implements DomainEvent {
  constructor(
    public readonly userId: string,
    public readonly occurredOn: Date
  ) {}
}
```

### Repository Interface

```ts
export interface UserRepository {
  save(user: User): Promise<void>;
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  exists(id: UserId): Promise<boolean>;
  existsByEmail(email: Email): Promise<boolean>;
}
```

---

## Application Layer

### Use Cases

#### CreateUserUseCase

Registra un nuevo usuario en el sistema.

```ts
export class CreateUserUseCase {
  execute(dto: CreateUserDTO): Promise<Either<ValidationError[], UserDTO>>
}
```

**Flujo:**
1. Valida que el email no esté registrado
2. Hashea la contraseña
3. Crea la entidad User con rol por defecto (guest)
4. Guarda en el repositorio
5. Emite evento `UserCreatedEvent`
6. Retorna DTO con los datos del usuario

#### AuthenticateUserUseCase

Autentica un usuario y genera token de acceso.

```ts
export class AuthenticateUserUseCase {
  execute(dto: AuthenticateUserDTO): Promise<Either<ValidationError[], AuthTokenDTO>>
}
```

**Flujo:**
1. Busca usuario por email
2. Verifica contraseña
3. Genera JWT token con claims
4. Retorna token y datos básicos del usuario

#### GetUserByIdUseCase

Obtiene un usuario por su ID.

```ts
export class GetUserByIdUseCase {
  execute(userId: string): Promise<Either<ValidationError[], UserDTO>>
}
```

#### UpdateUserProfileUseCase

Actualiza el perfil de un usuario.

```ts
export class UpdateUserProfileUseCase {
  execute(userId: string, dto: UpdateUserDTO): Promise<Either<ValidationError[], UserDTO>>
}
```

#### ChangePasswordUseCase

Cambia la contraseña de un usuario.

```ts
export class ChangePasswordUseCase {
  execute(userId: string, currentPassword: string, newPassword: string): Promise<Either<ValidationError[], void>>
}
```

### DTOs

#### CreateUserDTO

```ts
export interface CreateUserDTO {
  email: string;
  password: string;
  name: string;
  role?: string;
}
```

#### AuthenticateUserDTO

```ts
export interface AuthenticateUserDTO {
  email: string;
  password: string;
}
```

#### UserDTO

```ts
export interface UserDTO {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}
```

#### AuthTokenDTO

```ts
export interface AuthTokenDTO {
  token: string;
  expiresIn: number;
  user: UserDTO;
}
```

---

## Infrastructure Layer

### Persistence

#### InMemoryUserRepository

Implementación en memoria del repositorio para desarrollo y testing.

```ts
export class InMemoryUserRepository implements UserRepository {
  private users: Map<string, User> = new Map();
  
  async save(user: User): Promise<void>
  async findById(id: UserId): Promise<User | null>
  async findByEmail(email: Email): Promise<User | null>
  // ... resto de métodos
}
```

#### UserMapper

Convierte entre entidades de dominio y modelos de persistencia.

```ts
export class UserMapper {
  static toDomain(persistence: UserPersistence): User
  static toPersistence(domain: User): UserPersistence
  static toDTO(domain: User): UserDTO
}
```

### Services

#### BcryptPasswordService

Servicio para hashear y verificar contraseñas.

```ts
export class BcryptPasswordService implements PasswordService {
  async hash(plainPassword: string): Promise<string>
  async verify(plainPassword: string, hashedPassword: string): Promise<boolean>
}
```

#### JwtTokenService

Servicio para generar y verificar tokens JWT.

```ts
export class JwtTokenService implements TokenService {
  async generate(payload: TokenPayload): Promise<string>
  async verify(token: string): Promise<TokenPayload>
}
```

### HTTP Layer

#### UserController

Maneja las peticiones HTTP relacionadas con usuarios.

```ts
export class UserController {
  async register(req: Request, res: Response): Promise<void>
  async login(req: Request, res: Response): Promise<void>
  async getProfile(req: Request, res: Response): Promise<void>
  async updateProfile(req: Request, res: Response): Promise<void>
  async changePassword(req: Request, res: Response): Promise<void>
}
```

#### User Routes

Define las rutas HTTP del módulo.

```ts
// POST /users/register - Registrar nuevo usuario
// POST /users/login - Autenticar usuario
// GET /users/me - Obtener perfil del usuario autenticado
// PATCH /users/me - Actualizar perfil
// POST /users/me/change-password - Cambiar contraseña
```

---

## Testing

### Unit Tests

Ejemplo de test para User entity:

```ts
describe("User", () => {
  it("should create a valid user", () => {
    // Given
    const props = givenValidUserProps();
    
    // When
    const result = User.create(props);
    
    // Then
    expect(result.isRight()).toBe(true);
    const user = result.value as User;
    expect(user.email.value).toBe(props.email.toLowerCase());
  });

  it("should not create user with weak password", () => {
    // Given
    const props = givenValidUserProps({
      password: givenWeakPasswordString()
    });
    
    // When
    const result = User.create(props);
    
    // Then
    expect(result.isLeft()).toBe(true);
    expect(result.value).toContainEqual(
      expect.objectContaining({ 
        message: expect.stringContaining("password") 
      })
    );
  });
});
```

### Integration Tests

Ejemplo de test para AuthenticateUserUseCase:

```ts
describe("AuthenticateUserUseCase", () => {
  it("should authenticate user with valid credentials", async () => {
    // Given
    const repository = new InMemoryUserRepository();
    const passwordService = new BcryptPasswordService();
    const tokenService = new JwtTokenService();
    const useCase = new AuthenticateUserUseCase(repository, passwordService, tokenService);
    
    const user = await givenExistingUser(repository);
    const dto = {
      email: user.email,
      password: "validPassword123"
    };
    
    // When
    const result = await useCase.execute(dto);
    
    // Then
    expect(result.isRight()).toBe(true);
    const authToken = result.value as AuthTokenDTO;
    expect(authToken.token).toBeDefined();
    expect(authToken.user.email).toBe(dto.email);
  });
});
```

---

## Guías de Uso

### Registrar un nuevo usuario

```ts
const createUserUseCase = new CreateUserUseCase(userRepository);
const result = await createUserUseCase.execute({
  email: "user@example.com",
  password: "SecurePass123",
  name: "John Doe"
});

if (result.isLeft()) {
  // Manejar errores de validación
  console.error(result.value);
} else {
  // Usuario creado exitosamente
  const userDTO = result.value;
}
```

### Autenticar un usuario

```ts
const authUseCase = new AuthenticateUserUseCase(userRepository, passwordService, tokenService);
const result = await authUseCase.execute({
  email: "user@example.com",
  password: "SecurePass123"
});

if (result.isRight()) {
  const { token } = result.value;
  // Usar token para peticiones autenticadas
}
```

### Implementar middleware de autenticación

```ts
export const authMiddleware = (tokenService: TokenService) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.replace("Bearer ", "");
    
    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }
    
    try {
      const payload = await tokenService.verify(token);
      req.user = payload;
      next();
    } catch (error) {
      return res.status(401).json({ error: "Invalid token" });
    }
  };
};
```

---

## Consideraciones de Diseño

### Seguridad

- **Contraseñas**: Siempre hasheadas, nunca en texto plano
- **Tokens**: JWT con expiración configurable
- **Validación**: Estricta en el dominio antes de persistir
- **Autorización**: Basada en roles con permisos granulares

### Escalabilidad

- Separación entre autenticación y autorización
- Eventos de dominio para auditoría
- Caché de sesiones para reducir carga en BD

### Integración con otros módulos

- Los bookings referencian users por `UserId`
- Sistema de notificaciones escucha eventos de usuario
- Módulo de pagos vinculado a usuarios autenticados

### Extensibilidad futura

- OAuth2 / Social login
- Multi-factor authentication (MFA)
- Gestión de sesiones
- Recuperación de contraseña
- Verificación de email