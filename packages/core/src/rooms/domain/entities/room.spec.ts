import { Money, MoneyCurrencyValue } from "@/shared/value-objects/money";
import { givenValidRoomProps } from "@/test/fixtures";
import { RoomMarkedForMaintenanceEvent } from "../events/room-marked-for-maintenance.event";
import { RoomStatusChangedEvent } from "../events/room-status-changed.event";
import { Capacity } from "../value-objects/capacity";
import { RoomId } from "../value-objects/room-id";
import { RoomStatus, RoomStatusValue } from "../value-objects/room-status";
import { RoomType } from "../value-objects/room-type";
import { Room } from "./room";

describe("Room", () => {
  describe("create", () => {
    it("should create a room with valid properties", () => {
      // Given
      const props = givenValidRoomProps();
      // When
      const room = Room.create(props).getOrThrow();
      // Then
      expect(room.number.equals(props.number)).toBe(true);
      expect(room.type.equals(props.type)).toBe(true);
      expect(room.price.equals(props.price)).toBe(true);
      expect(room.capacity.equals(props.capacity)).toBe(true);
      expect(room.status.isAvailable()).toBe(true);
    });

    it("should create a room with provided status", () => {
      // Given
      const props = {
        ...givenValidRoomProps(),
        status: RoomStatus.occupied(),
      };
      // When
      const room = Room.create(props).getOrThrow();
      // Then
      expect(room.status.isOccupied()).toBe(true);
    });

    describe("capacity validation", () => {
      const capacityTestCases = [
        { type: "single", maxCapacity: 2, invalidCapacity: 3 },
        { type: "double", maxCapacity: 4, invalidCapacity: 5 },
        { type: "suite", maxCapacity: 4, invalidCapacity: 5 },
        { type: "triple", maxCapacity: 3, invalidCapacity: 4 },
        { type: "quad", maxCapacity: 4, invalidCapacity: 5 },
        { type: "family", maxCapacity: 5, invalidCapacity: 6 },
      ];
      for (const { type, maxCapacity, invalidCapacity } of capacityTestCases) {
        it(`should allow ${type} room with capacity up to ${maxCapacity}`, () => {
          // Given
          const props = {
            ...givenValidRoomProps(),
            type: RoomType.create(type).getOrThrow(),
            capacity: Capacity.create(maxCapacity).getOrThrow(),
          };
          // When
          const result = Room.create(props).getOrThrow();
          // Then
          expect(result).toBeInstanceOf(Room);
        });

        it(`should return error for ${type} room with capacity ${invalidCapacity}`, () => {
          // Given
          const props = {
            ...givenValidRoomProps(),
            type: RoomType.create(type).getOrThrow(),
            capacity: Capacity.create(invalidCapacity).getOrThrow(),
          };
          // When
          const result = Room.create(props);
          // Then
          expect(result.isLeft()).toBe(true);
          if (result.isLeft()) {
            expect(result.getLeft().name).toBe("InconsistentCapacityForTypeError");
            expect(result.getLeft().field).toBe("capacity");
            expect(result.getLeft().message).toBe(`Capacity ${invalidCapacity} is inconsistent with room type ${type}`);
          }
        });
      }
    });
  });

  describe("status transitions", () => {
    describe("markAsOccupied", () => {
      it("should change status from available to occupied and emit event", () => {
        // Given
        const result = Room.create(givenValidRoomProps());
        const room = result.getOrThrow();
        expect(room.status.isAvailable()).toBe(true);
        // When
        room.markAsOccupied();
        // Then
        expect(room.status.isOccupied()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(1);
        expect(events[0]).toBeInstanceOf(RoomStatusChangedEvent);

        const event = events[0] as RoomStatusChangedEvent;
        expect(event.previousStatus).toBe(RoomStatusValue.AVAILABLE);
        expect(event.newStatus).toBe(RoomStatusValue.OCCUPIED);
        expect(event.roomId.equals(room.id)).toBe(true);
      });

      it("should not emit event when already occupied", () => {
        // Given
        const result = Room.create({
          ...givenValidRoomProps(),
          status: RoomStatus.occupied(),
        });
        const room = result.getOrThrow();
        // When
        room.markAsOccupied();
        // Then
        expect(room.status.isOccupied()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(0);
      });

      it("should change status from maintenance to occupied", () => {
        // Given
        const result = Room.create({
          ...givenValidRoomProps(),
          status: RoomStatus.maintenance(),
        });
        const room = result.getOrThrow();
        // When
        room.markAsOccupied();
        // Then
        expect(room.status.isOccupied()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(1);

        const event = events[0] as RoomStatusChangedEvent;
        expect(event.previousStatus).toBe(RoomStatusValue.MAINTENANCE);
        expect(event.newStatus).toBe(RoomStatusValue.OCCUPIED);
      });
    });

    describe("markAsAvailable", () => {
      it("should change status from occupied to available and emit event", () => {
        // Given
        const result = Room.create({
          ...givenValidRoomProps(),
          status: RoomStatus.occupied(),
        });
        const room = result.getOrThrow();
        // When
        room.markAsAvailable();
        // Then
        expect(room.status.isAvailable()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(1);
        expect(events[0]).toBeInstanceOf(RoomStatusChangedEvent);

        const event = events[0] as RoomStatusChangedEvent;
        expect(event.previousStatus).toBe(RoomStatusValue.OCCUPIED);
        expect(event.newStatus).toBe(RoomStatusValue.AVAILABLE);
      });

      it("should not emit event when already available", () => {
        // Given
        const result = Room.create(givenValidRoomProps());
        const room = result.getOrThrow();
        // When
        room.markAsAvailable();
        // Then
        expect(room.status.isAvailable()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(0);
      });

      it("should change status from maintenance to available", () => {
        // Given
        const result = Room.create({
          ...givenValidRoomProps(),
          status: RoomStatus.maintenance(),
        });
        const room = result.getOrThrow();
        // When
        room.markAsAvailable();
        // Then
        expect(room.status.isAvailable()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(1);

        const event = events[0] as RoomStatusChangedEvent;
        expect(event.previousStatus).toBe(RoomStatusValue.MAINTENANCE);
        expect(event.newStatus).toBe(RoomStatusValue.AVAILABLE);
      });
    });

    describe("markForMaintenance", () => {
      it("should change status to maintenance and emit events", () => {
        // Given
        const result = Room.create(givenValidRoomProps());
        const room = result.getOrThrow();
        const reason = "Deep cleaning required";
        // When
        room.markForMaintenance(reason);
        // Then
        expect(room.status.isInMaintenance()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(2);

        expect(events[0]).toBeInstanceOf(RoomStatusChangedEvent);
        const statusEvent = events[0] as RoomStatusChangedEvent;
        expect(statusEvent.previousStatus).toBe(RoomStatusValue.AVAILABLE);
        expect(statusEvent.newStatus).toBe(RoomStatusValue.MAINTENANCE);

        expect(events[1]).toBeInstanceOf(RoomMarkedForMaintenanceEvent);
        const maintenanceEvent = events[1] as RoomMarkedForMaintenanceEvent;
        expect(maintenanceEvent.reason).toBe(reason);
        expect(maintenanceEvent.roomId.equals(room.id)).toBe(true);
      });

      it("should emit events without reason", () => {
        // Given
        const result = Room.create(givenValidRoomProps());
        const room = result.getOrThrow();
        // When
        room.markForMaintenance();
        // Then
        expect(room.status.isInMaintenance()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(2);

        const maintenanceEvent = events[1] as RoomMarkedForMaintenanceEvent;
        expect(maintenanceEvent.reason).toBeUndefined();
      });

      it("should not emit events when already in maintenance", () => {
        // Given
        const result = Room.create({
          ...givenValidRoomProps(),
          status: RoomStatus.maintenance(),
        });
        const room = result.getOrThrow();
        // When
        room.markForMaintenance("Some reason");
        // Then
        expect(room.status.isInMaintenance()).toBe(true);
        const events = room.pullDomainEvents();
        expect(events).toHaveLength(0);
      });

      it("should change from occupied to maintenance", () => {
        // Given
        const result = Room.create({
          ...givenValidRoomProps(),
          status: RoomStatus.occupied(),
        });
        const room = result.getOrThrow();
        // When
        room.markForMaintenance();
        // Then
        expect(room.status.isInMaintenance()).toBe(true);
        const events = room.pullDomainEvents();
        const statusEvent = events[0] as RoomStatusChangedEvent;
        expect(statusEvent.previousStatus).toBe(RoomStatusValue.OCCUPIED);
        expect(statusEvent.newStatus).toBe(RoomStatusValue.MAINTENANCE);
      });
    });
  });

  describe("status queries", () => {
    it("should return true when room is available", () => {
      // Given
      const result = Room.create(givenValidRoomProps());
      const room = result.getOrThrow();
      // When & Then
      expect(room.isAvailable()).toBe(true);
    });

    it("should return false when room is occupied", () => {
      // Given
      const result = Room.create({
        ...givenValidRoomProps(),
        status: RoomStatus.occupied(),
      });
      const room = result.getOrThrow();
      // When & Then
      expect(room.isAvailable()).toBe(false);
    });

    it("should return false when room is in maintenance", () => {
      // Given
      const result = Room.create({
        ...givenValidRoomProps(),
        status: RoomStatus.maintenance(),
      });
      const room = result.getOrThrow();
      // When & Then
      expect(room.isAvailable()).toBe(false);
    });
  });

  describe("equality", () => {
    it("should return true for rooms with same id", () => {
      // Given
      const result1 = Room.create(givenValidRoomProps());
      const room1 = result1.getOrThrow();
      const result2 = Room.create({
        ...givenValidRoomProps(),
        id: room1.id, // Same ID
        price: Money.create({ amount: 200, currency: MoneyCurrencyValue.USD }).getOrThrow(), // Different price
      });
      const room2 = result2.getOrThrow();

      // When & Then
      expect(room1.equals(room2)).toBe(true);
    });

    it("should return false for rooms with different ids", () => {
      // Given
      const room1 = Room.create(givenValidRoomProps()).getOrThrow();
      const room2 = Room.create({
        ...givenValidRoomProps(),
        id: RoomId.generate().getOrThrow(), // Different ID
        price: Money.create({ amount: 200, currency: MoneyCurrencyValue.USD }).getOrThrow(), // Different price
      }).getOrThrow();

      // When & Then
      expect(room1.equals(room2)).toBe(false);
    });
  });

  describe("toString", () => {
    it("should return formatted string representation", () => {
      // Given
      const room = Room.create(givenValidRoomProps()).getOrThrow();
      // When
      const result = room.toString();
      // Then
      expect(result).toBe("Room 101A (double) - Price: 99.25 USD - Capacity: 2 - Status: available");
    });

    it("should reflect current status in string representation", () => {
      // Given
      const room = Room.create({
        ...givenValidRoomProps(),
        status: RoomStatus.maintenance(),
      }).getOrThrow();
      // When
      const result = room.toString();
      // Then
      expect(result).toContain("Status: maintenance");
    });
  });

  describe("domain events management", () => {
    it("should accumulate multiple events", () => {
      // Given
      const room = Room.create(givenValidRoomProps()).getOrThrow();
      // When
      room.markAsOccupied();
      room.markForMaintenance("Repair needed");
      // Then
      const events = room.pullDomainEvents();
      expect(events).toHaveLength(3); // 1 status change + 1 status change + 1 maintenance event
    });

    it("should clear events after pulling", () => {
      // Given
      const room = Room.create(givenValidRoomProps()).getOrThrow();
      room.markAsOccupied();
      // When
      const firstPull = room.pullDomainEvents();
      const secondPull = room.pullDomainEvents();
      // Then
      expect(firstPull).toHaveLength(1);
      expect(secondPull).toHaveLength(0);
    });
  });

  describe("createFromPrimitives", () => {
    it("should create a room from primitive data", () => {
      // Given
      const primitiveProps = {
        number: "101A",
        type: "double",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 2,
      };
      
      // When
      const roomResult = Room.createFromPrimitives(primitiveProps);
      
      // Then
      expect(roomResult.isRight()).toBe(true);
      const room = roomResult.getRight();
      expect(room.number.value).toBe("101A");
      expect(room.type.value).toBe("double");
      expect(room.price.amount).toBe(99.99);
      expect(room.price.currency).toBe("USD");
      expect(room.capacity.value).toBe(2);
      expect(room.status.isAvailable()).toBe(true);
    });

    it("should create a room with specified status from primitive data", () => {
      // Given
      const primitiveProps = {
        number: "102B",
        type: "single",
        priceAmount: 79.99,
        priceCurrency: "USD",
        capacity: 1,
        status: "occupied",
      };
      
      // When
      const roomResult = Room.createFromPrimitives(primitiveProps);
      
      // Then
      expect(roomResult.isRight()).toBe(true);
      const room = roomResult.getRight();
      expect(room.status.isOccupied()).toBe(true);
    });

    it("should return validation error for invalid primitive data", () => {
      // Given
      const primitiveProps = {
        number: "", // Invalid empty room number
        type: "double",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 2,
      };
      
      // When
      const roomResult = Room.createFromPrimitives(primitiveProps);
      
      // Then
      expect(roomResult.isLeft()).toBe(true);
    });

    it("should return validation error for inconsistent capacity", () => {
      // Given
      const primitiveProps = {
        number: "103C",
        type: "single", // Single room max capacity is 2
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 5, // Invalid capacity for single room
      };
      
      // When
      const roomResult = Room.createFromPrimitives(primitiveProps);
      
      // Then
      expect(roomResult.isLeft()).toBe(true);
    });
  });
});
