import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IEventTickets } from '../interfaces/ticket/event-tickets';
import { IGenerateTicketsRequest } from '../interfaces/ticket/generate-tickets-request';
import { ISeatTicket } from '../interfaces/ticket/seat-ticket';
import { ITicketBatch } from '../interfaces/ticket/ticket-batch';
import { CTicketFacade } from './ticket-facade';
import { CToastService } from './toast-service';

const VEventId = '6f1c2a40-0000-4000-8000-000000000020';
const VSectionId = '6f1c2a40-0000-4000-8000-000000000011';

describe('CTicketFacade', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const VToast = TestBed.inject(CToastService);
    return {
      VTickets: TestBed.inject(CTicketFacade),
      VHttp: TestBed.inject(HttpTestingController),
      VSuccessToast: vi.spyOn(VToast, 'MSuccess').mockReturnValue('ok'),
    };
  }

  it("generates batches on the event's tickets", async () => {
    const { VTickets, VHttp } = FSetup();

    const VBody: IGenerateTicketsRequest = {
      sections: [{ sectionId: VSectionId, price: 120.5, rows: ['A', 'B'] }],
    };
    const VBatches: ITicketBatch[] = [
      {
        id: '6f1c2a40-0000-4000-8000-000000000030',
        sectionId: VSectionId,
        sectionName: 'Plateia',
        number: 1,
        price: 120.5,
        quantity: 40,
      },
    ];
    const VGenerate = firstValueFrom(VTickets.MGenerate(VEventId, VBody));

    const VRequest = VHttp.expectOne({
      method: 'POST',
      url: `${VEnvironment.UrlBack}/events/${VEventId}/tickets`,
    });
    expect(VRequest.request.body).toEqual(VBody);
    VRequest.flush(VBatches, { status: 201, statusText: 'Created' });

    expect(await VGenerate).toEqual(VBatches);
    VHttp.verify();
  });

  it('reads the availability of the event', async () => {
    const { VTickets, VHttp } = FSetup();
    const VAvailability: IEventTickets = { eventId: VEventId, sections: [] };
    const VGet = firstValueFrom(VTickets.MGetAvailability(VEventId));

    VHttp.expectOne({
      method: 'GET',
      url: `${VEnvironment.UrlBack}/events/${VEventId}/tickets`,
    }).flush(VAvailability);

    expect(await VGet).toEqual(VAvailability);
    VHttp.verify();
  });

  it('lists the rows that still have a seat without a ticket, once each, in order', async () => {
    const { VTickets, VHttp } = FSetup();
    const FSeat = (VRow: string, VNumber: number, VTicketId: string | null): ISeatTicket => ({
      seatId: `${VRow}${VNumber}`,
      row: VRow,
      number: VNumber,
      ticketId: VTicketId,
      batchNumber: VTicketId ? 1 : null,
      price: VTicketId ? 100 : null,
      status: VTicketId ? 'available' : 'not_on_sale',
    });
    const VRows = firstValueFrom(VTickets.MGetFreeRows(VEventId, VSectionId));

    VHttp.expectOne({
      method: 'GET',
      url: `${VEnvironment.UrlBack}/events/${VEventId}/tickets/sections/${VSectionId}`,
    }).flush({
      eventId: VEventId,
      section: {},
      seats: [
        FSeat('A', 1, 't1'),
        FSeat('A', 2, 't2'),
        FSeat('B', 1, null),
        FSeat('B', 2, null),
        FSeat('C', 1, 't3'),
        FSeat('C', 2, null),
      ],
    });

    expect(await VRows).toEqual(['B', 'C']);
    VHttp.verify();
  });

  it('adds one batch to one section, returns it, and shows a single toast', async () => {
    const { VTickets, VHttp, VSuccessToast } = FSetup();
    const VBatch: ITicketBatch = {
      id: 'b2',
      sectionId: VSectionId,
      sectionName: 'Pista',
      number: 2,
      price: 150,
      quantity: 400,
    };
    const VAdd = firstValueFrom(
      VTickets.MAddBatch(VEventId, { sectionId: VSectionId, price: 150, quantity: 400 }),
    );

    const VRequest = VHttp.expectOne({
      method: 'POST',
      url: `${VEnvironment.UrlBack}/events/${VEventId}/tickets`,
    });
    expect(VRequest.request.body).toEqual({
      sections: [{ sectionId: VSectionId, price: 150, quantity: 400 }],
    });
    VRequest.flush([VBatch], { status: 201, statusText: 'Created' });

    expect(await VAdd).toEqual(VBatch);
    expect(VSuccessToast).toHaveBeenCalledExactlyOnceWith('Ticket batch created.');
    VHttp.verify();
  });

  it('reads one section with its seat map', async () => {
    const { VTickets, VHttp } = FSetup();
    const VResponse = {
      eventId: VEventId,
      section: {
        sectionId: VSectionId,
        name: 'Lower Seats',
        type: 'seated' as const,
        capacity: 10,
        ticketCount: 10,
        currentBatch: { number: 1, price: 280, quantity: 10, available: 8 },
        batches: [{ number: 1, price: 280, quantity: 10, available: 8 }],
      },
      seats: [],
    };
    const VSeats = firstValueFrom(VTickets.MGetSectionSeats(VEventId, VSectionId));

    VHttp.expectOne({
      method: 'GET',
      url: `${VEnvironment.UrlBack}/events/${VEventId}/tickets/sections/${VSectionId}`,
    }).flush(VResponse);

    expect(await VSeats).toEqual(VResponse);
    VHttp.verify();
  });

  it('streams SSE seat changes and closes EventSource on unsubscribe', () => {
    const { VTickets } = FSetup();
    const VListeners = new Map<string, EventListener>();
    const VClose = vi.fn();
    const VOriginalEventSource = globalThis.EventSource;

    class CFakeEventSource {
      readonly url: string;
      readonly withCredentials: boolean;
      constructor(VUrl: string, VInit?: EventSourceInit) {
        this.url = VUrl;
        this.withCredentials = Boolean(VInit?.withCredentials);
      }
      addEventListener(VType: string, VListener: EventListener): void {
        VListeners.set(VType, VListener);
      }
      removeEventListener(VType: string): void {
        VListeners.delete(VType);
      }
      close = VClose;
    }

    vi.stubGlobal('EventSource', CFakeEventSource);
    try {
      const VReceived: unknown[] = [];
      const VSub = VTickets.MStreamSeatChanges(VEventId).subscribe((VEvent) =>
        VReceived.push(VEvent),
      );

      VListeners.get('ready')?.({
        data: JSON.stringify({ eventId: VEventId }),
      } as MessageEvent<string>);
      VListeners.get('seats')?.({
        data: JSON.stringify({
          eventId: VEventId,
          occurredAt: '2026-12-07T10:00:00Z',
          seats: [{ sectionId: VSectionId, seatId: 's1', ticketId: 't1', status: 'taken' }],
        }),
      } as MessageEvent<string>);
      VListeners.get('resync')?.({
        data: JSON.stringify({ reason: 'slow_client' }),
      } as MessageEvent<string>);
      VListeners.get('heartbeat')?.({ data: '{}' } as MessageEvent<string>);
      VListeners.get('error')?.(new Event('error'));

      expect(VReceived).toEqual([
        { type: 'ready', eventId: VEventId },
        {
          type: 'seats',
          change: {
            eventId: VEventId,
            occurredAt: '2026-12-07T10:00:00Z',
            seats: [{ sectionId: VSectionId, seatId: 's1', ticketId: 't1', status: 'taken' }],
          },
        },
        { type: 'resync', reason: 'slow_client' },
        { type: 'heartbeat' },
        { type: 'reconnecting' },
      ]);

      VSub.unsubscribe();
      expect(VClose).toHaveBeenCalledOnce();
    } finally {
      vi.stubGlobal('EventSource', VOriginalEventSource);
    }
  });
});
