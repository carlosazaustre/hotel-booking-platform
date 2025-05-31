# Contributing to Hotel Booking Platform

Thank you for your interest in contributing to this project! This guide will help you get started.

## Table of Contents

- [Contributing to Hotel Booking Platform](#contributing-to-hotel-booking-platform)
  - [Table of Contents](#table-of-contents)
  - [Code of Conduct](#code-of-conduct)
  - [How to Contribute](#how-to-contribute)
  - [Development Process](#development-process)
    - [Branch Naming](#branch-naming)
  - [Pull Request Process](#pull-request-process)
    - [PR Title Format](#pr-title-format)
  - [Coding Standards](#coding-standards)
  - [Commit Messages](#commit-messages)
  - [Testing Guidelines](#testing-guidelines)
  - [Documentation](#documentation)
  - [Questions?](#questions)

## Code of Conduct

This project adheres to a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## How to Contribute

1. **Fork the repository** and create your branch from `main`
2. **Follow the setup guide** in [DEVELOPMENT_GUIDE.md](docs/DEVELOPMENT_GUIDE.md)
3. **Make your changes** following our coding standards
4. **Write/update tests** as needed
5. **Update documentation** if you change APIs or add features
6. **Submit a Pull Request**

## Development Process

We use GitHub Flow:

1. Create a feature branch from `main`
2. Make changes in your branch
3. Open a Pull Request
4. Code review
5. Merge to `main`

### Branch Naming

- `feat/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation only
- `refactor/description` - Code refactoring
- `test/description` - Adding tests
- `chore/description` - Maintenance tasks

## Pull Request Process

1. **Update the README.md** with details of changes if needed
2. **Ensure all tests pass** locally and in CI
3. **Follow the PR template** when creating your pull request
4. **Request reviews** from maintainers
5. **Address feedback** promptly

### PR Title Format

Follow conventional commits format:
```
type(scope): description

Example: feat(booking): add room availability check
```

## Coding Standards

Please follow our [Code Style Guide](docs/CODE_STYLE_GUIDE.md) which includes:

- TypeScript best practices
- Clean Architecture principles
- DDD patterns
- File naming conventions
- Import ordering

## Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance

## Testing Guidelines

- Write tests for all new features
- Maintain test coverage above 80%
- Follow Given-When-Then pattern
- Use test fixtures and builders

```typescript
describe("Feature", () => {
  it("should behave correctly", () => {
    // Given
    const input = TestBuilder.create().build();
    
    // When
    const result = feature.execute(input);
    
    // Then
    expect(result).toEqual(expected);
  });
});
```

## Documentation

- Update relevant READMEs
- Add JSDoc comments for public APIs
- Update architecture docs for significant changes
- Include examples for new features

## Questions?

Feel free to open an issue for any questions or join our discussions.