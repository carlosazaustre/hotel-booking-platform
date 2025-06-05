/**
 * DTO for deleting a room
 */
export interface DeleteRoomDTO {
  roomId: string; // Room ID to delete
  userRole: string; // Used for authorization
}

/**
 * DTO for the result of deleting a room
 */
export interface DeleteRoomResultDTO {
  success: boolean;
  roomId: string;
  roomNumber: string;
}
