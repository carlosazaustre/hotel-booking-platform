# Test Style Guide

## Table of Contents

- [Test Style Guide](#test-style-guide)
  - [Table of Contents](#table-of-contents)
  - [Introduction](#introduction)
  - [Testing Principles](#testing-principles)
  - [Test Types and Structure](#test-types-and-structure)
  - [File and Naming Conventions](#file-and-naming-conventions)
  - [Test Organization](#test-organization)
  - [Writing Effective Tests](#writing-effective-tests)
  - [Mocks, Stubs, and Fakes](#mocks-stubs-and-fakes)
  - [Asynchronous Code Testing](#asynchronous-code-testing)
  - [Coverage and Quality Goals](#coverage-and-quality-goals)
  - [Examples](#examples)
    - [Example: AAA/BDD Pattern](#example-aaabdd-pattern)
    - [Example Error Assertion](#example-error-assertion)
  - [References](#references)

---

## Introduction

This guide defines best practices for writing tests in this project. We practice TDD/BDD and expect all code to be covered by unit, integration, and/or e2e tests as appropriate.

## Testing Principles

- Tests are first-class citizens: they should be readable, reliable, and maintainable.
- Favor small, isolated, deterministic tests.
- Every bug must have a corresponding regression test.
- Follow the **AAA** pattern: Arrange, Act, Assert.
- Prefer **Given-When-Then** BDD style for clarity.

## Test Types and Structure

- **Unit tests**: Test a single function/class in isolation (no I/O or external dependencies).
- **Integration tests**: Test multiple modules/components together, may use in-memory DBs/mocks.
- **End-to-end (e2e) tests**: Test the full stack (API, DB, etc.) as a user would.

## File and Naming Conventions

- Test files mirror the structure of source files.
- Name tests after the file or class under test, e.g. `user-service.spec.ts`
- Place tests alongside the file.
- Each test suite (`describe`) should have a clear, descriptive name.

## Test Organization

- Use `describe` to group related tests by class/module or scenario.
- Name test cases (`it`) to clearly describe behavior ("should return X when Y").
- Structure complex tests into helper functions (e.g. `givenValidUser()`)
- Keep tests independent; avoid relying on test order.

## Writing Effective Tests

- Always use Given/When/Then pattern:
  - **Given** (initial state), **When** (action), **Then** (expected outcome)
- One logical assertion per test; avoid testing multiple behaviors in one test.
- Use expressive matchers and avoid generic assertions.
- Avoid hardcoding test data; use builders/factories for setup.

## Mocks, Stubs, and Fakes

- Use mocks for dependencies/interfaces; never for domain logic.
- Use test doubles only for code outside the scope under test.
- Prefer explicit, type-safe mocks/stubs over implicit ones.
- Restore/cleanup all mocks after each test.

## Asynchronous Code Testing

- Use async/await in tests for clarity.
- Always assert async errors with `await expect(fn()).rejects.toThrow()`
- Never mix callback-style and promise-style in the same test.
- Ensure all async tests finish (avoid false positives from missing `await`).

## Coverage and Quality Goals

- 100% unit test coverage required for all new/changed code.
- Integration/e2e coverage to be defined per feature/module.
- Use mutation testing where possible.
- Never skip or comment out failing tests in main branches.

## Examples

### Example: AAA/BDD Pattern

```ts
describe('UserService', () => {
  describe('getUserById', () => {
    it('should return user when given a valid ID', async () => {
      // Given
      const userRepo = givenUserRepositoryWithUsers([mockUser()]);
      const service = new UserService(userRepo);
      // When
      const result = await service.getUserById('valid-id');
      // Then
      expect(result).toEqual(mockUser());
    });
  });
});
```

### Example Error Assertion

```ts
it('should throw UserNotFoundError when user does not exist', async () => {
  const userRepo = givenEmptyUserRepository();
  const service = new UserService(userRepo);

  await expect(service.getUserById('invalid-id')).rejects.toThrow(UserNotFoundError);
});
```

## References

- [Jest Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [Testing Library Docs](https://testing-library.com/docs/)
- [Given-When-Then Pattern](https://martinfowler.com/bliki/GivenWhenThen.html)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)