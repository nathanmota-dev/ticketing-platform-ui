import { DatePipe, DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { Swiper } from 'swiper';
import { register, type SwiperContainer } from 'swiper/element';
import { Autoplay } from 'swiper/modules';
import { CBadge } from '../../../../core/components/badge/badge';
import { CButton } from '../../../../core/components/button/button';
import { IEventSummary } from '../../models/event-summary';

register();

@Component({
  selector: 'app-featured-banner',
  imports: [CBadge, CButton, DatePipe, DecimalPipe],
  templateUrl: './featured-banner.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CFeaturedBanner {
  readonly VEvents = input.required<IEventSummary[]>({ alias: 'events' });
  readonly VAutoplayDelay = input(5000, { alias: 'autoplayDelay' });
  readonly VGetTickets = output<IEventSummary>({ alias: 'getTickets' });

  protected readonly VActiveIndex = signal(0);

  private readonly VSwiperRef = viewChild.required<ElementRef<SwiperContainer>>('VSwiperRef');

  constructor() {
    afterNextRender(() => this.MInitSwiper());
  }

  MGoTo(VIndex: number): void {
    this.VActiveIndex.set(VIndex);
    this.VSwiperRef().nativeElement.swiper?.slideToLoop(VIndex);
  }

  MOnSlideChange(VEvent: Event): void {
    const [VSwiper] = (VEvent as CustomEvent<[Swiper]>).detail;
    this.VActiveIndex.set(VSwiper.realIndex);
  }

  private MInitSwiper(): void {
    const VElement = this.VSwiperRef().nativeElement;
    const VReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const VHasManySlides = this.VEvents().length > 1;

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
