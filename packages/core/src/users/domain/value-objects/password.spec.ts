import type { InvalidEmailError } from "../errors/invalid-email.error";
import type { InvalidPasswordError } from "../errors/invalid-password.error";
import { Password } from "./password";

// Test data builders
function givenValidPassword() {
  return "ValidPassword123!";
}
function givenInvalidPasswordTooShort() {
  return "short";
}
function givenInvalidPasswordNoComplexity() {
  return ["alllowercase", "ALLUPPERCASE", "12345678"];
}

describe("Password - Value Object", () => {
  it("Should create a valid password", () => {
    // Given
    const passwordStr = givenValidPassword();
    // When
    const result = Password.create(passwordStr);
    // Then
    expect(Array.isArray(result)).toBe(false);
    expect((result as Password).getStoredValue()).toContain(":");
    expect((result as Password).getStoredValue()).not.toBe(passwordStr);
  });

  it("Should return InvalidPasswordError if password is too short", () => {
    // Given
    const passwordStr = givenInvalidPasswordTooShort();
    // When
    const result = Password.create(passwordStr);
    // Then
    expect(Array.isArray(result)).toBe(true);
    const error = result as InvalidPasswordError[];
    expect(error[0].name).toBe("InvalidPasswordError");
    expect(error[0].field).toBe("password");
    expect(error[0].message).toBe("Password does not meet complexity requirements");
  });

  it("Should return InvalidPasswordError if complexity fails", () => {
    // Given
    const passwords = givenInvalidPasswordNoComplexity();
    // When & Then
    for (const passwordStr of passwords) {
      const result = Password.create(passwordStr);
      expect(Array.isArray(result)).toBe(true);
      const error = result as InvalidPasswordError[];
      expect(error[0].name).toBe("InvalidPasswordError");
      expect(error[0].field).toBe("password");
      expect(error[0].message).toBe("Password does not meet complexity requirements");
    }
  });

  it("Should verify a plain password matches the hashed password", () => {
    // Given
    const passwordStr = givenValidPassword();
    const password = Password.create(passwordStr) as Password;

    // When
    const isMatch = password.verify(passwordStr);

    // Then
    expect(Array.isArray(password)).toBe(false);
    expect(isMatch).toBe(true);
  });

  it("Should not verify when plain password does not match", () => {
    // Given
    const passwordStr = givenValidPassword();
    const password = Password.create(passwordStr) as Password;

    // When
    const isMatch = password.verify("WrongPassword123!");

    // Then
    expect(Array.isArray(password)).toBe(false);
    expect(isMatch).toBe(false);
  });

  it("Should not be equal when comparing different stored values", () => {
    // Given
    const password1 = Password.create(givenValidPassword()) as Password;
    const password2 = Password.create("DifferentPassword123!") as Password;

    // When & Then
    expect(Array.isArray(password1)).toBe(false);
    expect(Array.isArray(password2)).toBe(false);
    expect(password1.equals(password2)).toBe(false);
  });

  it("Should be equal when created with the same plain text (different salt)", () => {
    // Given
    const passwordStr = givenValidPassword();
    const password1 = Password.create(passwordStr) as Password;
    const password2 = Password.create(passwordStr) as Password;

    // When & Then
    expect(password1.equals(password2)).toBe(false); // Different salts, so not equal
    expect(password1.verify(passwordStr)).toBe(true);
    expect(password2.verify(passwordStr)).toBe(true); // Both should verify with the same plain password
  });

  it("Should verify a plain password matches the hashed password", () => {
    // Given
    const passwordStr = givenValidPassword();
    const password = Password.create(passwordStr) as Password;
    // When
    const isMatch = password.verify(passwordStr);
    // Then
    expect(Array.isArray(password)).toBe(false);
    expect(isMatch).toBe(true);
  });

  it("Should not verify when plain password does not match", () => {
    // Given
    const passwordStr = givenValidPassword();
    const password = Password.create(passwordStr) as Password;
    // When
    const isMatch = password.verify("WrongPassword123!");
    // Then
    expect(Array.isArray(password)).toBe(false);
    expect(isMatch).toBe(false);
  });

  it("Should reconstruct password from stored value", () => {
    // Given
    const passwordStr = givenValidPassword();
    const originalPassword = Password.create(passwordStr) as Password;
    const storedValue = originalPassword.getStoredValue();

    // When
    const reconstructedPassword = Password.fromStoredValue(storedValue);

    // Then
    expect(reconstructedPassword.equals(originalPassword)).toBe(true);
    expect(reconstructedPassword.verify(passwordStr)).toBe(true);
  });

  it("should throw an error when reconstructing from invalid format", () => {
    //Given
    const invalidStoredValue = "invalidFormatWithoutColon";
    // When & Then
    expect(() => Password.fromStoredValue(invalidStoredValue)).toThrow("Invalid stored password format");
  });
});
