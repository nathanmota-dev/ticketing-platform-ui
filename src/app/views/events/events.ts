import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CButton } from '../../core/components/button/button';
import { CEventCard } from '../../core/components/event-card/event-card';
import { CPagination } from '../../core/components/pagination/pagination';
import { CSelect, ISelectOption } from '../../core/components/select/select';
import { CFeaturedBanner } from '../../features/events/components/featured-banner/featured-banner';
import { CSearchBar } from '../../features/events/components/search-bar/search-bar';
import { VEventsMock, VEventsTotalMock } from '../../features/events/mocks/events';
import { IEventSummary } from '../../features/events/models/event-summary';

interface ICategoryChip {
  label: string;
  category: string | null;
}

@Component({
  selector: 'app-events',
  imports: [CButton, CEventCard, CFeaturedBanner, CPagination, CSearchBar, CSelect],
  templateUrl: './events.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEvents {
  protected readonly VPageSize = 12;
  protected readonly VCategoryChips: ICategoryChip[] = [
    { label: 'All', category: null },
    { label: 'Concerts', category: 'Concert' },
    { label: 'Theater', category: 'Theater' },
    { label: 'Festivals', category: 'Festival' },
    { label: 'Stand-up', category: 'Stand-up' },
    { label: 'Sports', category: 'Sports' },
  ];
  protected readonly VSortOptions: ISelectOption[] = [
    { value: 'date', label: 'Date' },
    { value: 'name', label: 'Name' },
  ];
  protected readonly VFeaturedEvents = VEventsMock.slice(0, 3);

  protected readonly VSelectedCategory = signal<string | null>(null);
  protected readonly VSort = signal('date');
  protected readonly VPage = signal(1);

  protected readonly VEvents = computed(() =>
    FSortEvents(
      VEventsMock.filter(
        (VEvent) => !this.VSelectedCategory() || VEvent.category === this.VSelectedCategory(),
      ),
      this.VSort(),
    ),
  );
  protected readonly VTotal = computed(() =>
    this.VSelectedCategory() ? this.VEvents().length : VEventsTotalMock,
  );

  MSelectCategory(VCategory: string | null): void {
    this.VSelectedCategory.set(VCategory);
    this.VPage.set(1);
  }
}

function FSortEvents(VEvents: IEventSummary[], VSort: string): IEventSummary[] {
  return [...VEvents].sort((VFirst, VSecond) =>
    VSort === 'name'
      ? VFirst.name.localeCompare(VSecond.name)
      : VFirst.startsAt.localeCompare(VSecond.startsAt),
  );
}
