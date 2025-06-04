# JSDoc Documentation

This project uses JSDoc comments to document all public APIs, classes, interfaces, and exported functions. The documentation is automatically generated using TypeDoc.

## Generating Documentation

To generate the HTML documentation:

```bash
# Generate documentation for all packages
npm run docs

# Or generate documentation for the core package only
cd packages/core && npm run docs
```

The generated documentation will be available in `packages/core/docs/index.html`.

## Documentation Standards

All JSDoc comments should be written in English and follow these guidelines:

### Classes and Interfaces

```typescript
/**
 * Brief description of what the class does.
 * 
 * More detailed explanation of the class purpose, rules, and behavior.
 * Include business rules and constraints when applicable.
 * 
 * @example
 * ```typescript
 * const instance = new MyClass(param1, param2);
 * console.log(instance.someMethod());
 * ```
 */
export class MyClass {
```

### Methods and Functions

```typescript
/**
 * Brief description of what the method does.
 * 
 * @param paramName - Description of the parameter
 * @param optionalParam - Description of optional parameter (optional)
 * @returns Description of what the method returns
 * @throws {ErrorType} Description of when this error is thrown
 * 
 * @example
 * ```typescript
 * const result = myMethod("value", 123);
 * if (result.isRight()) {
 *   console.log('Success:', result.getRight());
 * }
 * ```
 */
public myMethod(paramName: string, optionalParam?: number): Either<Error, string> {
```

### Value Objects and Entities

```typescript
/**
 * Represents [domain concept] as a value object/entity.
 * 
 * Rules:
 * - List business rules here
 * - Include validation constraints
 * - Mention behavior characteristics
 * 
 * @example
 * ```typescript
 * const valueObject = MyValueObject.create("input");
 * if (valueObject.isRight()) {
 *   console.log('Valid:', valueObject.getRight().value);
 * }
 * ```
 */
```

### Error Classes

```typescript
/**
 * Error thrown when [specific condition occurs].
 */
export class MyCustomError extends ValidationError {
```

### Domain Events

```typescript
/**
 * Domain event fired when [business event occurs].
 * 
 * This event contains [describe payload] and can be used by
 * [describe use cases for the event].
 * 
 * @example
 * ```typescript
 * const event = new MyDomainEvent(aggregateId, data);
 * console.log(event.eventName()); // "domain.event"
 * ```
 */
```

## Coverage Status

The following components have been documented with JSDoc:

### Core Domain Components
- ✅ Base classes (ValueObject, AggregateRoot, Id)
- ✅ Domain events interface
- ✅ Money value object
- ✅ Core error classes

### Users Module
- ✅ User entity (already documented)
- ✅ Email value object
- ✅ Password value object
- ✅ UserId value object
- ✅ UserRepository interface (already documented)
- ✅ User registration event
- ✅ GetUserByIdUseCase
- ✅ GetUserByEmailUseCase
- ✅ RegisterUserUseCase (already documented)
- ✅ RegisterUserDTO
- ✅ Email validation errors

### Rooms Module
- ✅ Room entity (already documented)
- ✅ Capacity value object
- ✅ RoomType value object
- ✅ RoomStatus value object
- ✅ RoomNumber value object
- ✅ RoomId value object
- ✅ Room capacity errors

### Bookings Module
- ✅ BookingId value object
- ✅ BookingStatus value object
- ✅ DateRange value object
- ✅ BookingPriceCalculatorService

### Payments Module
- ✅ PaymentRepository interface (already documented)
- ✅ PaymentId value object
- ✅ Provider value object

### Still Need Documentation
- Auth module value objects and errors
- Additional error classes across modules
- Some application layer components
- Infrastructure layer components
- Domain events for rooms, bookings, and payments

## Viewing Documentation

After running `npm run docs`, open `packages/core/docs/index.html` in your browser to view the generated documentation.

The documentation includes:
- Class and interface hierarchies
- Method signatures with parameter types
- Return types and descriptions
- Usage examples
- Cross-references between related components

## Contributing

When adding new classes, methods, or interfaces:

1. Always add comprehensive JSDoc comments
2. Include usage examples where helpful
3. Document business rules and constraints
4. Use `@param`, `@returns`, `@throws`, and `@example` tags appropriately
5. Regenerate documentation to verify formatting: `npm run docs`

## TypeDoc Configuration

Documentation is generated using TypeDoc with the following configuration:
- Entry point strategy: expand (includes all source files)
- Excludes private and internal members
- Outputs to `docs/` directory (ignored by git)
- Generates HTML format with navigation