import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IGenerateTicketsRequest } from '../interfaces/ticket/generate-tickets-request';
import { ITicketBatch } from '../interfaces/ticket/ticket-batch';
import { CTicketFacade } from './ticket-facade';

const VEventId = '6f1c2a40-0000-4000-8000-000000000020';
const VSectionId = '6f1c2a40-0000-4000-8000-000000000011';

describe('CTicketFacade', () => {
  it("generates batches on the event's tickets", async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const VTickets = TestBed.inject(CTicketFacade);
    const VHttp = TestBed.inject(HttpTestingController);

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
});
