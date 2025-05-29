# Commit Message Style Guide

## Table of Contents

- [Commit Message Style Guide](#commit-message-style-guide)
  - [Table of Contents](#table-of-contents)
  - [Introduction](#introduction)
  - [General Rules](#general-rules)
  - [Conventional Commits Format](#conventional-commits-format)
  - [Types](#types)
  - [Scopes](#scopes)
  - [Breaking Changes](#breaking-changes)
  - [Examples](#examples)
  - [Best Practices](#best-practices)
  - [References](#references)

---

## Introduction

We follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification for all commit messages. This standard improves readability, traceability, and enables automated releases and changelogs.

## General Rules

- Separate subject from body with a blank line
- Limit subject line to 72 characters
- Use the imperative mood in the subject (e.g. "fix", not "fixed" or "fixes")
- Do not capitalize type or scope
- Do not end subject with a period

## Conventional Commits Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

- `type`: The kind of change (see [Types](#types))
- `scope`: What module/feature is affected (optional but recommended)
- `description`: Short summary of the change
- `body`: Detailed motivation and context (optional, for complex changes)
- `footer`: Used for BREAKING CHANGE or issue references

## Types

- **feat:**     A new feature
- **fix:**      A bug fix
- **docs:**     Documentation only changes
- **style:**    Changes that do not affect the meaning of the code (formatting, etc)
- **refactor:** A code change that neither fixes a bug nor adds a feature
- **perf:**     A code change that improves performance
- **test:**     Adding or correcting tests
- **build:**    Changes to build tools or dependencies
- **ci:**       CI/CD related changes
- **chore:**    Other changes that don't modify src or test files
- **revert:**   Reverts a previous commit

## Scopes

Scope is **optional but highly recommended**. Use the affected module/feature, e.g.:

- `users`
- `auth`
- `products`
- `infrastructure`
- `application`
- `domain`
- `deps`
- `tests`
- `config`
- `docs`

Example: `feat(users): add password reset endpoint`

## Breaking Changes

- Use `BREAKING CHANGE:` in the footer to indicate an incompatible API change.
- The body should explain what breaks and how to migrate.
- Example:

```
feat(auth): migrate to JWT-based sessions

BREAKING CHANGE: API now requires JWT token instead of session cookie.
See migration guide in docs/auth.md.
```
## Examples

```
feat(users): add password reset endpoint
fix(products): correct price calculation for bulk orders
docs: update README with installation instructions
refactor(infrastructure): extract AWS S3 adapter
test(users): add integration tests for registration flow
ci: add workflow for automated testing
chore: update dependencies
revert: revert "feat(auth): add OAuth2 support"
```


## Best Practices

- Make each commit a single logical change.
- Use the body to explain **why** not just **what** for non-trivial changes.
- Reference issues in the footer when applicable: `Closes #123`
- Proofread commit messages before pushing.
- Use commits to tell the story of your change.

## References

- [Conventional Commits](https://www.conventionalcommits.org/)
- [How to Write a Git Commit Message (Chris Beams)](https://chris.beams.io/posts/git-commit/)
- [Angular Commit Guidelines](https://github.com/angular/angular/blob/main/CONTRIBUTING.md#commit)

---

