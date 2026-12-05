import { TRole } from './role';

/** A user as returned by the API (`UserResponse`). Dates are ISO 8601 strings. */
export interface IUser {
  id: string;
  name: string;
  email: string;
  roles: TRole[];
  createdAt: string;
  updatedAt: string;
}
