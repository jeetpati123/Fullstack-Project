import type { UserRole } from "../models/User";

export type JwtUserPayload = {
  id: string;
  role: UserRole;
  name: string;
  email: string;
};

