import { IEvent } from '../../../core/interfaces/event/event';
import {
  FEventDraftFrom,
  FFromLocalInput,
  FToEventRequest,
  FToLocalInput,
  FValidateEventDraft,
  IEventDraft,
} from './event-draft';

const VNow = new Date('2027-01-01T12:00:00');

const VDraft: IEventDraft = {
  name: ' Rock in Rio Warm-up ',
  category: 'Concert',
  venueId: 'v1',
  startsAt: '2027-07-05T18:00',
  endsAt: '',
  description: '  ',
};

describe('event draft', () => {
  it('keeps a local date and time through the round trip', () => {
    expect(FToLocalInput(FFromLocalInput('2027-07-05T18:00'))).toBe('2027-07-05T18:00');
  });

  it('builds the API body, trimming text and leaving empty fields out', () => {
    expect(FToEventRequest(VDraft, 'uploads/u1/f1.png')).toEqual({
      name: 'Rock in Rio Warm-up',
      category: 'Concert',
      venueId: 'v1',
      startsAt: FFromLocalInput('2027-07-05T18:00'),
      endsAt: null,
      description: null,
      flyerKey: 'uploads/u1/f1.png',
    });
  });

  it('fills the form from an event', () => {
    const VEvent = {
      name: 'Show',
      category: 'Concert',
      venue: { id: 'v1' },
      startsAt: FFromLocalInput('2027-07-05T18:00'),
      endsAt: null,
      description: null,
    } as unknown as IEvent;
    expect(FEventDraftFrom(VEvent)).toEqual({
      name: 'Show',
      category: 'Concert',
      venueId: 'v1',
      startsAt: '2027-07-05T18:00',
      endsAt: '',
      description: '',
    });
  });

  it('accepts a complete draft', () => {
    expect(FValidateEventDraft(VDraft, VNow)).toEqual({});
  });

  it('reports each problem next to its field', () => {
    expect(
      FValidateEventDraft(
        { ...VDraft, name: '', category: '', venueId: '', startsAt: '2026-12-01T10:00' },
        VNow,
      ),
    ).toEqual({
      name: 'Enter the event name.',
      category: 'Choose a category.',
      venueId: 'Choose a venue.',
      startsAt: 'The event must start in the future.',
    });
    expect(FValidateEventDraft({ ...VDraft, endsAt: '2027-07-05T17:00' }, VNow)).toEqual({
      endsAt: 'The event must end after it starts.',
    });
  });
});
