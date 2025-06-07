import type { ValidationError } from "@/shared/validation/validation-error";
import { givenValidUuid } from "@/test/fixtures/common";
import {
  givenAvailableRoom,
  givenDoubleRoomType,
  givenMaintenanceRoomStatus,
  givenOccupiedRoom,
  givenSingleRoomType,
  givenSuiteRoomType,
  givenValidRoom,
  givenValidRoomPrice,
} from "@/test/fixtures/domain/rooms";
import { givenMockedRoomRepository } from "@/test/mocks/room-repository.mock";
import { vi } from "vitest";
import type { Room } from "../../domain/entities/room";
import type { RoomRepository, RoomSearchResult } from "../../domain/repositories/room-repository";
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

  describe("when listing rooms without filters", () => {
    it("should return paginated rooms with default pagination", async () => {
      // Given
      const rooms = [
        givenValidRoom(),
        givenValidRoom({ type: givenDoubleRoomType() }),
        givenValidRoom({ type: givenSuiteRoomType() }),
      ];
      const searchResult: RoomSearchResult = {
        rooms,
        totalCount: 3,
      };
      const dto: ListRoomsDTO = {};

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({}, { page: 1, size: 10 }, undefined);
      expect(result.rooms).toHaveLength(3);
      expect(result.pagination).toEqual({
        page: 1,
        size: 10,
        total: 3,
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
      });
    });

    it("should return empty result when no rooms exist", async () => {
      // Given
      const searchResult: RoomSearchResult = {
        rooms: [],
        totalCount: 0,
      };
      const dto: ListRoomsDTO = {};

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(result.rooms).toHaveLength(0);
      expect(result.pagination.total).toBe(0);
      expect(result.pagination.totalPages).toBe(0);
    });
  });

  describe("when filtering by room type", () => {
    it("should filter rooms by single type", async () => {
      // Given
      const singleRooms = [
        givenValidRoom({ type: givenSingleRoomType() }),
        givenValidRoom({ type: givenSingleRoomType() }),
      ];
      const searchResult: RoomSearchResult = {
        rooms: singleRooms,
        totalCount: 2,
      };
      const dto: ListRoomsDTO = { type: "single" };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        { type: expect.objectContaining({ value: "single" }) },
        { page: 1, size: 10 },
        undefined,
      );
      expect(result.rooms).toHaveLength(2);
      expect(result.rooms.every((room) => room.type === "single")).toBe(true);
    });

    it("should return validation error for invalid room type", async () => {
      // Given
      const dto: ListRoomsDTO = { type: "invalid_type" };

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(roomRepository.findWithFilters).not.toHaveBeenCalled();
      expect(error.name).toBe("InvalidRoomTypeError");
      expect(error.field).toBe("roomType");
    });
  });

  describe("when filtering by room status", () => {
    it("should filter rooms by available status", async () => {
      // Given
      const availableRooms = [givenAvailableRoom(), givenAvailableRoom()];
      const searchResult: RoomSearchResult = {
        rooms: availableRooms,
        totalCount: 2,
      };
      const dto: ListRoomsDTO = { status: "available" };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        { status: expect.objectContaining({ value: "available" }) },
        { page: 1, size: 10 },
        undefined,
      );
      expect(result.rooms).toHaveLength(2);
      expect(result.rooms.every((room) => room.isAvailable)).toBe(true);
    });

    it("should filter rooms by occupied status", async () => {
      // Given
      const occupiedRooms = [givenOccupiedRoom(), givenOccupiedRoom()];
      const searchResult: RoomSearchResult = {
        rooms: occupiedRooms,
        totalCount: 2,
      };
      const dto: ListRoomsDTO = { status: "occupied" };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        { status: expect.objectContaining({ value: "occupied" }) },
        { page: 1, size: 10 },
        undefined,
      );
      expect(result.rooms).toHaveLength(2);
      expect(result.rooms.every((room) => !room.isAvailable && room.status === "occupied")).toBe(true);
    });

    it("should return validation error for invalid room status", async () => {
      // Given
      const dto: ListRoomsDTO = { status: "invalid_status" };

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(roomRepository.findWithFilters).not.toHaveBeenCalled();
      expect(error.name).toBe("InvalidRoomStatusError");
      expect(error.field).toBe("status");
    });
  });

  describe("when filtering by price range", () => {
    it("should filter rooms by minimum price", async () => {
      // Given
      const expensiveRooms = [
        givenValidRoom({ price: givenValidRoomPrice(150) }),
        givenValidRoom({ price: givenValidRoomPrice(200) }),
      ];
      const searchResult: RoomSearchResult = {
        rooms: expensiveRooms,
        totalCount: 2,
      };
      const dto: ListRoomsDTO = { minPrice: 100 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({ minPrice: 100 }, { page: 1, size: 10 }, undefined);
      expect(result.rooms).toHaveLength(2);
      expect(result.rooms.every((room) => room.priceAmount >= 100)).toBe(true);
    });

    it("should filter rooms by maximum price", async () => {
      // Given
      const cheapRooms = [
        givenValidRoom({ price: givenValidRoomPrice(50) }),
        givenValidRoom({ price: givenValidRoomPrice(75) }),
      ];
      const searchResult: RoomSearchResult = {
        rooms: cheapRooms,
        totalCount: 2,
      };
      const dto: ListRoomsDTO = { maxPrice: 100 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({ maxPrice: 100 }, { page: 1, size: 10 }, undefined);
      expect(result.rooms).toHaveLength(2);
      expect(result.rooms.every((room) => room.priceAmount <= 100)).toBe(true);
    });

    it("should filter rooms by price range", async () => {
      // Given
      const midRangeRooms = [
        givenValidRoom({ price: givenValidRoomPrice(150) }),
        givenValidRoom({ price: givenValidRoomPrice(180) }),
      ];
      const searchResult: RoomSearchResult = {
        rooms: midRangeRooms,
        totalCount: 2,
      };
      const dto: ListRoomsDTO = { minPrice: 100, maxPrice: 200 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        { minPrice: 100, maxPrice: 200 },
        { page: 1, size: 10 },
        undefined,
      );
      expect(result.rooms).toHaveLength(2);
      expect(result.rooms.every((room) => room.priceAmount >= 100 && room.priceAmount <= 200)).toBe(true);
    });

    it("should return validation error for negative minimum price", async () => {
      // Given
      const dto: ListRoomsDTO = { minPrice: -50 };

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(roomRepository.findWithFilters).not.toHaveBeenCalled();
      expect(error.field).toBe("minPrice");
      expect(error.code).toBe("invalid_min_price");
    });

    it("should return validation error for negative maximum price", async () => {
      // Given
      const dto: ListRoomsDTO = { maxPrice: -100 };

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(roomRepository.findWithFilters).not.toHaveBeenCalled();
      expect(error.field).toBe("maxPrice");
      expect(error.code).toBe("invalid_max_price");
    });

    it("should return validation error when minimum price is greater than maximum price", async () => {
      // Given
      const dto: ListRoomsDTO = { minPrice: 200, maxPrice: 100 };

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(roomRepository.findWithFilters).not.toHaveBeenCalled();
      expect(error.field).toBe("priceRange");
      expect(error.code).toBe("invalid_price_range");
    });
  });

  describe("when filtering by capacity", () => {
    it("should filter rooms by minimum capacity", async () => {
      // Given
      const largeRooms = [
        givenValidRoom({ type: givenDoubleRoomType() }),
        givenValidRoom({ type: givenSuiteRoomType() }),
      ];
      const searchResult: RoomSearchResult = {
        rooms: largeRooms,
        totalCount: 2,
      };
      const dto: ListRoomsDTO = { minCapacity: 2 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({ minCapacity: 2 }, { page: 1, size: 10 }, undefined);
      expect(result.rooms).toHaveLength(2);
      expect(result.rooms.every((room) => room.capacity >= 2)).toBe(true);
    });

    it("should return validation error for invalid minimum capacity", async () => {
      // Given
      const dto: ListRoomsDTO = { minCapacity: 0 };

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(roomRepository.findWithFilters).not.toHaveBeenCalled();
      expect(error.field).toBe("minCapacity");
      expect(error.code).toBe("invalid_min_capacity");
    });

    it("should return validation error for non-integer minimum capacity", async () => {
      // Given
      const dto: ListRoomsDTO = { minCapacity: 2.5 };

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(roomRepository.findWithFilters).not.toHaveBeenCalled();
      expect(error.field).toBe("minCapacity");
      expect(error.code).toBe("invalid_min_capacity");
    });
  });

  describe("when using pagination", () => {
    it("should handle custom page and size", async () => {
      // Given
      const rooms = Array(5)
        .fill(null)
        .map(() => givenValidRoom());
      const searchResult: RoomSearchResult = {
        rooms,
        totalCount: 25,
      };
      const dto: ListRoomsDTO = { page: 3, size: 5 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({}, { page: 3, size: 5 }, undefined);
      expect(result.pagination).toEqual({
        page: 3,
        size: 5,
        total: 25,
        totalPages: 5,
        hasNext: true,
        hasPrevious: true,
      });
    });

    it("should normalize invalid page to 1", async () => {
      // Given
      const searchResult: RoomSearchResult = { rooms: [], totalCount: 0 };
      const dto: ListRoomsDTO = { page: -1 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      await useCase.execute(dto);

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({}, { page: 1, size: 10 }, undefined);
    });

    it("should limit page size to maximum allowed", async () => {
      // Given
      const searchResult: RoomSearchResult = { rooms: [], totalCount: 0 };
      const dto: ListRoomsDTO = { size: 150 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      await useCase.execute(dto);

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({}, { page: 1, size: 100 }, undefined);
    });

    it("should use default page size when size is 0", async () => {
      // Given
      const searchResult: RoomSearchResult = { rooms: [], totalCount: 0 };
      const dto: ListRoomsDTO = { size: 0 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      await useCase.execute(dto);

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({}, { page: 1, size: 10 }, undefined);
    });

    it("should set page size to 1 when explicitly requested", async () => {
      // Given
      const searchResult: RoomSearchResult = { rooms: [], totalCount: 0 };
      const dto: ListRoomsDTO = { size: 1 };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      await useCase.execute(dto);

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({}, { page: 1, size: 1 }, undefined);
    });
  });

  describe("when using sorting", () => {
    it("should sort by price ascending", async () => {
      // Given
      const rooms = [givenValidRoom()];
      const searchResult: RoomSearchResult = { rooms, totalCount: 1 };
      const dto: ListRoomsDTO = { sortBy: "price", sortDirection: "asc" };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      await useCase.execute(dto);

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        {},
        { page: 1, size: 10 },
        { field: "price", direction: "asc" },
      );
    });

    it("should sort by type descending", async () => {
      // Given
      const rooms = [givenValidRoom()];
      const searchResult: RoomSearchResult = { rooms, totalCount: 1 };
      const dto: ListRoomsDTO = { sortBy: "type", sortDirection: "desc" };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      await useCase.execute(dto);

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        {},
        { page: 1, size: 10 },
        { field: "type", direction: "desc" },
      );
    });

    it("should default to ascending when sort direction is invalid", async () => {
      // Given
      const rooms = [givenValidRoom()];
      const searchResult: RoomSearchResult = { rooms, totalCount: 1 };
      const dto: ListRoomsDTO = { sortBy: "number", sortDirection: "invalid" as "asc" | "desc" };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      await useCase.execute(dto);

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        {},
        { page: 1, size: 10 },
        { field: "number", direction: "asc" },
      );
    });

    it("should ignore invalid sort field", async () => {
      // Given
      const rooms = [givenValidRoom()];
      const searchResult: RoomSearchResult = { rooms, totalCount: 1 };
      const dto: ListRoomsDTO = { sortBy: "invalid" as "price" | "type" | "number" };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      await useCase.execute(dto);

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith({}, { page: 1, size: 10 }, undefined);
    });
  });

  describe("when combining multiple filters", () => {
    it("should apply multiple filters together", async () => {
      // Given
      const filteredRooms = [
        givenAvailableRoom({
          type: givenSingleRoomType(),
          price: givenValidRoomPrice(80),
        }),
      ];
      const searchResult: RoomSearchResult = {
        rooms: filteredRooms,
        totalCount: 1,
      };
      const dto: ListRoomsDTO = {
        type: "single",
        status: "available",
        minPrice: 50,
        maxPrice: 100,
        minCapacity: 1,
        page: 1,
        size: 20,
        sortBy: "price",
        sortDirection: "asc",
      };

      vi.mocked(roomRepository.findWithFilters).mockResolvedValueOnce(searchResult);

      // When
      const result = (await useCase.execute(dto)) as RoomListResponseDTO;

      // Then
      expect(roomRepository.findWithFilters).toHaveBeenCalledWith(
        {
          type: expect.objectContaining({ value: "single" }),
          status: expect.objectContaining({ value: "available" }),
          minPrice: 50,
          maxPrice: 100,
          minCapacity: 1,
        },
        { page: 1, size: 20 },
        { field: "price", direction: "asc" },
      );
      expect(result.rooms).toHaveLength(1);
      expect(result.rooms[0].type).toBe("single");
      expect(result.rooms[0].isAvailable).toBe(true);
    });
  });

  describe("when repository throws an error", () => {
    it("should handle repository errors gracefully", async () => {
      // Given
      const dto: ListRoomsDTO = {};
      const repositoryError = new Error("Database connection failed");

      vi.mocked(roomRepository.findWithFilters).mockRejectedValueOnce(repositoryError);

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(error.name).toBe("RoomRepositoryError");
      expect(error.field).toBe("repository");
      expect(error.message).toBe("Room repository error: Database connection failed");
      expect(error.code).toBe("room_repository_error");
    });

    it("should handle unknown repository errors", async () => {
      // Given
      const dto: ListRoomsDTO = {};

      vi.mocked(roomRepository.findWithFilters).mockRejectedValueOnce("Unknown error");

      // When
      const error = (await useCase.execute(dto)) as ValidationError;

      // Then
      expect(error.message).toBe("Room repository error: Unknown repository error");
    });
  });
});
