import type { ProviderId } from "../../domain/value-objects/provider-id";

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
  providerId: ProviderId;
  success: boolean;
}
