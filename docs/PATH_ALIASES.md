# TypeScript Path Aliases

This project now uses TypeScript path aliases to make imports cleaner and more maintainable.

## Available Aliases

The following aliases are configured and ready to use:

- `@/shared/*` → `src/contexts/shared/*` - Shared domain components, value objects, and utilities
- `@/auth/*` → `src/contexts/auth/*` - Authentication context
- `@/users/*` → `src/contexts/users/*` - Users context
- `@/rooms/*` → `src/contexts/rooms/*` - Rooms context
- `@/bookings/*` → `src/contexts/bookings/*` - Bookings context
- `@/payments/*` → `src/contexts/payments/*` - Payments context
- `@/test/*` → `src/__tests__/*` - Test fixtures and utilities

## Usage Examples

### Before (with relative imports)
```typescript
import { ValidationError } from "../../../_shared/validation/validation-error";
import { User } from "../../../users/domain/entities/user";
import { AuthToken } from "../../../auth/domain/value-objects/auth-token";
import { givenValidUserId } from "../../../__tests__/fixtures";
```

### After (with aliases)
```typescript
import { ValidationError } from "@/shared/validation/validation-error";
import { User } from "@/users/domain/entities/user";
import { AuthToken } from "@/auth/domain/value-objects/auth-token";
import { givenValidUserId } from "@/test/fixtures";
```

## Benefits

1. **Cleaner imports**: No more counting `../../../` levels
2. **Better refactoring**: Moving files doesn't break import paths
3. **Improved readability**: Clear indication of which module is being imported
4. **IDE support**: Better autocomplete and navigation

## Configuration

The aliases are configured in:

- `packages/core/tsconfig.json` - For TypeScript compilation (pointing to the new contexts structure)
- `vitest.config.ts` - For test runner (running from root with contexts structure)
- Build process uses `tsc-alias` to transform aliases in compiled output

## Development Workflow

All existing commands work the same:

```bash
# Testing (supports aliases)
npm test

# Building (transforms aliases to relative paths)
npm run build

# Linting (understands aliases)
npm run lint

# Formatting (organizes aliased imports)
npm run format
```

## Import Organization

Biome organizes imports in this order:

1. External libraries (e.g., `vitest`, `node:events`)
2. Aliased imports (`@/shared`, `@/auth`, etc.)
3. Relative imports (`./`, `../`)

Example of well-organized imports:
```typescript
import { vi } from "vitest";

import { ValidationError } from "@/shared/validation/validation-error";
import { User } from "@/users/domain/entities/user";
import { givenValidUserId } from "@/test/fixtures";

import { SomeLocalType } from "./local-file";
```

## Cross-module Imports

The aliases make cross-module imports much cleaner:

```typescript
// Users module importing from Auth module
import type { ProviderId } from "@/auth/domain/value-objects/provider-id";

// Bookings module importing from Rooms and Users
import type { Room } from "@/rooms/domain/entities/room";
import type { User } from "@/users/domain/entities/user";

// Any module importing shared utilities
import { Either } from "@/shared/domain/either";
import { Money } from "@/shared/value-objects/money";
```

This maintains the clean architecture dependency rules while making the code more readable.