import { Capacity } from "./capacity";

// Test Data Builders
function givenValidCapacity() {
  return 2;
}
function givenCapacityZero() {
  return 0;
}
function givenCapacityNegative() {
  return -1;
}
function givenCapacityTooHigh() {
  return 100;
}
function givenNonIntegerCapacity() {
  return 2.5;
}

describe("Capacity - Value Object", () => {
  it("should create a valid capacity", () => {
    // Given
    const capacity = givenValidCapacity();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(Array.isArray(result)).toBe(false);
    const validCapacity = result as Capacity;
    expect(validCapacity).toBeInstanceOf(Capacity);
    expect(validCapacity.value).toBe(capacity);
  });

  it("should return an error if capacity is not an integer", () => {
    // Given
    const capacity = givenNonIntegerCapacity();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result[0].name).toBe("CapacityNotIntegerError");
      expect(result[0].field).toBe("capacity");
      expect(result[0].message).toBe("Capacity must be an integer");
      expect(result[0].code).toBe("not_integer");
    }
  });

  it("should return an error if capacity is less than minimum", () => {
    // Given
    const capacity = givenCapacityZero();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result[0].name).toBe("CapacityTooLowError");
      expect(result[0].field).toBe("capacity");
      expect(result[0].message).toBe("Capacity must be at least 1");
      expect(result[0].code).toBe("too_low");
    }
  });

  it("should return an error if capacity is negative", () => {
    // Given
    const capacity = givenCapacityNegative();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result[0].name).toBe("CapacityTooLowError");
      expect(result[0].field).toBe("capacity");
      expect(result[0].message).toBe("Capacity must be at least 1");
      expect(result[0].code).toBe("too_low");
    }
  });

  it("should return an error if capacity exceeds maximum", () => {
    // Given
    const capacity = givenCapacityTooHigh();
    // When
    const result = Capacity.create(capacity);
    // Then
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result[0].name).toBe("CapacityTooHighError");
      expect(result[0].field).toBe("capacity");
      expect(result[0].message).toBe("Capacity must not exceed 10");
      expect(result[0].code).toBe("too_high");
    }
  });

  it("should compare two equal capacities", () => {
    const capacity1 = Capacity.create(givenValidCapacity()) as Capacity;
    const capacity2 = Capacity.create(givenValidCapacity()) as Capacity;
    expect(capacity1.equals(capacity2)).toBe(true);
  });

  it("should compare two different capacities", () => {
    const capacity1 = Capacity.create(givenValidCapacity()) as Capacity;
    const capacity2 = Capacity.create(3) as Capacity;
    expect(capacity1.equals(capacity2)).toBe(false);
  });

  it("should convert to string representation", () => {
    const capacity = Capacity.create(givenValidCapacity());
    expect(capacity.toString()).toBe(givenValidCapacity().toString());
  });
});
