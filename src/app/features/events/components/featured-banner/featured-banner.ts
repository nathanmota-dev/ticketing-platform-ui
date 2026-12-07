import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { Swiper } from 'swiper';
import { register, type SwiperContainer } from 'swiper/element';
import { Autoplay } from 'swiper/modules';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { CBadge } from '../../../../core/components/badge/badge';
import { CButton } from '../../../../core/components/button/button';
import { IEventSummary } from '../../../../core/interfaces/event/event-summary';

register();

@Component({
  selector: 'app-featured-banner',
  imports: [CBadge, CButton, DatePipe, HlmSkeleton],
  templateUrl: './featured-banner.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CFeaturedBanner {
  readonly VEvents = input.required<IEventSummary[]>({ alias: 'events' });
  readonly VLoading = input(false, { alias: 'loading' });
  readonly VAutoplayDelay = input(5000, { alias: 'autoplayDelay' });
  readonly VGetTickets = output<IEventSummary>({ alias: 'getTickets' });

  private readonly VSwiperRef = viewChild<ElementRef<SwiperContainer>>('VSwiperRef');

  protected readonly VActiveIndex = signal(0);

  private VSwiperReady = false;

  constructor() {
    effect(() => {
      const VEvents = this.VEvents();
      const VRef = this.VSwiperRef();
      if (!VRef || VEvents.length === 0) {
        this.VActiveIndex.set(0);
        this.VSwiperReady = false;
        return;
      }

      if (this.VSwiperReady) {
        VRef.nativeElement.swiper?.update();
        return;
      }

      this.MInitSwiper(VRef.nativeElement, VEvents.length);
      this.VSwiperReady = true;
    });
  }

  MGoTo(VIndex: number): void {
    this.VActiveIndex.set(VIndex);
    this.VSwiperRef()?.nativeElement.swiper?.slideToLoop(VIndex);
  }

  MOnSlideChange(VEvent: Event): void {
    const [VSwiper] = (VEvent as CustomEvent<[Swiper]>).detail;
    this.VActiveIndex.set(VSwiper.realIndex);
  }

  private MInitSwiper(VElement: SwiperContainer, VCount: number): void {
    const VReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const VHasManySlides = VCount > 1;

    Object.assign(VElement, {
      modules: [Autoplay],
      loop: VHasManySlides,
      speed: 600,
      autoplay:
        VHasManySlides && !VReducedMotion
          ? { delay: this.VAutoplayDelay(), disableOnInteraction: false, pauseOnMouseEnter: true }
          : false,
    });
    VElement.initialize?.();
  }
}
