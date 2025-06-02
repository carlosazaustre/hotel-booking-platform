# Auth Module Documentation

Authentication module for delegating authentication to external providers (Clerk, Auth0, etc.) following Clean Architecture and DDD principles.

## Lenguaje Ubicuo

- **AuthProvider**: Interface for external authentication providers
- **AuthToken**: Value object representing authentication tokens
- **Authentication**: Process of verifying user identity through external provider
- **Token Verification**: Process of validating authentication tokens
- **External Provider**: Third-party authentication service (Clerk, Auth0, AWS Cognito, etc.)

## Dominio

### AuthProvider Interface

The core abstraction that allows switching between different authentication providers.

**Key Methods:**
- `authenticate()`: Verify credentials and return userId
- `verifyToken()`: Validate authentication tokens
- `register()`: Register new users with provider
- `logout()`: Invalidate user sessions
- `refreshToken()`: Refresh expired tokens

### Value Objects

#### AuthToken
**Purpose:** Encapsulates authentication token validation and operations.

**Rules:**
- Must be non-empty string
- Maximum length of 2048 characters
- Provides JWT format detection
- Secure string representation (masked)

**Methods:**
- `isJWT()`: Detects JWT format
- `toString()`: Masked representation for security

### Errors de Dominio

- **InvalidAuthTokenError**: Token format is invalid
- **AuthenticationFailedError**: Credentials verification failed
- **TokenVerificationFailedError**: Token validation failed
- **AuthProviderUnavailableError**: External provider is unreachable

## Servicios de Dominio

The AuthProvider interface acts as the primary domain service for authentication operations.

## Aplicación

### Use Cases

#### AuthenticateUserUseCase
**Purpose:** Authenticate user credentials through external provider.

**Input:** `AuthenticateUserDTO` (email, password)
**Output:** `AuthenticationResultDTO` or `ValidationError`

**Flow:**
1. Validate input data
2. Delegate to AuthProvider
3. Return result or error

#### VerifyTokenUseCase
**Purpose:** Verify authentication tokens through external provider.

**Input:** `VerifyTokenDTO` (token)
**Output:** `TokenVerificationResultDTO` or `ValidationError`

**Flow:**
1. Validate token format
2. Delegate to AuthProvider
3. Return verification result

### DTOs

- **AuthenticateUserDTO**: Email and password for authentication
- **AuthenticationResultDTO**: Success status and userId
- **VerifyTokenDTO**: Token string for verification
- **TokenVerificationResultDTO**: Validation result with userId

### Application Errors

- **ApplicationAuthenticationError**: Authentication failure at application level
- **ApplicationTokenVerificationError**: Token verification failure at application level

## Infraestructura

### MockAuthProvider
**Purpose:** Test implementation for development and testing.

**Features:**
- In-memory credential storage
- Token expiration simulation
- User registration simulation
- Helper methods for testing

### Future Providers
- **ClerkAuthProvider**: Integration with Clerk
- **Auth0Provider**: Integration with Auth0
- **CognitoProvider**: Integration with AWS Cognito

## Integration with Users Module

The auth module is designed to work alongside the users module:

- **Auth Module**: Handles authentication through external providers
- **Users Module**: Manages user profiles, roles, and business data
- **Separation**: Users module does not store passwords or handle authentication
- **Integration**: userId from auth module links to User entity

## Usage Example

```typescript
// Setup
const authProvider = new ClerkAuthProvider();
const authenticateUseCase = new AuthenticateUserUseCase(authProvider);
const verifyTokenUseCase = new VerifyTokenUseCase(authProvider);

// Authentication
const authResult = await authenticateUseCase.execute({
  email: "user@example.com",
  password: "password123"
});

// Token verification
const tokenResult = await verifyTokenUseCase.execute({
  token: "jwt.token.here"
});
```

## Testing

- **Unit Tests**: All value objects and use cases
- **Integration Tests**: With mock providers
- **Test Fixtures**: Helper functions for test data
- **Coverage**: Complete domain and application logic

## Security Considerations

- Tokens are masked in string representations
- No credentials stored in this module
- All authentication delegated to external providers
- Proper error handling without information leakage
- Token validation includes format and expiration checks