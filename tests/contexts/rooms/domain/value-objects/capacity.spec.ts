import {
  givenCapacityNegative,
  givenCapacityTooHigh,
  givenCapacityZero,
  givenNonIntegerCapacity,
  givenValidCapacityNumber,
} from "@/test/fixtures";
import { Capacity } from "@/rooms/domain/value-objects/capacity";

describe("Capacity - Value Object", () => {
  it("should create a valid capacity", () => {
    // Given
    const capacity = givenValidCapacityNumber();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(result.isRight()).toBe(true);
    const validCapacity = result.getOrThrow();
    expect(validCapacity).toBeInstanceOf(Capacity);
    expect(validCapacity.value).toBe(capacity);
  });

  it("should return an error if capacity is not an integer", () => {
    // Given
    const capacity = givenNonIntegerCapacity();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("CapacityNotIntegerError");
    expect(error.field).toBe("capacity");
    expect(error.message).toBe("Capacity must be an integer");
    expect(error.code).toBe("not_integer");
  });

  it("should return an error if capacity is null", () => {
    // Given
    // biome-ignore lint/suspicious/noExplicitAny: Testing null input on purpose
    const capacity = null as any;
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("CapacityRequiredError");
    expect(error.field).toBe("capacity");
  });

  it("should return an error if capacity is undefined", () => {
    // Given
    // biome-ignore lint/suspicious/noExplicitAny: Testing undefined input on purpose
    const capacity = undefined as any;
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("CapacityRequiredError");
    expect(error.field).toBe("capacity");
  });

  it("should return an error if capacity is less than minimum", () => {
    // Given
    const capacity = givenCapacityZero();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("CapacityTooLowError");
    expect(error.field).toBe("capacity");
    expect(error.message).toBe("Capacity must be at least 1");
    expect(error.code).toBe("too_low");
  });

  it("should return an error if capacity is negative", () => {
    // Given
    const capacity = givenCapacityNegative();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("CapacityTooLowError");
    expect(error.field).toBe("capacity");
  });

  it("should return an error if capacity exceeds maximum", () => {
    // Given
    const capacity = givenCapacityTooHigh();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("CapacityTooHighError");
    expect(error.field).toBe("capacity");
    expect(error.message).toBe("Capacity must not exceed 10");
    expect(error.code).toBe("too_high");
  });

  it("should compare two equal capacities", () => {
    // Given
    const result1 = Capacity.create(givenValidCapacityNumber());
    const result2 = Capacity.create(givenValidCapacityNumber());
    // When & Then
    expect(result1.isRight()).toBe(true);
    expect(result2.isRight()).toBe(true);

    const capacity1 = result1.getOrThrow();
    const capacity2 = result2.getOrThrow();
    expect(capacity1.equals(capacity2)).toBe(true);
  });

  it("should compare two different capacities", () => {
    // Given
    const result1 = Capacity.create(givenValidCapacityNumber());
    const result2 = Capacity.create(3);
    // When & Then
    expect(result1.isRight()).toBe(true);
    expect(result2.isRight()).toBe(true);

    const capacity1 = result1.getOrThrow();
    const capacity2 = result2.getOrThrow();
    expect(capacity1.equals(capacity2)).toBe(false);
  });

  it("should convert to string representation", () => {
    // Given
    const capacityResult = Capacity.create(givenValidCapacityNumber());
    // When & Then
    expect(capacityResult.isRight()).toBe(true);
    const capacity = capacityResult.getOrThrow();
    expect(capacity.toString()).toBe(givenValidCapacityNumber().toString());
  });
});
