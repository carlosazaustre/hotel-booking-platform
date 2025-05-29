# Id Value Object
## Documentación de diseño y uso
### ¿Qué es Id?

`Id` es un Value Object (VO) que encapsula el identificador único de una entidad (ej: `User`, `Room`,...). Implementa internamente una cadena UUID v4 válida, y proporciona una API explícita y segura para trabajar con identificadores de usuario dentro del dominio.

---

### ¿Por qué usamos un Value Object para el identificador de una entidad?
1. **Explicita el dominio y refuerza el Ubiquitous Language**
   - Al usar `Id` en vez de un `string` suelto, todos los desarrolladores y tests tienen claro cuándo están tratando con identificadores de entidad y no con otros datos.
   - Ayuda a comunicar claramente la intención en todo el código y refuerza la semántica del dominio.

2. **Seguridad y validación**
- Garantiza que los identificadores siempre sean UUID v4 válidos: previene errores y ataques por uso de IDs malformados o manipulados.
- Toda validación y normalización de IDs queda centralizada en el Value Object, evitando duplicar lógica por todo el código.

3. **Inmutabilidad y comparaciones**
- El VO es inmutable y provee un método `equals()` para comparar correctamente por valor, no por referencia.
- Permite comparar Ids de forma clara y segura: `user.id.equals(otherUser.id)`.

4. **Desacoplamiento y futuro**
- Si en el futuro se decide migrar de UUID a otro tipo de identificador (por ejemplo, IDs compuestos o snowflake), solo se debe modificar la implementación del VO, no todo el dominio.
- Aísla los detalles de implementación del identificador de las reglas de negocio y de la infraestructura.

5. **Integridad entre capas**
- El VO viaja por el dominio, la aplicación y la infraestructura (DTOs, persistencia), garantizando que solo IDs válidos llegan a las entidades y repositorios.
- Facilita la serialización/deserialización segura entre capas y hacia el exterior (APIs, DB).

---

### Interfaz pública de Id
- `static create(type: T, id?: string): Id<T> | ValidationError[]`:
  
  Crea un nuevo Id a partir de un UUID existente o genera uno nuevo aleatorio si no se proporciona argumento. Hay que indicar siempre el tipo (ej: `user`, `room`,...);

- `get value(): string`
  
  Devuelve la representación en string del identificador.

- `equals(other: Id<string>): boolean`

  Compara por valor y tipo dos Ids.

- `toString(): string`
  
  Devuelve el valor en string (para logs, serialization, etc).

### Ejemplo de uso
```ts
// Crear nuevo UserId generado automáticamente
const userId = Id.create("user") as UserId;

// Crear a partir de un string recibido (ejemplo, desde un repositorio o DTO)
const userIdFromRepo = Id.create('user', 'da0b8c0f-11ea-43c2-9b8a-7b4c5c2d3e9f');

// Comparar UserIds
if (user1.id.equals(user2.id)) {
  // Son el mismo usuario
}
```
---

### Recomendaciones de uso
- Siempre utiliza el Value Object `Id` en vez de pasar strings UUID sueltos entre entidades, repositorios, usecases y adaptadores.
- Los tests de entidades y use cases deben siempre trabajar con UserId, no con strings.
- No expongas UserId en la API pública como VO, sino como string serializado.

La validación y generación de nuevos IDs debe hacerse solo en el VO.

### Ventajas en Clean Architecture y DDD
- Refuerza la separación de capas: la infraestructura (ej: Mongo, Postgres, etc.) nunca debe dictar el formato del identificador a la capa de dominio.
- El dominio es autónomo: puede decidir la política de identificación sin depender de decisiones técnicas externas.
- Los repositorios y agregados son más seguros y explícitos.

---

## Value Object Base Class

Todos los Value Objects del dominio extienden de la clase base `ValueObject<T>` que proporciona:

- **Inmutabilidad**: Los Value Objects se congelan en el constructor
- **Getter `value`**: Acceso al valor interno
- **Método `equals()`**: Comparación por valor
- **Método `toString()`**: Representación en string
- **Patrón factory `create()`**: Validación y creación con manejo de errores

### Creación de nuevos Value Objects

Para crear un nuevo Value Object:

1. Extender de `ValueObject<T>` donde T es el tipo del valor interno
2. Constructor privado que llama a `super(value)`
3. Implementar método estático `create()` con validaciones
4. Opcionalmente override `equals()` o `toString()` si se necesita lógica especial

Ejemplo:
```ts
export class Money extends ValueObject<number> {
  private constructor(value: number) {
    super(value);
  }

  static create(amount: number): Money | ValidationError[] {
    const errors: ValidationError[] = [];
    
    if (amount < 0) {
      errors.push(new NegativeAmountError());
      return errors;
    }

    return new Money(Math.round(amount * 100) / 100);
  }

  toString(): string {
    return `€${this._value.toFixed(2)}`;
  }
}
```
