/**
 * Data Transfer Object for user registration.
 * 
 * Contains all the required information to register a new user in the system.
 * Used by the RegisterUserUseCase to validate and process user registration requests.
 * 
 * @example
 * ```typescript
 * const registerDTO: RegisterUserDTO = {
 *   name: "John Doe",
 *   email: "john.doe@example.com",
 *   password: "SecurePass123",
 *   role: "guest"
 * };
 * 
 * const result = await registerUserUseCase.execute(registerDTO);
 * ```
 */
export type RegisterUserDTO = {
  /** The full name of the user */
  name: string;
  /** The email address of the user (must be unique) */
  email: string;
  /** The password for the user account (will be hashed) */
  password: string;
  /** The role to assign to the user */
  role: "admin" | "guest";
};
