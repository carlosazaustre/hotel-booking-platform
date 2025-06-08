import { Criteria } from "@/shared/criteria/Criteria";
import type { ValidationError } from "@/shared/validation/validation-error";
import { ValidationError as ValidationErrorClass } from "@/shared/validation/validation-error";
import type {
  RoomFilterCriteria,
  RoomPaginationOptions,
  RoomRepository,
  RoomSearchResult,
  RoomSortOptions,
} from "../../domain/repositories/room-repository";
import { RoomStatus } from "../../domain/value-objects/room-status";
import { RoomType } from "../../domain/value-objects/room-type";
import type { ListRoomsDTO } from "../dtos/list-rooms.dto";
import type { PaginationMetadata, RoomListResponseDTO } from "../dtos/room-list-response.dto";
import { RoomRepositoryError } from "../errors/application-room.error";
import { mapRoomFromDomainToResultDTO } from "../mappers/room.mappers";

// Default pagination constants
const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

/**
 * Search rooms using the Criteria pattern.
 * This function demonstrates the new criteria-based approach for filtering and searching rooms.
 */
export const searchRooms = async (
  // biome-ignore lint/suspicious/noExplicitAny: Required by specification to accept any filter type
  filters: Record<string, any>,
  roomRepository: RoomRepository,
  sortBy?: string,
  sortDirection?: string,
  offset?: number,
  limit?: number,
) => {
  const criteria = new Criteria({
    filters,
    order: sortBy ? { field: sortBy, direction: sortDirection } : undefined,
    pagination: { offset, limit },
  });

  return await roomRepository.matching(criteria);
};

/**
 * Use case for listing rooms with filtering, pagination, and sorting capabilities.
 *
 * Supports filtering by room type, status, price range, and capacity.
 * Provides pagination and sorting functionality for efficient room browsing.
 * Does not require authentication and is optimized for public room discovery.
 */
export class ListRoomsUseCase {
  constructor(private readonly roomRepository: RoomRepository) {}

  /**
   * Executes the use case to list rooms with optional filters, pagination, and sorting.
   * @param dto - Data transfer object containing filter criteria and pagination options
   * @returns The paginated room list with metadata or validation errors
   */
  async execute(dto: ListRoomsDTO = {}): Promise<RoomListResponseDTO | ValidationError> {
    try {
      // 1. Validate and normalize pagination parameters
      const pagination = this.normalizePaginationOptions(dto);

      // 2. Validate and build filter criteria
      const filterResult = this.buildFilterCriteria(dto);
      if (filterResult instanceof Error) {
        return filterResult;
      }

      // 3. Validate and build sort options
      const sortOptions = this.buildSortOptions(dto);

      // 4. Fetch rooms from repository
      const searchResult = await this.roomRepository.findWithFilters(filterResult, pagination, sortOptions);

      // 5. Build response with pagination metadata
      return this.buildResponse(searchResult, pagination);
    } catch (error) {
      // Handle any unexpected repository errors
      const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
      return new RoomRepositoryError(errorMessage);
    }
  }

  /**
   * Normalizes and validates pagination options.
   */
  private normalizePaginationOptions(dto: ListRoomsDTO): RoomPaginationOptions {
    const page = Math.max(dto.page || DEFAULT_PAGE, 1);
    let size = dto.size || DEFAULT_PAGE_SIZE;

    // Ensure page size is within acceptable bounds
    size = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);

    return { page, size };
  }

  /**
   * Validates and builds filter criteria from DTO.
   */
  private buildFilterCriteria(dto: ListRoomsDTO): RoomFilterCriteria | ValidationError {
    const criteria: RoomFilterCriteria = {};

    // Validate and set room type filter
    if (dto.type) {
      const roomTypeResult = RoomType.create(dto.type);
      if (roomTypeResult.isLeft()) {
        return roomTypeResult.getLeft();
      }
      criteria.type = roomTypeResult.getRight();
    }

    // Validate and set room status filter
    if (dto.status) {
      const roomStatusResult = RoomStatus.create(dto.status);
      if (roomStatusResult.isLeft()) {
        return roomStatusResult.getLeft();
      }
      criteria.status = roomStatusResult.getRight();
    }

    // Validate price range
    if (dto.minPrice !== undefined) {
      if (typeof dto.minPrice !== "number" || dto.minPrice < 0) {
        return new ValidationErrorClass({
          field: "minPrice",
          message: "Minimum price must be a non-negative number",
          code: "invalid_min_price",
        });
      }
      criteria.minPrice = dto.minPrice;
    }

    if (dto.maxPrice !== undefined) {
      if (typeof dto.maxPrice !== "number" || dto.maxPrice < 0) {
        return new ValidationErrorClass({
          field: "maxPrice",
          message: "Maximum price must be a non-negative number",
          code: "invalid_max_price",
        });
      }
      criteria.maxPrice = dto.maxPrice;
    }

    // Validate price range consistency
    if (criteria.minPrice !== undefined && criteria.maxPrice !== undefined) {
      if (criteria.minPrice > criteria.maxPrice) {
        return new ValidationErrorClass({
          field: "priceRange",
          message: "Minimum price cannot be greater than maximum price",
          code: "invalid_price_range",
        });
      }
    }

    // Validate minimum capacity
    if (dto.minCapacity !== undefined) {
      if (!Number.isInteger(dto.minCapacity) || dto.minCapacity < 1) {
        return new ValidationErrorClass({
          field: "minCapacity",
          message: "Minimum capacity must be a positive integer",
          code: "invalid_min_capacity",
        });
      }
      criteria.minCapacity = dto.minCapacity;
    }

    return criteria;
  }

  /**
   * Builds sort options from DTO.
   */
  private buildSortOptions(dto: ListRoomsDTO): RoomSortOptions | undefined {
    if (!dto.sortBy) {
      return undefined;
    }

    const validSortFields: Array<"price" | "type" | "number"> = ["price", "type", "number"];
    const validDirections: Array<"asc" | "desc"> = ["asc", "desc"];

    if (!validSortFields.includes(dto.sortBy)) {
      return undefined;
    }

    const direction = dto.sortDirection && validDirections.includes(dto.sortDirection) ? dto.sortDirection : "asc";

    return {
      field: dto.sortBy,
      direction,
    };
  }

  /**
   * Builds the final response with pagination metadata.
   */
  private buildResponse(searchResult: RoomSearchResult, pagination: RoomPaginationOptions): RoomListResponseDTO {
    const totalPages = Math.ceil(searchResult.totalCount / pagination.size);

    const paginationMetadata: PaginationMetadata = {
      page: pagination.page,
      size: pagination.size,
      total: searchResult.totalCount,
      totalPages,
      hasNext: pagination.page < totalPages,
      hasPrevious: pagination.page > 1,
    };

    const rooms = searchResult.rooms.map(mapRoomFromDomainToResultDTO);

    return {
      rooms,
      pagination: paginationMetadata,
    };
  }
}
