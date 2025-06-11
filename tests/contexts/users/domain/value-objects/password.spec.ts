import { givenPasswordsWithoutComplexity, givenValidPasswordString, givenWeakPasswordString } from "@/test/fixtures";
import { Password } from "@/users/domain/value-objects/password";

describe("Password - Value Object", () => {
  it("should create a valid password", () => {
    // Given
    const passwordStr = givenValidPasswordString();
    // When
    const result = Password.create(passwordStr);
    // Then
    expect(result.isRight()).toBe(true);
    const password = result.getOrThrow();
    expect(password.getStoredValue()).toContain(":");
    expect(password.getStoredValue()).not.toBe(passwordStr);
  });

  it("should return InvalidPasswordError if password is too short", () => {
    // Given
    const passwordStr = givenWeakPasswordString();
    // When
    const result = Password.create(passwordStr);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidPasswordError");
    expect(error.field).toBe("password");
    expect(error.message).toBe("Password does not meet complexity requirements");
  });

  it("should return InvalidPasswordError if complexity fails", () => {
    // Given
    const passwords = givenPasswordsWithoutComplexity();
    // When & Then
    for (const passwordStr of passwords) {
      const result = Password.create(passwordStr);
      expect(result.isLeft()).toBe(true);
      const error = result.getLeft();
      expect(error.name).toBe("InvalidPasswordError");
      expect(error.field).toBe("password");
      expect(error.message).toBe("Password does not meet complexity requirements");
    }
  });

  it("should verify a plain password matches the hashed password", () => {
    // Given
    const passwordStr = givenValidPasswordString();
    const passwordResult = Password.create(passwordStr);
    expect(passwordResult.isRight()).toBe(true);
    const password = passwordResult.getOrThrow();
    // When
    const isMatch = password.verify(passwordStr);
    // Then
    expect(isMatch).toBe(true);
  });

  it("should not verify when plain password does not match", () => {
    // Given
    const passwordStr = givenValidPasswordString();
    const passwordResult = Password.create(passwordStr);
    expect(passwordResult.isRight()).toBe(true);
    const password = passwordResult.getOrThrow();
    // When
    const isMatch = password.verify("WrongPassword123!");
    // Then
    expect(isMatch).toBe(false);
  });

  it("should throw an error when comparing passwords", () => {
    // Given
    const password1Result = Password.create(givenValidPasswordString());
    const password2Result = Password.create("DifferentPassword123!");

    expect(password1Result.isRight()).toBe(true);
    expect(password2Result.isRight()).toBe(true);

    const password1 = password1Result.getOrThrow();
    const password2 = password2Result.getOrThrow();
    // When & Then
    expect(() => password1.equals(password2)).toThrow(
      "Passwords cannot be compared directly. Use verify() method instead.",
    );
  });

  it("should be equal when created with the same plain text (different salt)", () => {
    // Given
    const passwordStr = givenValidPasswordString();
    const password1Result = Password.create(passwordStr);
    const password2Result = Password.create(passwordStr);

    expect(password1Result.isRight()).toBe(true);
    expect(password2Result.isRight()).toBe(true);

    const password1 = password1Result.getOrThrow();
    const password2 = password2Result.getOrThrow();
    // When & Then
    expect(password1.verify(passwordStr)).toBe(true);
    expect(password2.verify(passwordStr)).toBe(true); // Both should verify with the same plain password
  });

  it("should reconstruct password from stored value", () => {
    // Given
    const passwordStr = givenValidPasswordString();
    const originalPasswordResult = Password.create(passwordStr);
    expect(originalPasswordResult.isRight()).toBe(true);

    const originalPassword = originalPasswordResult.getOrThrow();
    const storedValue = originalPassword.getStoredValue();
    // When
    const reconstructedPassword = Password.fromStoredValue(storedValue);
    // Then
    expect(reconstructedPassword.verify(passwordStr)).toBe(true);
  });

  it("should throw an error when reconstructing from invalid format", () => {
    // Given
    const invalidStoredValue = "invalidFormatWithoutColon";
    // When & Then
    expect(() => Password.fromStoredValue(invalidStoredValue)).toThrow("Invalid stored password format");
  });

  it("should return protected value when accessing value property", () => {
    // Given
    const passwordResult = Password.create(givenValidPasswordString());
    expect(passwordResult.isRight()).toBe(true);
    const password = passwordResult.getOrThrow();

    // When
    const value = password.value;

    // Then
    expect(value).toBe("[PROTECTED]");
  });

  it("should return protected string when calling toString", () => {
    // Given
    const passwordResult = Password.create(givenValidPasswordString());
    expect(passwordResult.isRight()).toBe(true);
    const password = passwordResult.getOrThrow();

    // When
    const stringValue = password.toString();

    // Then
    expect(stringValue).toBe("[PROTECTED]");
  });
});
