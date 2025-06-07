import type { RoomRepository } from "../../../rooms/domain/repositories/room-repository";

// Test expectation helpers for CreateRoomUseCase
export function expectCreateRoomRepositoryNotCalled(mockRepository: RoomRepository) {
  expect(mockRepository.findByNumber).not.toHaveBeenCalled();
  expect(mockRepository.save).not.toHaveBeenCalled();
}

export function expectFindByNumberCalledWith(mockRepository: RoomRepository, roomNumber: string) {
  expect(mockRepository.findByNumber).toHaveBeenCalledWith(expect.objectContaining({ value: roomNumber }));
}

export function expectSaveNotCalled(mockRepository: RoomRepository) {
  expect(mockRepository.save).not.toHaveBeenCalled();
}

export function expectSaveCalledWithRoom(
  mockRepository: RoomRepository,
  expectedRoom: Partial<{ number: string; type: string; capacity: number }>,
) {
  expect(mockRepository.save).toHaveBeenCalledWith(
    expect.objectContaining({
      number: expect.objectContaining({ value: expectedRoom.number }),
      type: expect.objectContaining({ value: expectedRoom.type }),
      capacity: expect.objectContaining({ value: expectedRoom.capacity }),
    }),
  );
}

export function expectCreateRoomErrorResult(
  result: unknown,
  expectedError: { name?: string; field: string; message?: string; code: string },
) {
  expect(result).toMatchObject(expectedError);
}
