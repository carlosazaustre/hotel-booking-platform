export type RegisterUserDTO = {
  name: string;
  email: string;
  password: string;
  role: "admin" | "guest";
};
