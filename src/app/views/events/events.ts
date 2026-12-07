import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CButton } from '../../core/components/button/button';
import { CEventCard } from '../../core/components/event-card/event-card';
import { CPagination } from '../../core/components/pagination/pagination';
import { FResourceError } from '../../core/erros/error-message-resolver';
import { CEventFacade } from '../../core/services/event-facade';
import { CEventsGridSkeleton } from '../../features/events/components/events-grid-skeleton/events-grid-skeleton';
import { CFeaturedBanner } from '../../features/events/components/featured-banner/featured-banner';
import {
  CSearchBar,
  ISearchBarValue,
} from '../../features/events/components/search-bar/search-bar';
import {
  FHasActiveFilters,
  FParseEventFilters,
  FToEventQuery,
  FToQueryParams,
  IEventListFilters,
  VEventCategoryChips,
} from '../../features/events/models/event-filters';

const VPageSize = 12;
const VFeaturedPageSize = 3;

/** Public listing of upcoming published events (`/`), filtered and paginated by the API with state kept in the URL. */
@Component({
  selector: 'app-events',
  imports: [CButton, CEventCard, CEventsGridSkeleton, CFeaturedBanner, CPagination, CSearchBar],
  templateUrl: './events.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEvents {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VRouter = inject(Router);
  private readonly VRoute = inject(ActivatedRoute);
  private readonly VUpcomingRef = viewChild<ElementRef<HTMLElement>>('VUpcomingRef');

  protected readonly VPageSize = VPageSize;
  protected readonly VCategoryChips = VEventCategoryChips;

  private readonly VQueryParams = toSignal(this.VRoute.queryParamMap, {
    initialValue: this.VRoute.snapshot.queryParamMap,
  });

  protected readonly VFilters = computed(() => FParseEventFilters(this.VQueryParams()));
  protected readonly VHasFilters = computed(() => FHasActiveFilters(this.VFilters()));

  protected readonly VFeatured = rxResource({
    stream: () => this.VEventFacade.MList({ page: 1, pageSize: VFeaturedPageSize }),
  });
  protected readonly VEvents = rxResource({
    params: () => this.VFilters(),
    stream: ({ params }) => this.VEventFacade.MList(FToEventQuery(params, VPageSize)),
  });

  protected readonly VFeaturedEvents = computed(() =>
    this.VFeatured.hasValue() ? this.VFeatured.value().items : [],
  );
  protected readonly VEventsData = computed(() =>
    this.VEvents.hasValue() ? this.VEvents.value() : undefined,
  );
  protected readonly VError = computed(() =>
    this.VEvents.error() ? FResourceError(this.VEvents.error()).message : '',
  );
  protected readonly VTotalLabel = computed(() => {
    const VData = this.VEventsData();
    if (!VData) {
      return '';
    }
    return VData.total === 1 ? '1 event found' : `${VData.total} events found`;
  });

  constructor() {
    effect(() => {
      const VData = this.VEventsData();
      const VFilters = this.VFilters();
      if (!VData || VData.total === 0 || VData.items.length > 0) {
        return;
      }
      const VLastPage = Math.max(1, Math.ceil(VData.total / VPageSize));
      if (VFilters.page > VLastPage) {
        this.MNavigateFilters({ ...VFilters, page: VLastPage }, true);
      }
    });
  }

  MApplySearch(VValue: ISearchBarValue): void {
    this.MNavigateFilters({
      ...this.VFilters(),
      search: VValue.search,
      city: VValue.city,
      date: VValue.date,
      page: 1,
    });
  }

  MSelectCategory(VCategory: string | null): void {
    if (VCategory === this.VFilters().category && this.VFilters().page === 1) {
      return;
    }
    this.MNavigateFilters({
      ...this.VFilters(),
      category: VCategory,
      page: 1,
    });
  }

  MGoToPage(VPage: number): void {
    if (VPage === this.VFilters().page) {
      return;
    }
    this.MNavigateFilters({
      ...this.VFilters(),
      page: VPage,
    });
    this.VUpcomingRef()?.nativeElement.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }

  MClearFilters(): void {
    this.MNavigateFilters({ search: '', city: '', category: null, date: '', page: 1 });
  }

  MOpenEvent(VId: string): void {
    void this.VRouter.navigate(['/events', VId]);
  }

  MReload(): void {
    this.VEvents.reload();
    if (this.VFeatured.error()) {
      this.VFeatured.reload();
    }
  }

  private MNavigateFilters(VFilters: IEventListFilters, VReplaceUrl = false): void {
    void this.VRouter.navigate([], {
      relativeTo: this.VRoute,
      queryParams: FToQueryParams(VFilters),
      replaceUrl: VReplaceUrl,
    });
  }
}
