export type ValidationErrorParams = {
  field?: string;
  message: string;
  code?: string;
};

export class ValidationError extends Error {
  readonly field?: string;
  readonly code?: string;

  constructor(params: ValidationErrorParams) {
    super(params.message);
    this.name = "ValidationError";
    this.field = params.field;
    this.code = params.code;

    // Keep the stack trace for debugging
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ValidationError);
    }

    // Set the prototype explicitly to ensure instanceof works correctly
    Object.setPrototypeOf(this, ValidationError.prototype);
  }

  toString(): string {
    return this.field ? `[${this.field}]: ${this.message}` : this.message;
  }
}

/**
 * Helper function that checks if the provided errors parameter contains validation errors.
 */
export function hasValidationErrors(
  errors: ValidationError[] | ValidationError | undefined | null,
): errors is ValidationError[] {
  return Array.isArray(errors) && errors.length > 0;
}
