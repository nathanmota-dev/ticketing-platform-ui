import { TUploadContentType } from './upload-policy';

/** Body of `POST /api/uploads`. */
export interface ICreateUploadRequest {
  contentType: TUploadContentType;
  /** In bytes, between 1 and 10 MB. */
  size: number;
}
