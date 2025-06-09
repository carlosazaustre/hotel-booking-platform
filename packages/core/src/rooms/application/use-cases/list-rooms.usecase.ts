import { ValidationError } from "@/shared/validation/validation-error";
import type { Criteria } from "../../../_shared/domain/criteria";
import { RoomCriteria } from "../../domain/criteria/room-criteria";
import type { RoomRepository } from "../../domain/repositories/room-repository";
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
   * Validates input parameters, builds criteria, and returns paginated results.
   * @param dto - Data transfer object containing filter and pagination parameters
   * @returns The paginated room results or a ValidationError on failure
   */
  async execute(dto: ListRoomsDTO): Promise<RoomListResponseDTO | ValidationError | RoomRepositoryError> {
    try {
      // 1. Validate input parameters
      const validationResult = this.validateInputParameters(dto);
      if (validationResult instanceof ValidationError) {
        return validationResult;
      }

      // 2. Build criteria from validated DTO
      const criteriaResult = this.buildCriteriaFromDTO(dto);
      if (criteriaResult instanceof ValidationError) {
        return criteriaResult;
      }
      const criteria = criteriaResult;

      // 3. Fetch rooms from repository using criteria
      const result = await this.roomRepository.matching(criteria);

      // 4. Map rooms to DTOs and return response
      return {
        rooms: result.items.map((room) => mapRoomFromDomainToResultDTO(room)),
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
   * Validates all input parameters in the DTO.
   * @param dto - The input DTO containing all parameters
   * @returns ValidationError if any parameter is invalid, null otherwise
   */
  private validateInputParameters(dto: ListRoomsDTO): ValidationError | null {
    // Validate pagination parameters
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

    // Validate price range filters
    if (dto.minPrice !== undefined && (typeof dto.minPrice !== "number" || dto.minPrice < 0)) {
      return new ValidationError({
        field: "minPrice",
        message: "Minimum price must be a non-negative number",
      });
    }

    if (dto.maxPrice !== undefined && (typeof dto.maxPrice !== "number" || dto.maxPrice < 0)) {
      return new ValidationError({
        field: "maxPrice",
        message: "Maximum price must be a non-negative number",
      });
    }

    // Validate price range consistency
    if (dto.minPrice !== undefined && dto.maxPrice !== undefined && dto.minPrice > dto.maxPrice) {
      return new ValidationError({
        field: "priceRange",
        message: "Minimum price cannot be greater than maximum price",
      });
    }

    // Validate capacity filter
    if (dto.minCapacity !== undefined && (!Number.isInteger(dto.minCapacity) || dto.minCapacity < 1)) {
      return new ValidationError({
        field: "minCapacity",
        message: "Minimum capacity must be a positive integer",
      });
    }

    // Validate sorting parameters
    const sortBy = dto.sortBy ?? ListRoomsUseCase.DEFAULT_SORT_BY;
    const sortDirection = dto.sortDirection ?? ListRoomsUseCase.DEFAULT_SORT_DIRECTION;

    const allowedFields = ["price", "type", "number"];
    if (!allowedFields.includes(sortBy)) {
      return new ValidationError({
        field: "sortBy",
        message: `Sort field must be one of: ${allowedFields.join(", ")}`,
      });
    }

    const allowedDirections = ["asc", "desc"];
    if (!allowedDirections.includes(sortDirection)) {
      return new ValidationError({
        field: "sortDirection",
        message: `Sort direction must be one of: ${allowedDirections.join(", ")}`,
      });
    }

    return null;
  }

  /**
   * Builds criteria from the validated DTO parameters.
   * @param dto - The input DTO containing filter and pagination parameters
   * @returns Built Criteria or ValidationError if conversion fails
   */
  private buildCriteriaFromDTO(dto: ListRoomsDTO): Criteria | ValidationError {
    let criteria = RoomCriteria.empty();

    // Add filters
    if (dto.type) {
      const roomTypeResult = RoomType.create(dto.type);
      if (roomTypeResult.isLeft()) {
        return roomTypeResult.getLeft();
      }
      criteria = criteria.withType(roomTypeResult.getRight());
    }

    if (dto.status) {
      const roomStatusResult = RoomStatus.create(dto.status);
      if (roomStatusResult.isLeft()) {
        return roomStatusResult.getLeft();
      }
      criteria = criteria.withStatus(roomStatusResult.getRight());
    }

    if (dto.minPrice !== undefined) {
      criteria = criteria.withMinPrice(dto.minPrice);
    }

    if (dto.maxPrice !== undefined) {
      criteria = criteria.withMaxPrice(dto.maxPrice);
    }

    if (dto.minCapacity !== undefined) {
      criteria = criteria.withMinCapacity(dto.minCapacity);
    }

    // Add sorting
    const sortBy = dto.sortBy ?? ListRoomsUseCase.DEFAULT_SORT_BY;
    const sortDirection = dto.sortDirection ?? ListRoomsUseCase.DEFAULT_SORT_DIRECTION;

    switch (sortBy) {
      case "price":
        criteria = criteria.sortByPrice(sortDirection as "asc" | "desc");
        break;
      case "type":
        criteria = criteria.sortByType(sortDirection as "asc" | "desc");
        break;
      case "number":
        criteria = criteria.sortByNumber(sortDirection as "asc" | "desc");
        break;
    }

    // Add pagination
    const page = dto.page ?? ListRoomsUseCase.DEFAULT_PAGE;
    const limit = dto.limit ?? ListRoomsUseCase.DEFAULT_LIMIT;
    criteria = criteria.paginate(page, limit);

    return criteria.getCriteria();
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
