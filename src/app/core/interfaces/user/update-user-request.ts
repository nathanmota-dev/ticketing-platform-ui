/** Body of `PUT /api/users/{id}` (admin only). Roles change through `PUT /api/users/{id}/roles`. */
export interface IUpdateUserRequest {
  /** Up to 100 characters. */
  name: string;
  /** Up to 254 characters. */
  email: string;
  /** New password, between 8 and 72 characters. Leave it out to keep the current one. */
  password?: string | null;
}
