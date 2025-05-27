import { Email } from "./email";

// Test data builders
function givenValidEmail() {
  return "user@example.com";
}
function givenInvalidEmail() {
  return "invalid-email";
}

describe("Email - Value Object", () => {
  it("should create a valid email", () => {
    // Given
    const emailStr = givenValidEmail();
    // When
    const result = Email.create(emailStr);
    // Then
    expect(Array.isArray(result)).toBe(false);
    expect((result as Email).value).toBe(emailStr);
  });

  it("should return InvalidEmailError if format is invalid", () => {
    // Given
    const emailStr = givenInvalidEmail();
    // When
    const result = Email.create(emailStr);
    // Then
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result[0]).toBeInstanceOf(Error);
      expect(result[0].field).toBe("email");
      expect(result[0].message).toBe("Invalid email format");
    }
  });

  it("should return EmailRequiredError if email is empty", () => {
    // Given
    const emailStr = "";
    // When
    const result = Email.create(emailStr);
    console.log(result);
    // Then
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result[0]).toBeInstanceOf(Error);
      expect(result[0].field).toBe("email");
      expect(result[0].message).toBe("Email is required");
    }
  });

  it("should normalize email to lowercase", () => {
    // Given
    const emailStr = "USER@EXAMPLE.COM";
    // When
    const result = Email.create(emailStr);
    // Then
    expect(Array.isArray(result)).toBe(false);
    expect((result as Email).value).toBe(emailStr.toLowerCase());
  });

  it("should compare equality of emails", () => {
    // Given
    const email1 = Email.create("test@example.com") as Email;
    const email2 = Email.create("test@example.com") as Email;
    // When
    const areEqual = email1.equals(email2);
    // Then
    expect(areEqual).toBe(true);
  });

  it("should return the value as a string", () => {
    // Given
    const emailStr = "test@example.com";
    const email = Email.create(emailStr) as Email;
    // When
    const result = email.toString();
    // Then
    expect(result).toBe(emailStr);
  });
});
