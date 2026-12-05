/** Body of `PUT /api/auth/me`. Roles can't be changed here. */
export interface IUpdateProfileRequest {
  name: string;
  email: string;
  /** New password, between 8 and 72 characters. Leave it out to keep the current one. */
  password?: string | null;
  /** Required when `password` is sent. */
  currentPassword?: string | null;
}
