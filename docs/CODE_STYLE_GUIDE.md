# Code Style Guide

## Table of Contents

- [Code Style Guide](#code-style-guide)
  - [Table of Contents](#table-of-contents)
  - [Introduction](#introduction)
  - [General Principles](#general-principles)
  - [Project Structure](#project-structure)
  - [Naming Conventions](#naming-conventions)
  - [File and Folder Organization](#file-and-folder-organization)
  - [Imports and Exports](#imports-and-exports)
  - [TypeScript Specifics](#typescript-specifics)
  - [Formatting Rules](#formatting-rules)
  - [Error Handling](#error-handling)
  - [Documentation](#documentation)
  - [Architectural Patterns](#architectural-patterns)

---

## Introduction

This code style guide defines the standards for developing and maintaining code in this Node.js + TypeScript project, which follows Clean Architecture, DDD, and TDD principles. All contributors are expected to follow these guidelines for readability, maintainability, and scalability.

## General Principles

- **Follow SOLID Principles**
- Prefer composition over inheritance
- Write clear, self-documenting code
- Strive for simplicity
- Each function/class/module should have a single responsibility
- Respect boundaries between architecture layers

## Project Structure

- Organize by bounded context (vertical slicing)
- Follow Clean Architecture: `domain/`, `application/`, `infrastructure/` (when needed)
- Each context has its own clear structure

Example:
```
- src/
  - contexts/
    - users/
      - domain/
      - application/
    - bookings/
      - domain/
      - application/
    - shared/
      - domain/
      - validation/
      - errors/
```


## Naming Conventions

- **Files and Folders:** kebab-case (e.g. `user-repository.ts`)
- **Classes & Types:** PascalCase (e.g. `UserService`)
- **Interfaces:** Prefix with `I` if not used as a type (e.g. `IUserRepository`)
- **Variables & Functions:** camelCase (e.g. `getUserById`)
- **Constants:** UPPER_SNAKE_CASE (e.g. `MAX_PAGE_SIZE`)
- **DTOs:** Suffix with `DTO` (e.g. `CreateUserDTO`)
- **Errors:** File Suffix with `error` (e.g. `invalid-email-format.error.ts`)
- **Use Cases:**: File Suffix with `usecase` (e.g. `get-available-rooms.usecase.ts`)

## File and Folder Organization

- One top-level class, interface, or type per file.
- Co-locate unit tests with the file.
- Group related files by feature, not by technical type.
- Prefer smaller, more focused files over large files.

## Imports and Exports

- Use ESM syntax (`import/export`)
- Order: built-in → external → internal modules
- Group and alphabetize imports within each group
- Prefer named exports; avoid default exports unless exporting a single class or function per file

Example:

```ts
import fs from 'fs';
import express from 'express';

import { UserRepository } from '../../users/infrastructure/user-repository';
import { CreateUserUseCase } from '../../users/application/create-user.usecase';
```

## TypeScript Specifics

- Always define explicit types and interfaces
- Enable `strict` mode in tsconfig.json
- Never use `any`. Use generics, union types, or `unknown` + type guards
- Use enums for limited set of options, union types for short sets
- Prefer `readonly` for immutable properties
- Favor type-safe utility functions

## Formatting Rules

- Use Biome for code formatting and linting. Follow `biome.json` config
- Recommended rules (Airbnb/Google/TypeScript)
- 2 spaces for indentation
- Max line length: 120 chars
- Always use trailing commas in multiline objects/arrays
- Use single double cuotes.
- Semicolons are required
   
## Error Handling

- Use typed error classes. Extend the built-in `Error`
- Never swallow errors; handle or propagate them
- Log errors using a central logger (never console.log in production)
- Return value/result objects for domain/application errors
- Avoid exceptions for flow control

Example:

```ts
class UserNotFoundError extends Error {
  constructor(userId: string) {
    super(`User with id ${userId} not found`);
    this.name = 'UserNotFoundError';
  }
}
```

## Documentation

- Use TSDoc/JSDoc for public APIs, classes, and exported functions
- Document assumptions, side effects, and usage examples when non-obvious
- Keep inline comments minimal and meaningful
- Always document exported types and interfaces

Example:

```ts
/**
 * Retrieves a user by their ID.
 * @param userId - The unique identifier of the user.
 * @throws {UserNotFoundError} if user does not exist.
 */
getUserById(userId: string): Promise<User>;
```

## Architectural Patterns

- Use Dependency Injection for all cross-layer dependencies
- Repositories always accept and return entities/value objects
- Use DTOs for application/infrastructure boundaries, never leak entities outside domain
- Use factories and builders for entity/value object creation
- Ensure the domain layer is pure and framework-agnostic
- Never import from infrastructure or application in the domain layer
- More details about this specific project on [Architecture File](../architecture.md);