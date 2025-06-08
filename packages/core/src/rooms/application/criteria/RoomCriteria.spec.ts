import { RoomStatus } from "@/rooms/domain/value-objects/room-status";
import { RoomType } from "@/rooms/domain/value-objects/room-type";
import { describe, expect, it } from "vitest";
import { RoomCriteria, type RoomFilters } from "./RoomCriteria";

describe("RoomCriteria", () => {
  describe("constructor", () => {
    it("should create room criteria with typed filters", () => {
      // Given
      const roomType = RoomType.create("single").getOrThrow();
      const roomStatus = RoomStatus.create("available").getOrThrow();
      const filters: RoomFilters = {
        type: roomType,
        status: roomStatus,
        minPrice: 50,
        maxPrice: 200,
        minCapacity: 2,
      };

      // When
      const criteria = new RoomCriteria({ filters });

      // Then
      expect(criteria.hasFilters()).toBe(true);
      expect(criteria.getRoomFilters()).toEqual(filters);
    });

    it("should inherit all functionality from base Criteria class", () => {
      // Given
      const filters: RoomFilters = { type: RoomType.create("single").getOrThrow() };
      const order = { field: "price", direction: "desc" };
      const pagination = { offset: 10, limit: 50 };

      // When
      const criteria = new RoomCriteria({ filters, order, pagination });

      // Then
      expect(criteria.hasFilters()).toBe(true);
      expect(criteria.order).toEqual({ field: "price", direction: "desc" });
      expect(criteria.pagination).toEqual({ offset: 10, limit: 50 });
      expect(criteria.getLimit()).toBe(50);
      expect(criteria.getOffset()).toBe(10);
    });

    it("should work with empty filters", () => {
      // Given / When
      const criteria = new RoomCriteria({});

      // Then
      expect(criteria.hasFilters()).toBe(false);
      expect(criteria.getRoomFilters()).toEqual({});
    });
  });

  describe("getRoomFilters", () => {
    it("should return typed room filters", () => {
      // Given
      const roomType = RoomType.create("double").getOrThrow();
      const roomStatus = RoomStatus.create("maintenance").getOrThrow();
      const filters: RoomFilters = {
        type: roomType,
        status: roomStatus,
        minPrice: 100,
      };
      const criteria = new RoomCriteria({ filters });

      // When
      const roomFilters = criteria.getRoomFilters();

      // Then
      expect(roomFilters.type).toEqual(roomType);
      expect(roomFilters.status).toEqual(roomStatus);
      expect(roomFilters.minPrice).toBe(100);
    });
  });
});
