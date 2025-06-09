import { ValidationError } from "@/shared/validation/validation-error";
import type {
  RoomFilters,
  RoomPagination,
  RoomRepository,
  RoomSorting,
} from "../../domain/repositories/room-repository";
import { RoomStatus } from "../../domain/value-objects/room-status";
import { RoomType } from "../../domain/value-objects/room-type";
import type { ListRoomsDTO } from "../dtos/list-rooms.dto";
import type { RoomListResponseDTO } from "../dtos/room-list-response.dto";
import { RoomRepositoryError } from "../errors/application-room.error";
import { mapRoomFromDomainToResultDTO } from "../mappers/room.mappers";

/**
 * Use case for listing rooms with filters, sorting, and pagination.
 *
 * This use case allows users to search and browse available rooms with various
 * filtering criteria including type, status, price range, and capacity.
 * Results are paginated and can be sorted by different fields.
 */
export class ListRoomsUseCase {
  private static readonly DEFAULT_PAGE = 1;
  private static readonly DEFAULT_LIMIT = 10;
  private static readonly MAX_LIMIT = 100;
  private static readonly DEFAULT_SORT_BY = "number";
  private static readonly DEFAULT_SORT_DIRECTION = "asc";

  constructor(private readonly roomRepository: RoomRepository) {}

  /**
   * Executes the use case to list rooms with filters and pagination.
   * Validates input parameters, applies filters, and returns paginated results.
   * @param dto - Data transfer object containing filter and pagination parameters
   * @returns The paginated room results or a ValidationError on failure
   */
  async execute(dto: ListRoomsDTO): Promise<RoomListResponseDTO | ValidationError> {
    try {
      // 1. Validate and normalize pagination parameters
      const paginationResult = this.validateAndNormalizePagination(dto);
      if (paginationResult instanceof ValidationError) {
        return paginationResult;
      }
      const pagination = paginationResult;

      // 2. Validate and convert filters
      const filtersResult = this.validateAndConvertFilters(dto);
      if (filtersResult instanceof ValidationError) {
        return filtersResult;
      }
      const filters = filtersResult;

      // 3. Validate and normalize sorting
      const sortingResult = this.validateAndNormalizeSorting(dto);
      if (sortingResult instanceof ValidationError) {
        return sortingResult;
      }
      const sorting = sortingResult;

      // 4. Fetch rooms from repository
      const result = await this.roomRepository.findWithFilters(filters, sorting, pagination);

      // 5. Map rooms to DTOs and return response
      return {
        rooms: result.rooms.map((room) => mapRoomFromDomainToResultDTO(room)),
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      };
    } catch (error) {
      return this.handleRepositoryError(error);
    }
  }

  /**
   * Validates and normalizes pagination parameters.
   * @param dto - The input DTO containing pagination parameters
   * @returns Normalized pagination parameters or a ValidationError
   */
  private validateAndNormalizePagination(dto: ListRoomsDTO): RoomPagination | ValidationError {
    const page = dto.page ?? ListRoomsUseCase.DEFAULT_PAGE;
    const limit = dto.limit ?? ListRoomsUseCase.DEFAULT_LIMIT;

    if (!Number.isInteger(page) || page < 1) {
      return new ValidationError({
        field: "page",
        message: "Page must be a positive integer starting from 1",
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > ListRoomsUseCase.MAX_LIMIT) {
      return new ValidationError({
        field: "limit",
        message: `Limit must be a positive integer between 1 and ${ListRoomsUseCase.MAX_LIMIT}`,
      });
    }

    return { page, limit };
  }

  /**
   * Validates and converts string-based filters to domain value objects.
   * @param dto - The input DTO containing filter parameters
   * @returns Converted filters or a ValidationError
   */
  private validateAndConvertFilters(dto: ListRoomsDTO): RoomFilters | ValidationError | undefined {
    const filters: RoomFilters = {};

    // Validate room type filter
    if (dto.type) {
      const roomTypeResult = RoomType.create(dto.type);
      if (roomTypeResult.isLeft()) {
        return roomTypeResult.getLeft();
      }
      filters.type = roomTypeResult.getRight();
    }

    // Validate room status filter
    if (dto.status) {
      const roomStatusResult = RoomStatus.create(dto.status);
      if (roomStatusResult.isLeft()) {
        return roomStatusResult.getLeft();
      }
      filters.status = roomStatusResult.getRight();
    }

    // Validate price range filters
    if (dto.minPrice !== undefined) {
      if (typeof dto.minPrice !== "number" || dto.minPrice < 0) {
        return new ValidationError({
          field: "minPrice",
          message: "Minimum price must be a non-negative number",
        });
      }
      filters.minPrice = dto.minPrice;
    }

    if (dto.maxPrice !== undefined) {
      if (typeof dto.maxPrice !== "number" || dto.maxPrice < 0) {
        return new ValidationError({
          field: "maxPrice",
          message: "Maximum price must be a non-negative number",
        });
      }
      filters.maxPrice = dto.maxPrice;
    }

    // Validate price range consistency
    if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
      if (filters.minPrice > filters.maxPrice) {
        return new ValidationError({
          field: "priceRange",
          message: "Minimum price cannot be greater than maximum price",
        });
      }
    }

    // Validate capacity filter
    if (dto.minCapacity !== undefined) {
      if (!Number.isInteger(dto.minCapacity) || dto.minCapacity < 1) {
        return new ValidationError({
          field: "minCapacity",
          message: "Minimum capacity must be a positive integer",
        });
      }
      filters.minCapacity = dto.minCapacity;
    }

    // Return undefined if no filters were set
    return Object.keys(filters).length > 0 ? filters : undefined;
  }

  /**
   * Validates and normalizes sorting parameters.
   * @param dto - The input DTO containing sorting parameters
   * @returns Normalized sorting parameters or a ValidationError
   */
  private validateAndNormalizeSorting(dto: ListRoomsDTO): RoomSorting | ValidationError {
    const field = dto.sortBy ?? ListRoomsUseCase.DEFAULT_SORT_BY;
    const direction = dto.sortDirection ?? ListRoomsUseCase.DEFAULT_SORT_DIRECTION;

    const allowedFields = ["price", "type", "number"];
    if (!allowedFields.includes(field)) {
      return new ValidationError({
        field: "sortBy",
        message: `Sort field must be one of: ${allowedFields.join(", ")}`,
      });
    }

    const allowedDirections = ["asc", "desc"];
    if (!allowedDirections.includes(direction)) {
      return new ValidationError({
        field: "sortDirection",
        message: `Sort direction must be one of: ${allowedDirections.join(", ")}`,
      });
    }

    return {
      field: field as "price" | "type" | "number",
      direction: direction as "asc" | "desc",
    };
  }

  /**
   * Handles repository errors and maps them to a RoomRepositoryError.
   * @param error - The error thrown during repository operations
   * @returns A RoomRepositoryError with the error message
   */
  private handleRepositoryError(error: unknown): RoomRepositoryError {
    const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
    return new RoomRepositoryError(errorMessage);
  }
}
