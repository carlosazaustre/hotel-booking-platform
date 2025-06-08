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
      // Validate input and create parameters for repository
      const validationError = this.validateInput(dto);
      if (validationError) {
        return validationError;
      }

      const criteria = this.buildCriteria(dto);
      const pagination = this.buildPagination(dto);
      const sort = this.buildSort(dto);

      // Fetch rooms from repository
      const searchResult = await this.roomRepository.findWithFilters(criteria, pagination, sort);

      // Build and return response
      return this.buildResponse(searchResult, pagination);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
      return new RoomRepositoryError(errorMessage);
    }
  }

  /**
   * Validates the input DTO including domain objects.
   */
  private validateInput(dto: ListRoomsDTO): ValidationError | null {
    // Validate room type
    if (dto.type) {
      const roomTypeResult = RoomType.create(dto.type);
      if (roomTypeResult.isLeft()) {
        return roomTypeResult.getLeft();
      }
    }

    // Validate room status
    if (dto.status) {
      const roomStatusResult = RoomStatus.create(dto.status);
      if (roomStatusResult.isLeft()) {
        return roomStatusResult.getLeft();
      }
    }

    // Validate price range
    if (dto.minPrice !== undefined && (typeof dto.minPrice !== "number" || dto.minPrice < 0)) {
      return new ValidationErrorClass({
        field: "minPrice",
        message: "Minimum price must be a non-negative number",
        code: "invalid_min_price",
      });
    }

    if (dto.maxPrice !== undefined && (typeof dto.maxPrice !== "number" || dto.maxPrice < 0)) {
      return new ValidationErrorClass({
        field: "maxPrice",
        message: "Maximum price must be a non-negative number",
        code: "invalid_max_price",
      });
    }

    if (dto.minPrice !== undefined && dto.maxPrice !== undefined && dto.minPrice > dto.maxPrice) {
      return new ValidationErrorClass({
        field: "priceRange",
        message: "Minimum price cannot be greater than maximum price",
        code: "invalid_price_range",
      });
    }

    if (dto.minCapacity !== undefined && (!Number.isInteger(dto.minCapacity) || dto.minCapacity < 1)) {
      return new ValidationErrorClass({
        field: "minCapacity",
        message: "Minimum capacity must be a positive integer",
        code: "invalid_min_capacity",
      });
    }

    return null;
  }

  /**
   * Builds filter criteria from DTO (assumes validation has passed).
   */
  private buildCriteria(dto: ListRoomsDTO): RoomFilterCriteria {
    const criteria: RoomFilterCriteria = {};

    if (dto.type) {
      const roomTypeResult = RoomType.create(dto.type);
      if (roomTypeResult.isRight()) {
        criteria.type = roomTypeResult.getRight();
      }
    }

    if (dto.status) {
      const roomStatusResult = RoomStatus.create(dto.status);
      if (roomStatusResult.isRight()) {
        criteria.status = roomStatusResult.getRight();
      }
    }

    if (dto.minPrice !== undefined) criteria.minPrice = dto.minPrice;
    if (dto.maxPrice !== undefined) criteria.maxPrice = dto.maxPrice;
    if (dto.minCapacity !== undefined) criteria.minCapacity = dto.minCapacity;

    return criteria;
  }

  /**
   * Builds pagination options from DTO.
   */
  private buildPagination(dto: ListRoomsDTO): RoomPaginationOptions {
    const page = Math.max(dto.page || DEFAULT_PAGE, 1);
    const size = Math.min(Math.max(dto.size || DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE);
    return { page, size };
  }

  /**
   * Builds sort options from DTO.
   */
  private buildSort(dto: ListRoomsDTO): RoomSortOptions | undefined {
    if (!dto.sortBy || !["price", "type", "number"].includes(dto.sortBy)) {
      return undefined;
    }

    const direction = dto.sortDirection === "desc" ? "desc" : "asc";
    return { field: dto.sortBy, direction };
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
