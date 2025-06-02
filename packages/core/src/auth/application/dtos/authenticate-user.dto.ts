/**
 * DTO for user authentication request
 */
export interface AuthenticateUserDTO {
  email: string;
  password: string;
}

/**
 * DTO for authentication response
 */
export interface AuthenticationResultDTO {
  userId: string;
  success: boolean;
}
