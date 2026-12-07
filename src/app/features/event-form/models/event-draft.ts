import { ISelectOption } from '../../../core/components/select/select';
import { ICreateEventRequest } from '../../../core/interfaces/event/create-event-request';
import { IEvent } from '../../../core/interfaces/event/event';
import { FValidateSchema, TFieldErrors } from '../../../core/schemas/zod-validation';
import { FCreateEventSchema } from '../schemas/event-schema';

/** The event as typed in the form. Dates are `datetime-local` values, in the browser's time zone. */
export interface IEventDraft {
  name: string;
  category: string;
  venueId: string;
  startsAt: string;
  endsAt: string;
  description: string;
}

export type TEventDraftField = keyof IEventDraft;
export type TEventFormErrors = TFieldErrors<TEventDraftField>;

/** Same categories as the filter chips of the public event list. */
export const VEventCategories: ISelectOption[] = [
  { value: '', label: 'Choose a category' },
  { value: 'Concert', label: 'Concert' },
  { value: 'Theater', label: 'Theater' },
  { value: 'Festival', label: 'Festival' },
  { value: 'Stand-up', label: 'Stand-up' },
  { value: 'Sports', label: 'Sports' },
];

export const VEventDraftFields: TEventDraftField[] = [
  'name',
  'category',
  'venueId',
  'startsAt',
  'endsAt',
  'description',
];

export function FEmptyEventDraft(): IEventDraft {
  return { name: '', category: '', venueId: '', startsAt: '', endsAt: '', description: '' };
}

export function FEventDraftFrom(VEvent: IEvent): IEventDraft {
  return {
    name: VEvent.name,
    category: VEvent.category,
    venueId: VEvent.venue.id,
    startsAt: FToLocalInput(VEvent.startsAt),
    endsAt: VEvent.endsAt ? FToLocalInput(VEvent.endsAt) : '',
    description: VEvent.description ?? '',
  };
}

export function FToEventRequest(
  VDraft: IEventDraft,
  VFlyerKey: string | null,
): ICreateEventRequest {
  return {
    name: VDraft.name.trim(),
    category: VDraft.category,
    venueId: VDraft.venueId,
    startsAt: FFromLocalInput(VDraft.startsAt),
    endsAt: VDraft.endsAt ? FFromLocalInput(VDraft.endsAt) : null,
    description: VDraft.description.trim() || null,
    flyerKey: VFlyerKey,
  };
}

/** The same checks the API runs, so mistakes show next to their field before anything is sent. */
export function FValidateEventDraft(VDraft: IEventDraft, VNow = new Date()): TEventFormErrors {
  return FValidateSchema<TEventDraftField>(FCreateEventSchema(VNow), VDraft);
}

/** An ISO 8601 date as a `datetime-local` value (`2027-07-05T18:00`) in the browser's time zone. */
export function FToLocalInput(VIso: string): string {
  const VDate = new Date(VIso);
  const FPad = (VValue: number) => String(VValue).padStart(2, '0');
  return (
    `${VDate.getFullYear()}-${FPad(VDate.getMonth() + 1)}-${FPad(VDate.getDate())}` +
    `T${FPad(VDate.getHours())}:${FPad(VDate.getMinutes())}`
  );
}

/** A `datetime-local` value as ISO 8601 in UTC, for the API. */
export function FFromLocalInput(VLocal: string): string {
  return new Date(VLocal).toISOString();
}
