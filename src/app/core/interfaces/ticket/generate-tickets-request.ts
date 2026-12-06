import { ITicketBatchRequest } from './ticket-batch-request';

/** Body of `POST /api/events/{eventId}/tickets`: a new batch for each section, at most 100, each section once. */
export interface IGenerateTicketsRequest {
  sections: ITicketBatchRequest[];
}
