import type { RoomRepository } from "../../../rooms/domain/repositories/room-repository";
export declare function expectCreateRoomRepositoryNotCalled(mockRepository: RoomRepository): void;
export declare function expectFindByNumberCalledWith(mockRepository: RoomRepository, roomNumber: string): void;
export declare function expectSaveNotCalled(mockRepository: RoomRepository): void;
export declare function expectSaveCalledWithRoom(
  mockRepository: RoomRepository,
  expectedRoom: Partial<{
    number: string;
    type: string;
    capacity: number;
  }>,
): void;
export declare function expectCreateRoomErrorResult(
  result: unknown,
  expectedError: {
    name?: string;
    field: string;
    message?: string;
    code: string;
  },
): void;
//# sourceMappingURL=create-room.expectations.d.ts.map
