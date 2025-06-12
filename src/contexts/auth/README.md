# Documentación del Contexto Auth

Contexto de autenticación para delegar la autenticación a proveedores externos (Clerk, Auth0, etc.) siguiendo principios de Arquitectura Limpia y DDD.

## Lenguaje Ubicuo

- **AuthProvider**: Interfaz para proveedores de autenticación externos
- **AuthToken**: Objeto de valor que representa tokens de autenticación
- **Authentication**: Proceso de verificar la identidad del usuario a través del proveedor externo
- **Token Verification**: Proceso de validar tokens de autenticación
- **External Provider**: Servicio de autenticación de terceros (Clerk, Auth0, AWS Cognito, etc.)

## Dominio

### Interfaz AuthProvider

La abstracción principal que permite cambiar entre diferentes proveedores de autenticación.

**Métodos Clave:**
- `authenticate()`: Verificar credenciales y devolver userId
- `verifyToken()`: Validar tokens de autenticación
- `register()`: Registrar nuevos usuarios con el proveedor
- `logout()`: Invalidar sesiones de usuario
- `refreshToken()`: Refrescar tokens expirados

### Objetos de Valor

#### AuthToken
**Propósito:** Encapsula la validación y operaciones de tokens de autenticación.

**Reglas:**
- Debe ser una cadena no vacía
- Longitud máxima de 2048 caracteres
- Proporciona detección de formato JWT
- Representación segura de cadena (enmascarada)

**Métodos:**
- `isJWT()`: Detecta formato JWT
- `toString()`: Representación enmascarada por seguridad

### Errores de Dominio

- **InvalidAuthTokenError**: El formato del token es inválido
- **AuthenticationFailedError**: La verificación de credenciales falló
- **TokenVerificationFailedError**: La validación del token falló
- **AuthProviderUnavailableError**: El proveedor externo no está disponible

## Servicios de Dominio

La interfaz AuthProvider actúa como el servicio de dominio principal para operaciones de autenticación.

## Aplicación

### Casos de Uso

#### AuthenticateUserUseCase
**Propósito:** Autenticar credenciales de usuario a través del proveedor externo.

**Entrada:** `AuthenticateUserDTO` (email, password)
**Salida:** `AuthenticationResultDTO` o `ValidationError`

**Flujo:**
1. Validar datos de entrada usando objetos de valor
2. Delegar al AuthProvider
3. Devolver resultado o error

#### VerifyTokenUseCase
**Propósito:** Verificar tokens de autenticación a través del proveedor externo.

**Entrada:** `VerifyTokenDTO` (token)
**Salida:** `TokenVerificationResultDTO` o `ValidationError`

**Flujo:**
1. Validar formato del token usando objeto de valor
2. Delegar al AuthProvider
3. Devolver resultado de verificación

### DTOs

- **AuthenticateUserDTO**: Email y contraseña para autenticación
- **AuthenticationResultDTO**: Estado de éxito y userId
- **VerifyTokenDTO**: Cadena de token para verificación
- **TokenVerificationResultDTO**: Resultado de validación con userId

## Infraestructura

### MockAuthProvider
**Propósito:** Implementación de prueba para desarrollo y testing.

**Características:**
- Almacenamiento de credenciales en memoria
- Simulación de expiración de tokens
- Simulación de registro de usuarios
- Métodos de ayuda para testing

### Proveedores Futuros
- **ClerkAuthProvider**: Integración con Clerk
- **Auth0Provider**: Integración con Auth0
- **CognitoProvider**: Integración con AWS Cognito

## Integración con el Módulo Users

El módulo auth está diseñado para trabajar junto al módulo users:

- **Módulo Auth**: Maneja autenticación a través de proveedores externos
- **Módulo Users**: Gestiona perfiles de usuario, roles y datos de negocio
- **Separación**: El módulo users no almacena contraseñas ni maneja autenticación
- **Integración**: El userId del módulo auth se vincula con la entidad User

## Ejemplo de Uso

```typescript
// Configuración
const authProvider = new ClerkAuthProvider();
const authenticateUseCase = new AuthenticateUserUseCase(authProvider);
const verifyTokenUseCase = new VerifyTokenUseCase(authProvider);

// Autenticación
const authResult = await authenticateUseCase.execute({
  email: "user@example.com",
  password: "password123"
});

// Verificación de token
const tokenResult = await verifyTokenUseCase.execute({
  token: "jwt.token.here"
});
```

## Testing

- **Pruebas Unitarias**: Todos los objetos de valor y casos de uso
- **Pruebas de Integración**: Con proveedores mock
- **Fixtures de Prueba**: Funciones de ayuda para datos de prueba
- **Cobertura**: Lógica completa de dominio y aplicación

## Consideraciones de Seguridad

- Los tokens están enmascarados en representaciones de cadena
- No se almacenan credenciales en este módulo
- Toda autenticación se delega a proveedores externos
- Manejo adecuado de errores sin filtración de información
- La validación de tokens incluye verificaciones de formato y expiración