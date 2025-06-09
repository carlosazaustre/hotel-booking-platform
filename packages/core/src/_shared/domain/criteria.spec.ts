import { describe, expect, it } from "vitest";
import { Criteria } from "./criteria";
import type { Filter, FilterOperator, Order, Pagination } from "./criteria";

describe("Criteria", () => {
  describe("empty()", () => {
    it("should create empty criteria", () => {
      const criteria = Criteria.empty();

      expect(criteria.hasFilters()).toBe(false);
      expect(criteria.hasOrder()).toBe(false);
      expect(criteria.hasPagination()).toBe(false);
      expect(criteria.getFilters()).toEqual([]);
      expect(criteria.getOrder()).toBeUndefined();
      expect(criteria.getPagination()).toBeUndefined();
    });
  });

  describe("withFilters()", () => {
    it("should create criteria with filters", () => {
      const filters: Filter[] = [
        { field: "name", operator: "equals", value: "test" },
        { field: "age", operator: "greater_than", value: 18 },
      ];
      const criteria = Criteria.withFilters(filters);

      expect(criteria.hasFilters()).toBe(true);
      expect(criteria.getFilters()).toEqual(filters);
      expect(criteria.hasOrder()).toBe(false);
      expect(criteria.hasPagination()).toBe(false);
    });
  });

  describe("create()", () => {
    it("should create criteria with all parameters", () => {
      const filters: Filter[] = [
        { field: "status", operator: "equals", value: "active" },
      ];
      const order: Order = { field: "name", direction: "asc" };
      const pagination: Pagination = { page: 1, limit: 10 };

      const criteria = Criteria.create(filters, order, pagination);

      expect(criteria.hasFilters()).toBe(true);
      expect(criteria.hasOrder()).toBe(true);
      expect(criteria.hasPagination()).toBe(true);
      expect(criteria.getFilters()).toEqual(filters);
      expect(criteria.getOrder()).toEqual(order);
      expect(criteria.getPagination()).toEqual(pagination);
    });

    it("should create criteria with defaults", () => {
      const criteria = Criteria.create();

      expect(criteria.hasFilters()).toBe(false);
      expect(criteria.hasOrder()).toBe(false);
      expect(criteria.hasPagination()).toBe(false);
    });
  });

  describe("addFilter()", () => {
    it("should add filter to criteria", () => {
      const criteria = Criteria.empty()
        .addFilter("name", "equals", "test");

      expect(criteria.hasFilters()).toBe(true);
      expect(criteria.getFilters()).toHaveLength(1);
      expect(criteria.getFilters()[0]).toEqual({
        field: "name",
        operator: "equals",
        value: "test",
      });
    });

    it("should add multiple filters", () => {
      const criteria = Criteria.empty()
        .addFilter("name", "equals", "test")
        .addFilter("age", "greater_than", 18);

      expect(criteria.getFilters()).toHaveLength(2);
      expect(criteria.getFilters()).toEqual([
        { field: "name", operator: "equals", value: "test" },
        { field: "age", operator: "greater_than", value: 18 },
      ]);
    });

    it("should preserve existing filters when adding new ones", () => {
      const initialFilters: Filter[] = [
        { field: "status", operator: "equals", value: "active" },
      ];
      const criteria = Criteria.withFilters(initialFilters)
        .addFilter("name", "contains", "test");

      expect(criteria.getFilters()).toHaveLength(2);
      expect(criteria.getFilters()).toEqual([
        { field: "status", operator: "equals", value: "active" },
        { field: "name", operator: "contains", value: "test" },
      ]);
    });
  });

  describe("addOrder()", () => {
    it("should add order to criteria", () => {
      const criteria = Criteria.empty()
        .addOrder("name", "asc");

      expect(criteria.hasOrder()).toBe(true);
      expect(criteria.getOrder()).toEqual({
        field: "name",
        direction: "asc",
      });
    });

    it("should replace existing order", () => {
      const criteria = Criteria.empty()
        .addOrder("name", "asc")
        .addOrder("age", "desc");

      expect(criteria.getOrder()).toEqual({
        field: "age",
        direction: "desc",
      });
    });
  });

  describe("addPagination()", () => {
    it("should add pagination to criteria", () => {
      const criteria = Criteria.empty()
        .addPagination(2, 20);

      expect(criteria.hasPagination()).toBe(true);
      expect(criteria.getPagination()).toEqual({
        page: 2,
        limit: 20,
      });
    });

    it("should replace existing pagination", () => {
      const criteria = Criteria.empty()
        .addPagination(1, 10)
        .addPagination(3, 15);

      expect(criteria.getPagination()).toEqual({
        page: 3,
        limit: 15,
      });
    });
  });

  describe("immutability", () => {
    it("should not modify original criteria when adding filter", () => {
      const original = Criteria.empty();
      const modified = original.addFilter("name", "equals", "test");

      expect(original.hasFilters()).toBe(false);
      expect(modified.hasFilters()).toBe(true);
      expect(original).not.toBe(modified);
    });

    it("should not modify original criteria when adding order", () => {
      const original = Criteria.empty();
      const modified = original.addOrder("name", "asc");

      expect(original.hasOrder()).toBe(false);
      expect(modified.hasOrder()).toBe(true);
      expect(original).not.toBe(modified);
    });

    it("should not modify original criteria when adding pagination", () => {
      const original = Criteria.empty();
      const modified = original.addPagination(1, 10);

      expect(original.hasPagination()).toBe(false);
      expect(modified.hasPagination()).toBe(true);
      expect(original).not.toBe(modified);
    });
  });

  describe("filter operators", () => {
    const operators: FilterOperator[] = [
      "equals",
      "not_equals",
      "greater_than",
      "greater_than_or_equal",
      "less_than",
      "less_than_or_equal",
      "contains",
      "in",
      "not_in",
    ];

    it.each(operators)("should support %s operator", (operator) => {
      const criteria = Criteria.empty()
        .addFilter("field", operator, "value");

      expect(criteria.getFilters()[0].operator).toBe(operator);
    });
  });
});