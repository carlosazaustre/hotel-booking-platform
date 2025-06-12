/**
 * Data Transfer Object for checking room availability.
 *
 * Contains the date range information needed to check room availability.
 * Used by the CheckAvailabilityUseCase to validate and process availability requests.
 *
 * @example
 * ```typescript
 * const checkAvailabilityDTO: CheckAvailabilityDTO = {
 *   checkInDate: "2024-06-01",
 *   checkOutDate: "2024-06-05",
 *   roomId: "room-456" // optional - if provided, checks specific room
 * };
 *
 * const result = await checkAvailabilityUseCase.execute(checkAvailabilityDTO);
 * ```
 */
export type CheckAvailabilityDTO = {
  /** Check-in date in ISO string format */
  checkInDate: string;
  /** Check-out date in ISO string format */
  checkOutDate: string;
  /** Optional room ID to check specific room availability */
  roomId?: string;
};

/**
 * Response DTO for room availability check result.
 *
 * Contains availability information for the requested date range.
 */
export type CheckAvailabilityResponseDTO = {
  /** Whether the specific room (if provided) is available */
  isAvailable?: boolean;
  /** List of available room IDs for the date range */
  availableRoomIds: string[];
  /** Date range that was checked */
  dateRange: {
    checkIn: string;
    checkOut: string;
  };
};
