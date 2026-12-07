import { TRole } from '../user/role';

/** The roles a person can sign up with. Only an admin gives the `admin` role. */
export type TSignUpRole = Exclude<TRole, 'admin'>;

/** Body of `POST /api/auth/register`. */
export interface IRegisterRequest {
  name: string;
  email: string;
  /** Between 8 and 72 characters. */
  password: string;
  /** Leave it out to sign up as a `customer`. */
  role?: TSignUpRole;
}
