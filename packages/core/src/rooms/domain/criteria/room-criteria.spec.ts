import { describe, expect, it } from "vitest";
import { RoomCriteria } from "./room-criteria";
import { RoomType } from "../value-objects/room-type";
import { RoomStatus } from "../value-objects/room-status";

describe("RoomCriteria", () => {
  describe("empty()", () => {
    it("should create empty criteria", () => {
      const criteria = RoomCriteria.empty();

      expect(criteria.getCriteria().hasFilters()).toBe(false);
      expect(criteria.getCriteria().hasOrder()).toBe(false);
      expect(criteria.getCriteria().hasPagination()).toBe(false);
    });
  });

  describe("withType()", () => {
    it("should add type filter", () => {
      const roomType = RoomType.create("single");
      if (roomType.isLeft()) throw new Error("Failed to create room type");

      const criteria = RoomCriteria.empty()
        .withType(roomType.getRight());

      const filters = criteria.getCriteria().getFilters();
      expect(filters).toHaveLength(1);
      expect(filters[0]).toEqual({
        field: "type",
        operator: "equals",
        value: "single",
      });
    });
  });

  describe("withStatus()", () => {
    it("should add status filter", () => {
      const roomStatus = RoomStatus.create("available");
      if (roomStatus.isLeft()) throw new Error("Failed to create room status");

      const criteria = RoomCriteria.empty()
        .withStatus(roomStatus.getRight());

      const filters = criteria.getCriteria().getFilters();
      expect(filters).toHaveLength(1);
      expect(filters[0]).toEqual({
        field: "status",
        operator: "equals",
        value: "available",
      });
    });
  });

  describe("price filters", () => {
    it("should add min price filter", () => {
      const criteria = RoomCriteria.empty()
        .withMinPrice(100);

      const filters = criteria.getCriteria().getFilters();
      expect(filters).toHaveLength(1);
      expect(filters[0]).toEqual({
        field: "price",
        operator: "greater_than_or_equal",
        value: 100,
      });
    });

    it("should add max price filter", () => {
      const criteria = RoomCriteria.empty()
        .withMaxPrice(200);

      const filters = criteria.getCriteria().getFilters();
      expect(filters).toHaveLength(1);
      expect(filters[0]).toEqual({
        field: "price",
        operator: "less_than_or_equal",
        value: 200,
      });
    });

    it("should add both min and max price filters", () => {
      const criteria = RoomCriteria.empty()
        .withMinPrice(100)
        .withMaxPrice(200);

      const filters = criteria.getCriteria().getFilters();
      expect(filters).toHaveLength(2);
      expect(filters[0]).toEqual({
        field: "price",
        operator: "greater_than_or_equal",
        value: 100,
      });
      expect(filters[1]).toEqual({
        field: "price",
        operator: "less_than_or_equal",
        value: 200,
      });
    });
  });

  describe("sorting", () => {
    it("should sort by price", () => {
      const criteria = RoomCriteria.empty()
        .sortByPrice("desc");

      const order = criteria.getCriteria().getOrder();
      expect(order).toEqual({
        field: "price",
        direction: "desc",
      });
    });

    it("should sort by type", () => {
      const criteria = RoomCriteria.empty()
        .sortByType("asc");

      const order = criteria.getCriteria().getOrder();
      expect(order).toEqual({
        field: "type",
        direction: "asc",
      });
    });

    it("should sort by number", () => {
      const criteria = RoomCriteria.empty()
        .sortByNumber("desc");

      const order = criteria.getCriteria().getOrder();
      expect(order).toEqual({
        field: "number",
        direction: "desc",
      });
    });
  });

  describe("pagination", () => {
    it("should add pagination", () => {
      const criteria = RoomCriteria.empty()
        .paginate(2, 15);

      const pagination = criteria.getCriteria().getPagination();
      expect(pagination).toEqual({
        page: 2,
        limit: 15,
      });
    });
  });

  describe("chaining", () => {
    it("should allow method chaining", () => {
      const roomType = RoomType.create("double");
      const roomStatus = RoomStatus.create("available");
      
      if (roomType.isLeft() || roomStatus.isLeft()) {
        throw new Error("Failed to create domain objects");
      }

      const criteria = RoomCriteria.empty()
        .withType(roomType.getRight())
        .withStatus(roomStatus.getRight())
        .withMinPrice(50)
        .withMaxPrice(150)
        .sortByPrice("asc")
        .paginate(1, 10);

      const underlyingCriteria = criteria.getCriteria();
      
      expect(underlyingCriteria.getFilters()).toHaveLength(4);
      expect(underlyingCriteria.getOrder()).toEqual({
        field: "price",
        direction: "asc",
      });
      expect(underlyingCriteria.getPagination()).toEqual({
        page: 1,
        limit: 10,
      });
    });
  });
});