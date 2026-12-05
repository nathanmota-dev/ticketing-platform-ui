import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { VEventsMock } from '../../features/events/mocks/events';
import { CEvents } from './events';

describe('CEvents', () => {
  async function FSetup() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VFixture = TestBed.createComponent(CEvents);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FChip = (VLabel: string) =>
      Array.from(VElement.querySelectorAll('[aria-label="Filter by category"] button')).find(
        (VButton) => VButton.textContent?.trim() === VLabel,
      ) as HTMLButtonElement;
    return { VFixture, VElement, FChip };
  }

  it('renders the banner, the search bar, the event grid and the pagination', async () => {
    const { VElement } = await FSetup();
    expect(VElement.querySelectorAll('app-featured-banner swiper-slide').length).toBe(3);
    expect(VElement.querySelector('app-featured-banner h2')?.textContent).toContain(
      VEventsMock[0].name,
    );
    expect(VElement.querySelector('app-search-bar form[role="search"]')).not.toBeNull();
    expect(VElement.querySelectorAll('app-event-card').length).toBe(VEventsMock.length);
    expect(VElement.textContent).toContain('48 events found');
    expect(VElement.querySelector('app-pagination')).not.toBeNull();
  });

  it('filters the grid by the chosen category', async () => {
    const { VFixture, VElement, FChip } = await FSetup();
    FChip('Theater').click();
    await VFixture.whenStable();
    const VTheater = VEventsMock.filter((VEvent) => VEvent.category === 'Theater');
    expect(VElement.querySelectorAll('app-event-card').length).toBe(VTheater.length);
    expect(FChip('Theater').getAttribute('aria-pressed')).toBe('true');
    expect(VElement.textContent).toContain(`${VTheater.length} events found`);
  });

  it('marks the clicked dot as the current featured event', async () => {
    const { VFixture, VElement } = await FSetup();
    const VDot = VElement.querySelector(
      '[aria-label="Show featured event 2"]',
    ) as HTMLButtonElement;
    VDot.click();
    await VFixture.whenStable();
    expect(VDot.getAttribute('aria-current')).toBe('true');
    expect(
      VElement.querySelector('[aria-label="Show featured event 1"]')?.getAttribute('aria-current'),
    ).toBeNull();
  });
});
