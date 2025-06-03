import type { ProviderId } from "../../domain/value-objects/provider-id";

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
  providerId: ProviderId;
  valid: boolean;
}
