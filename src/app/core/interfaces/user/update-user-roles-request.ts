import { TRole } from './role';

/** Body of `PUT /api/users/{id}/roles` (admin only). Replaces every role of the user. */
export interface IUpdateUserRolesRequest {
  /** At least one. The platform keeps at least one admin. */
  roles: TRole[];
}
