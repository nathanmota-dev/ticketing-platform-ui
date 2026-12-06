import { TRole } from './role';

/** Body of `POST /api/users` (admin only). */
export interface ICreateUserRequest {
  /** Up to 100 characters. */
  name: string;
  /** Up to 254 characters. */
  email: string;
  /** Between 8 and 72 characters. */
  password: string;
  /** At least one. */
  roles: TRole[];
}
