import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidProviderIdError extends ValidationError {
  constructor(message = "Provider ID is invalid or has incorrect format") {
    super({ field: "providerId", message, code: "invalid_provider_id" });
    this.name = "InvalidProviderIdError";
  }
}
