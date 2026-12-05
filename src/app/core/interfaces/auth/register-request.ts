/** Body of `POST /api/auth/register`. The account is always created with the `customer` role. */
export interface IRegisterRequest {
  name: string;
  email: string;
  /** Between 8 and 72 characters. */
  password: string;
}
