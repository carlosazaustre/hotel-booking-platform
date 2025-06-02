# Users Module Documentation

User profile management following Clean Architecture and DDD principles.

**NOTE:** Authentication is now handled by the separate `auth` module. This module only manages user profile data and roles.

## Lenguaje Ubicuo

- **User**: Person registered in the system with profile information
- **UserId**: Unique identifier (UUID) for the user
- **Email**: Unique email address for the user
- **UserName**: Full name of the user
- **UserRole**: User role in the system (`guest`, `admin`)
- **User Profile**: Collection of user data excluding authentication

## Dominio

### User (Aggregate Root)

**Properties:**
- `id`: UserId
- `email`: Email  
- `name`: UserName
- `role`: UserRole
- `createdAt`: Date
- `updatedAt`: Date

**Business Rules:**
- Email must be unique in the system
- Default role is `guest`
- Only admins can create other admins
- User profiles are separate from authentication data

**Behaviors:**
- `updateProfile()`: Updates name and email
- `changeRole()`: Changes user role
- Creation emits UserRegisteredDomainEvent

### Value Objects

#### Email
**Rules:**
- Valid RFC 5322 format
- Maximum 254 characters
- Normalized to lowercase
- Immutable once created

#### UserName
**Rules:**
- Minimum 2, maximum 100 characters
- Only letters, spaces and name characters

#### UserRole
**Rules:**
- Allowed values: `guest`, `admin`
- Defines system permissions
- Query methods: `isAdmin()`, `canManageRooms()`, etc.

### Domain Events

- **UserRegisteredEvent**: Emitted when user profile is created
- **ProfileUpdatedEvent**: Emitted when profile is updated
- **RoleChangedEvent**: Emitted when role changes

### Domain Errors

- **InvalidEmailError**: Invalid email format
- **UserNotFoundError**: User doesn't exist
- **UserAlreadyExistsError**: Email already registered
- **InvalidUserNameError**: Invalid name
- **InvalidRoleError**: Invalid role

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

## Application Layer

### Use Cases

#### RegisterUserUseCase
**Purpose:** Register new user profile with external authentication.

**Dependencies:** 
- UserRepository
- AuthProvider (from auth module)

**Flow:**
1. Validate profile data
2. Check if user already exists
3. Register with external auth provider
4. Create user profile
5. Save user profile

### Integration with Auth Module

The users module now works in coordination with the auth module:

- **Registration Flow:** RegisterUserUseCase delegates authentication to AuthProvider
- **Authentication:** Handled entirely by auth module
- **User Management:** This module handles only profile and role data
- **Separation:** No password storage or authentication logic

```typescript
// Example usage
const authProvider = new ClerkAuthProvider();
const userRepository = new MongoUserRepository();
const registerUseCase = new RegisterUserUseCase(userRepository, authProvider);

const result = await registerUseCase.execute({
  email: "user@example.com",
  password: "password123", // Handled by auth provider
  name: "John Doe",
  role: "guest"
});
```

## Domain Services

No domain services in this module. Business logic is encapsulated in the User entity.