import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CEventSteps, TEventStep } from './event-steps';

describe('CEventSteps', () => {
  async function FSetup(
    VCurrent: TEventStep,
    VEventId: string | null = null,
    VPending: TEventStep[] = [],
  ) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VFixture = TestBed.createComponent(CEventSteps);
    VFixture.componentRef.setInput('current', VCurrent);
    VFixture.componentRef.setInput('eventId', VEventId);
    VFixture.componentRef.setInput('pending', VPending);
    await VFixture.whenStable();
    return VFixture.nativeElement as HTMLElement;
  }

  it('marks the current step and has no links before the event exists', async () => {
    const VElement = await FSetup('details');

    expect(VElement.querySelector('[aria-current="step"]')?.textContent).toContain('Details');
    expect(VElement.querySelectorAll('a')).toHaveLength(0);
    expect(VElement.querySelectorAll('[data-testid="event-step-done"]')).toHaveLength(0);
  });

  it('checks the steps done and links the other steps of the event', async () => {
    const VElement = await FSetup('tickets', 'e1');

    expect(VElement.querySelectorAll('[data-testid="event-step-done"]')).toHaveLength(1);
    const VLinks = [...VElement.querySelectorAll('a')].map((VLink) => [
      VLink.textContent?.replace(/Done:|\d/g, '').trim(),
      VLink.getAttribute('href'),
    ]);
    expect(VLinks).toEqual([
      ['Details', '/organizer/events/e1/edit'],
      ['Publish', '/organizer/events/e1/publish'],
    ]);
    expect(VElement.querySelector('[aria-current="step"] a')).toBeNull();
  });

  it("doesn't check a step that still misses something", async () => {
    const VElement = await FSetup('publish', 'e1', ['tickets']);
    const VDone = [...VElement.querySelectorAll('[data-testid="event-step-done"]')];
    expect(VDone.map((VMark) => VMark.closest('li')?.textContent)).toEqual([
      expect.stringContaining('Details'),
    ]);
  });
});
