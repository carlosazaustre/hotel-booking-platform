/**
 * DTO for token verification request
 */
export interface VerifyTokenDTO {
  token: string;
}

/**
 * DTO for token verification response
 */
export interface TokenVerificationResultDTO {
  userId: string;
  valid: boolean;
}
