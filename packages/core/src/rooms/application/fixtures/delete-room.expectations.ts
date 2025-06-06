import { expect, vi } from "vitest";
import type { BookingRepository } from "../../../bookings/domain/repositories/BookingRepository";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import type { RoomId } from "../../domain/value-objects/room-id";

// Test expectations for DeleteRoomUseCase
// biome-ignore lint/suspicious/noExplicitAny: Test expectations require any for flexible validation
export function expectErrorResult(result: any, expectedError: any) {
  expect(result).toMatchObject({
    name: expectedError.name,
    field: expectedError.field,
    message: expectedError.message,
    code: expectedError.code,
  });
}

export function expectRepositoryNotCalled(mockRoomRepository: RoomRepository) {
  expect(mockRoomRepository.findById).not.toHaveBeenCalled();
  expect(mockRoomRepository.deleteById).not.toHaveBeenCalled();
}

export function expectFindByIdCalledWith(mockRoomRepository: RoomRepository, roomId: string) {
  expect(mockRoomRepository.findById).toHaveBeenCalledWith(
    expect.objectContaining({
      value: roomId,
    }),
  );
}

export function expectDeleteByIdCalledWith(mockRoomRepository: RoomRepository, roomId: string) {
  expect(mockRoomRepository.deleteById).toHaveBeenCalledWith(
    expect.objectContaining({
      value: roomId,
    }),
  );
}

export function expectDeleteByIdNotCalled(mockRoomRepository: RoomRepository) {
  expect(mockRoomRepository.deleteById).not.toHaveBeenCalled();
}

export function expectBookingRepositoryFindAllCalled(mockBookingRepository: BookingRepository) {
  expect(mockBookingRepository.findAll).toHaveBeenCalled();
}
