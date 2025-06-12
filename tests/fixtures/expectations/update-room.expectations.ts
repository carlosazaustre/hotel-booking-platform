import type { RoomRepository } from "@/rooms/domain/repositories/room-repository";

// Test expectation helpers for UpdateRoomUseCase
export function expectUpdateRoomRepositoryNotCalled(mockRepository: RoomRepository) {
  expect(mockRepository.findById).not.toHaveBeenCalled();
  expect(mockRepository.save).not.toHaveBeenCalled();
}

export function expectFindByIdCalledWith(mockRepository: RoomRepository, roomId: string) {
  expect(mockRepository.findById).toHaveBeenCalledWith(expect.objectContaining({ value: roomId }));
}

export function expectSaveNotCalled(mockRepository: RoomRepository) {
  expect(mockRepository.save).not.toHaveBeenCalled();
}

export function expectSaveCalledWithUpdatedRoom(
  mockRepository: RoomRepository,
  expectedRoom: Partial<{ type: string; capacity: number; priceAmount: number }>,
) {
  expect(mockRepository.save).toHaveBeenCalledWith(
    expect.objectContaining({
      type: expectedRoom.type ? expect.objectContaining({ value: expectedRoom.type }) : expect.anything(),
      capacity: expectedRoom.capacity ? expect.objectContaining({ value: expectedRoom.capacity }) : expect.anything(),
      price: expectedRoom.priceAmount ? expect.objectContaining({ amount: expectedRoom.priceAmount }) : expect.anything(),
    }),
  );
}

export function expectUpdateRoomErrorResult(
  result: unknown,
  expectedError: { name?: string; field: string; message?: string; code: string },
) {
  expect(result).toMatchObject(expectedError);
}