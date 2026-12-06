/** Files the API accepts, mirroring `Services/Storage/UploadPolicy.cs`. */
export const VUploadPolicy = {
  AcceptedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  MaxBytes: 10 * 1024 * 1024,
} as const;

export type TUploadContentType = (typeof VUploadPolicy.AcceptedTypes)[number];
