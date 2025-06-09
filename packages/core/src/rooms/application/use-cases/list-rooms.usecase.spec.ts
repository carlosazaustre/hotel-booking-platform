import { Money, MoneyCurrencyValue } from "@/shared/domain/value-objects/money";
import { ValidationError } from "@/shared/validation/validation-error";
import { givenValidUuid } from "@/test/fixtures/common";
import { givenValidRoom, givenValidRoomId } from "@/test/fixtures/domain/rooms";
import { givenMockedRoomRepository } from "@/test/mocks/room-repository.mock";
import { vi } from "vitest";
import type { Room } from "../../domain/entities/room";
import type { PaginatedRoomsResult, RoomRepository } from "../../domain/repositories/room-repository";
import { Capacity } from "../../domain/value-objects/capacity";
import { RoomNumber } from "../../domain/value-objects/room-number";
import { RoomStatus } from "../../domain/value-objects/room-status";
import { RoomType } from "../../domain/value-objects/room-type";
import type { ListRoomsDTO } from "../dtos/list-rooms.dto";
import type { RoomListResponseDTO } from "../dtos/room-list-response.dto";
import { ListRoomsUseCase } from "./list-rooms.usecase";

describe("ListRoomsUseCase", () => {
  let roomRepository: RoomRepository;
  let useCase: ListRoomsUseCase;

  beforeEach(() => {
    roomRepository = givenMockedRoomRepository();
    useCase = new ListRoomsUseCase(roomRepository);
  });

  const createTestRoom = (
    overrides: Partial<{
      id: string;
      number: string;
      type: string;
      price: number;
      capacity: number;
      status: string;
    }> = {},
  ): Room => {
    const roomId = givenValidRoomId(overrides.id || givenValidUuid());
    const roomNumber = RoomNumber.create(overrides.number || "101").getOrThrow();
    const roomType = RoomType.create(overrides.type || "double").getOrThrow();
    const price = Money.create({
      amount: overrides.price || 100,
      currency: MoneyCurrencyValue.USD,
    }).getOrThrow();
    const capacity = Capacity.create(overrides.capacity || 2).getOrThrow();
    const status = overrides.status ? RoomStatus.create(overrides.status).getOrThrow() : RoomStatus.available();

    return givenValidRoom({
      id: roomId,
      number: roomNumber,
      type: roomType,
      price,
      capacity,
      status,
    });
  };

  const createMockPaginatedResult = (
    rooms: Room[],
    total = rooms.length,
    page = 1,
    limit = 10,
  ): PaginatedRoomsResult => ({
    rooms,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });

  describe("when listing rooms with default parameters", () => {
    it("should return paginated rooms with default sorting and pagination", async () => {
      // Given
      const room1 = createTestRoom({ number: "101", type: "single" });
      const room2 = createTestRoom({ number: "102", type: "double" });
      const mockResult = createMockPaginatedResult([room1, room2]);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = {};

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      const response = result as RoomListResponseDTO;
      expect(response.rooms).toHaveLength(2);
      expect(response.pagination.page).toBe(1);
      expect(response.pagination.limit).toBe(10);
      expect(response.pagination.total).toBe(2);
      expect(response.pagination.totalPages).toBe(1);

      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        undefined,
        { field: "number", direction: "asc" },
        { page: 1, limit: 10 },
      );
    });
  });

  describe("when listing rooms with type filter", () => {
    it("should filter rooms by valid type", async () => {
      // Given
      const room = createTestRoom({ type: "suite" });
      const mockResult = createMockPaginatedResult([room]);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = { type: "suite" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        expect.objectContaining({
          type: expect.any(RoomType),
        }),
        expect.any(Object),
        expect.any(Object),
      );
    });

    it("should return validation error for invalid type", async () => {
      // Given
      const dto: ListRoomsDTO = { type: "invalid-type" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("roomType");
    });
  });

  describe("when listing rooms with status filter", () => {
    it("should filter rooms by valid status", async () => {
      // Given
      const room = createTestRoom({ status: "occupied" });
      const mockResult = createMockPaginatedResult([room]);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = { status: "occupied" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        expect.objectContaining({
          status: expect.any(RoomStatus),
        }),
        expect.any(Object),
        expect.any(Object),
      );
    });

    it("should return validation error for invalid status", async () => {
      // Given
      const dto: ListRoomsDTO = { status: "invalid-status" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("status");
    });
  });

  describe("when listing rooms with price filters", () => {
    it("should filter rooms by price range", async () => {
      // Given
      const room = createTestRoom({ price: 150 });
      const mockResult = createMockPaginatedResult([room]);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = { minPrice: 100, maxPrice: 200 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        expect.objectContaining({
          minPrice: 100,
          maxPrice: 200,
        }),
        expect.any(Object),
        expect.any(Object),
      );
    });

    it("should return validation error when minPrice is negative", async () => {
      // Given
      const dto: ListRoomsDTO = { minPrice: -10 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("minPrice");
    });

    it("should return validation error when maxPrice is negative", async () => {
      // Given
      const dto: ListRoomsDTO = { maxPrice: -10 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("maxPrice");
    });

    it("should return validation error when minPrice > maxPrice", async () => {
      // Given
      const dto: ListRoomsDTO = { minPrice: 200, maxPrice: 100 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("priceRange");
    });
  });

  describe("when listing rooms with capacity filter", () => {
    it("should filter rooms by minimum capacity", async () => {
      // Given
      const room = createTestRoom({ capacity: 4 });
      const mockResult = createMockPaginatedResult([room]);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = { minCapacity: 3 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        expect.objectContaining({
          minCapacity: 3,
        }),
        expect.any(Object),
        expect.any(Object),
      );
    });

    it("should return validation error for invalid capacity", async () => {
      // Given
      const dto: ListRoomsDTO = { minCapacity: 0 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("minCapacity");
    });
  });

  describe("when listing rooms with sorting", () => {
    it("should sort by price ascending", async () => {
      // Given
      const room = createTestRoom();
      const mockResult = createMockPaginatedResult([room]);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = { sortBy: "price", sortDirection: "asc" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        undefined,
        { field: "price", direction: "asc" },
        expect.any(Object),
      );
    });

    it("should sort by type descending", async () => {
      // Given
      const room = createTestRoom();
      const mockResult = createMockPaginatedResult([room]);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = { sortBy: "type", sortDirection: "desc" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        undefined,
        { field: "type", direction: "desc" },
        expect.any(Object),
      );
    });

    it("should return validation error for invalid sort field", async () => {
      // Given
      const dto: ListRoomsDTO = { sortBy: "invalid" as "price" | "type" | "number" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("sortBy");
    });

    it("should return validation error for invalid sort direction", async () => {
      // Given
      const dto: ListRoomsDTO = { sortDirection: "invalid" as "asc" | "desc" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("sortDirection");
    });
  });

  describe("when listing rooms with pagination", () => {
    it("should paginate results correctly", async () => {
      // Given
      const room = createTestRoom();
      const mockResult = createMockPaginatedResult([room], 25, 2, 5);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = { page: 2, limit: 5 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      const response = result as RoomListResponseDTO;
      expect(response.pagination.page).toBe(2);
      expect(response.pagination.limit).toBe(5);
      expect(response.pagination.total).toBe(25);
      expect(response.pagination.totalPages).toBe(5);

      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(undefined, expect.any(Object), { page: 2, limit: 5 });
    });

    it("should return validation error for invalid page", async () => {
      // Given
      const dto: ListRoomsDTO = { page: 0 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("page");
    });

    it("should return validation error for invalid limit", async () => {
      // Given
      const dto: ListRoomsDTO = { limit: 0 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("limit");
    });

    it("should return validation error for limit exceeding maximum", async () => {
      // Given
      const dto: ListRoomsDTO = { limit: 101 };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.field).toBe("limit");
    });
  });

  describe("when repository throws error", () => {
    it("should handle repository errors gracefully", async () => {
      // Given
      vi.mocked(roomRepository.findWithFilters).mockRejectedValue(new Error("Database connection failed"));
      const dto: ListRoomsDTO = {};

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toBeInstanceOf(ValidationError);
      const error = result as ValidationError;
      expect(error.name).toBe("RoomRepositoryError");
      expect(error.message).toContain("Database connection failed");
    });
  });

  describe("when listing rooms with complex filters", () => {
    it("should handle multiple filters correctly", async () => {
      // Given
      const room = createTestRoom({
        type: "suite",
        status: "available",
        price: 250,
        capacity: 4,
      });
      const mockResult = createMockPaginatedResult([room]);

      vi.mocked(roomRepository.findWithFilters).mockResolvedValue(mockResult);
      const dto: ListRoomsDTO = {
        type: "suite",
        status: "available",
        minPrice: 200,
        maxPrice: 300,
        minCapacity: 3,
        sortBy: "price",
        sortDirection: "desc",
        page: 1,
        limit: 20,
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toBeInstanceOf(ValidationError);
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        expect.objectContaining({
          type: expect.any(RoomType),
          status: expect.any(RoomStatus),
          minPrice: 200,
          maxPrice: 300,
          minCapacity: 3,
        }),
        { field: "price", direction: "desc" },
        { page: 1, limit: 20 },
      );
    });
  });
});
