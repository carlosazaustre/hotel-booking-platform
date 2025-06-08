import { describe, expect, it } from "vitest";
import { Criteria } from "./Criteria";

describe("Criteria", () => {
  describe("constructor", () => {
    it("should create criteria with empty filters when none provided", () => {
      // Given / When
      const criteria = new Criteria({});

      // Then
      expect(criteria.filters).toEqual({});
      expect(criteria.order).toBeUndefined();
      expect(criteria.pagination).toBeUndefined();
    });

    it("should create criteria with provided filters", () => {
      // Given
      const filters = { type: "single", status: "available" };

      // When
      const criteria = new Criteria({ filters });

      // Then
      expect(criteria.filters).toEqual(filters);
    });

    it("should create criteria with order when field provided", () => {
      // Given
      const order = { field: "price", direction: "asc" };

      // When
      const criteria = new Criteria({ order });

      // Then
      expect(criteria.order).toEqual({ field: "price", direction: "asc" });
    });

    it("should default order direction to asc when not provided", () => {
      // Given
      const order = { field: "price" };

      // When
      const criteria = new Criteria({ order });

      // Then
      expect(criteria.order).toEqual({ field: "price", direction: "asc" });
    });

    it("should handle case insensitive order direction", () => {
      // Given
      const order = { field: "price", direction: "DESC" };

      // When
      const criteria = new Criteria({ order });

      // Then
      expect(criteria.order).toEqual({ field: "price", direction: "desc" });
    });

    it("should throw error for invalid order direction", () => {
      // Given
      const order = { field: "price", direction: "invalid" };

      // When / Then
      expect(() => new Criteria({ order })).toThrow("Invalid order direction: invalid");
    });

    it("should create criteria with default pagination values", () => {
      // Given / When
      const criteria = new Criteria({ pagination: {} });

      // Then
      expect(criteria.pagination).toEqual({ offset: 0, limit: 20 });
    });

    it("should create criteria with provided pagination values", () => {
      // Given
      const pagination = { offset: 10, limit: 50 };

      // When
      const criteria = new Criteria({ pagination });

      // Then
      expect(criteria.pagination).toEqual({ offset: 10, limit: 50 });
    });

    it("should throw error when limit is less than 1", () => {
      // Given
      const pagination = { limit: 0 };

      // When / Then
      expect(() => new Criteria({ pagination })).toThrow("Limit must be between 1 and 100");
    });

    it("should throw error when limit is greater than 100", () => {
      // Given
      const pagination = { limit: 101 };

      // When / Then
      expect(() => new Criteria({ pagination })).toThrow("Limit must be between 1 and 100");
    });
  });

  describe("hasFilters", () => {
    it("should return false when no filters provided", () => {
      // Given
      const criteria = new Criteria({});

      // When / Then
      expect(criteria.hasFilters()).toBe(false);
    });

    it("should return false when empty filters object provided", () => {
      // Given
      const criteria = new Criteria({ filters: {} });

      // When / Then
      expect(criteria.hasFilters()).toBe(false);
    });

    it("should return true when filters are provided", () => {
      // Given
      const criteria = new Criteria({ filters: { type: "single" } });

      // When / Then
      expect(criteria.hasFilters()).toBe(true);
    });
  });

  describe("getLimit", () => {
    it("should return default limit of 20 when pagination not provided", () => {
      // Given
      const criteria = new Criteria({});

      // When / Then
      expect(criteria.getLimit()).toBe(20);
    });

    it("should return provided limit when pagination provided", () => {
      // Given
      const criteria = new Criteria({ pagination: { limit: 50 } });

      // When / Then
      expect(criteria.getLimit()).toBe(50);
    });
  });

  describe("getOffset", () => {
    it("should return default offset of 0 when pagination not provided", () => {
      // Given
      const criteria = new Criteria({});

      // When / Then
      expect(criteria.getOffset()).toBe(0);
    });

    it("should return provided offset when pagination provided", () => {
      // Given
      const criteria = new Criteria({ pagination: { offset: 10 } });

      // When / Then
      expect(criteria.getOffset()).toBe(10);
    });
  });

  describe("complex scenarios", () => {
    it("should create criteria with all parameters", () => {
      // Given
      const params = {
        filters: { type: "single", status: "available", minPrice: 50 },
        order: { field: "price", direction: "desc" },
        pagination: { offset: 20, limit: 10 },
      };

      // When
      const criteria = new Criteria(params);

      // Then
      expect(criteria.filters).toEqual(params.filters);
      expect(criteria.order).toEqual({ field: "price", direction: "desc" });
      expect(criteria.pagination).toEqual({ offset: 20, limit: 10 });
      expect(criteria.hasFilters()).toBe(true);
      expect(criteria.getLimit()).toBe(10);
      expect(criteria.getOffset()).toBe(20);
    });
  });
});
