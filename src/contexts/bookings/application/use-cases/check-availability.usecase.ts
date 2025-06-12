import { RoomId } from "@/rooms/domain/value-objects/room-id";
import type { ValidationError } from "@/shared/validation/validation-error";
import type { AvailabilityService } from "../../domain/services/availability.service";
import { DateRange } from "../../domain/value-objects/date-range";
import type { CheckAvailabilityDTO, CheckAvailabilityResponseDTO } from "../dtos/check-availability.dto";
import { ApplicationInvalidBookingDataError } from "../errors/application-booking.error";

/**
 * Use case for checking room availability.
 *
 * This use case handles availability checking for:
 * 1. Finding all available rooms for a given date range
 * 2. Checking if a specific room is available (if roomId is provided)
 *
 * The use case validates input data and delegates to the AvailabilityService domain service
 * for the actual availability logic.
 *
 * @example
 * ```typescript
 * const useCase = new CheckAvailabilityUseCase(availabilityService);
 *
 * // Check all available rooms
 * const result = await useCase.execute({
 *   checkInDate: "2024-06-01",
 *   checkOutDate: "2024-06-05"
 * });
 *
 * // Check specific room availability
 * const specificRoomResult = await useCase.execute({
 *   checkInDate: "2024-06-01",
 *   checkOutDate: "2024-06-05",
 *   roomId: "room-123"
 * });
 * ```
 */
export class CheckAvailabilityUseCase {
  constructor(private readonly availabilityService: AvailabilityService) {}

  /**
   * Executes the availability check process.
   *
   * @param dto - The availability check request data
   * @returns Either a ValidationError or the availability response
   */
  async execute(dto: CheckAvailabilityDTO): Promise<CheckAvailabilityResponseDTO | ValidationError> {
    try {
      // 1. Validate input data and convert to value objects
      const validation = this.validateInput(dto);
      if (validation instanceof ApplicationInvalidBookingDataError) {
        return validation;
      }

      const { dateRange, roomId } = validation;

      // 2. Check specific room availability if roomId provided
      let isAvailable: boolean | undefined;
      if (roomId) {
        isAvailable = await this.availabilityService.checkRoomAvailability(roomId, dateRange);
      }

      // 3. Find all available rooms
      const availableRoomIds = await this.availabilityService.findAvailableRooms(dateRange);

      // 4. Return response
      return {
        isAvailable,
        availableRoomIds: availableRoomIds.map((id) => id.value),
        dateRange: {
          checkIn: dateRange.checkIn.toISOString(),
          checkOut: dateRange.checkOut.toISOString(),
        },
      };
    } catch (error) {
      // Handle domain service errors
      if (error instanceof Error) {
        return new ApplicationInvalidBookingDataError([error as ValidationError]);
      }
      throw error;
    }
  }

  /**
   * Validates the input DTO and converts it to Value Objects.
   *
   * @param dto - Input data for availability check
   * @returns An object with validated value objects or a validation error
   */
  private validateInput(
    dto: CheckAvailabilityDTO,
  ): { dateRange: DateRange; roomId?: RoomId } | ApplicationInvalidBookingDataError {
    const errors: ValidationError[] = [];

    // Validate date range
    const dateRangeResult = DateRange.create(new Date(dto.checkInDate), new Date(dto.checkOutDate));
    if (dateRangeResult.isLeft()) {
      errors.push(dateRangeResult.getLeft());
    }

    // Validate room ID if provided
    let roomId: RoomId | undefined;
    if (dto.roomId) {
      const roomIdResult = RoomId.generate(dto.roomId);
      if (roomIdResult.isLeft()) {
        errors.push(roomIdResult.getLeft());
      } else {
        roomId = roomIdResult.getRight();
      }
    }

    if (errors.length > 0) {
      return new ApplicationInvalidBookingDataError(errors);
    }

    return {
      dateRange: dateRangeResult.getRight(),
      roomId,
    };
  }
}
