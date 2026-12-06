/**
 * Answer of `POST /api/uploads` (`UploadUrlResponse`): send the file with `PUT uploadUrl` before `expiresAt`,
 * then pass `key` to the resource that uses it, such as `flyerKey` of an event.
 */
export interface IUploadUrl {
  uploadUrl: string;
  key: string;
  expiresAt: string;
}
