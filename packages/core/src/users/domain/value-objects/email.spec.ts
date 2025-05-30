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
    expect(result.isRight()).toBe(true);
    expect(result.getOrThrow().value).toBe(emailStr);
  });

  it("should return InvalidEmailError if format is invalid", () => {
    // Given
    const emailStr = givenInvalidEmail();
    // When
    const result = Email.create(emailStr);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidEmailError");
    expect(error.field).toBe("email");
    expect(error.message).toBe("Invalid email format");
  });

  it("should return EmailRequiredError if email is empty", () => {
    // Given
    const emailStr = "";
    // When
    const result = Email.create(emailStr);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("EmailRequiredError");
    expect(error.field).toBe("email");
    expect(error.message).toBe("Email is required");
  });

  it("should normalize email to lowercase", () => {
    // Given
    const emailStr = "USER@EXAMPLE.COM";
    // When
    const result = Email.create(emailStr);
    // Then
    expect(result.isRight()).toBe(true);
    expect(result.getOrThrow().value).toBe(emailStr.toLowerCase());
  });

  it("should compare equality of emails", () => {
    // Given
    const email1Result = Email.create("test@example.com");
    const email2Result = Email.create("test@example.com");

    expect(email1Result.isRight()).toBe(true);
    expect(email2Result.isRight()).toBe(true);

    const email1 = email1Result.getOrThrow();
    const email2 = email2Result.getOrThrow();
    // When
    const areEqual = email1.equals(email2);
    // Then
    expect(areEqual).toBe(true);
  });

  it("should return the value as a string", () => {
    // Given
    const emailStr = "test@example.com";
    const emailResult = Email.create(emailStr);

    expect(emailResult.isRight()).toBe(true);
    const email = emailResult.getOrThrow();
    // When
    const result = email.toString();
    // Then
    expect(result).toBe(emailStr);
  });
});
