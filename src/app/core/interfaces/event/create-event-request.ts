/** Body of `POST /api/events`. The event starts as a draft. */
export interface ICreateEventRequest {
  /** Up to 200 characters. */
  name: string;
  /** Up to 5000 characters. */
  description?: string | null;
  /** Up to 50 characters. */
  category: string;
  venueId: string;
  /** ISO 8601, in the future. */
  startsAt: string;
  /** ISO 8601, after `startsAt`. */
  endsAt?: string | null;
  /** The `key` of an upload (`CUploadFacade.MUpload`). */
  flyerKey?: string | null;
}
