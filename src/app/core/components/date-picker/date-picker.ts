import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendar, lucideClock, lucideX } from '@ng-icons/lucide';
import { BrnOverlayState } from '@spartan-ng/brain/overlay';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDatePicker, HlmDatePickerAnchor } from '@spartan-ng/helm/date-picker';
import { HlmInputGroupButton } from '@spartan-ng/helm/input-group';
import { HlmPopoverTrigger } from '@spartan-ng/helm/popover';
import { HlmSelectImports } from '@spartan-ng/helm/select';

/** `plain`: label inside the box (search bar). `field`: label above and `error` below (organizer forms). */
export type TDatePickerVariant = 'plain' | 'field';

interface IParsedDateValue {
  date: Date;
  hour: string;
  minute: string;
}

const VShortMonths = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const VHourOptions = Array.from({ length: 24 }, (VUnused, VIndex) => FPadTwo(VIndex));
const VBaseMinuteOptions = Array.from({ length: 12 }, (VUnused, VIndex) => FPadTwo(VIndex * 5));
const VDateOnlyPattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const VDateTimePattern = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;
const VDefaultHour = '19';
const VDefaultMinute = '00';

let VNextDatePickerId = 0;

@Component({
  selector: 'app-date-picker',
  imports: [
    HlmButton,
    HlmDatePicker,
    HlmDatePickerAnchor,
    HlmInputGroupButton,
    HlmPopoverTrigger,
    HlmSelectImports,
    NgIcon,
  ],
  viewProviders: [provideIcons({ lucideCalendar, lucideClock, lucideX })],
  templateUrl: './date-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CDatePicker {
  readonly VValue = model('', { alias: 'value' });
  readonly VVariant = input<TDatePickerVariant>('field', { alias: 'variant' });
  readonly VLabel = input('', { alias: 'label' });
  readonly VPlaceholder = input('', { alias: 'placeholder' });
  readonly VPickerId = input(`app-date-picker-${++VNextDatePickerId}`, { alias: 'pickerId' });
  readonly VWithTime = input(false, { alias: 'withTime', transform: booleanAttribute });
  readonly VRequired = input(false, { alias: 'required', transform: booleanAttribute });
  readonly VDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly VClearable = input(true, { alias: 'clearable', transform: booleanAttribute });
  readonly VMinDate = input<Date | undefined>(undefined, { alias: 'minDate' });
  readonly VMaxDate = input<Date | undefined>(undefined, { alias: 'maxDate' });
  /** Error shown below the `field` box. Empty means valid. */
  readonly VError = input('', { alias: 'error' });
  readonly VBlurred = output<void>({ alias: 'blurred' });

  private readonly VPicker = viewChild<HlmDatePicker<Date>>('VPickerRef');

  protected readonly VHours = VHourOptions;
  protected readonly VOpen = signal(false);
  protected readonly VErrorId = computed(() => `${this.VPickerId()}-error`);
  protected readonly VShowError = computed(
    () => this.VVariant() === 'field' && Boolean(this.VError()),
  );
  protected readonly VParsed = computed(() => FParseDateValue(this.VValue(), this.VWithTime()));
  protected readonly VSelectedDate = computed(() => this.VParsed()?.date);
  protected readonly VHour = linkedSignal(() => this.VParsed()?.hour ?? VDefaultHour);
  protected readonly VMinute = linkedSignal(() => this.VParsed()?.minute ?? VDefaultMinute);
  protected readonly VMinutes = computed(() => FBuildMinuteOptions(this.VMinute()));
  protected readonly VDisplayValue = computed(() => {
    const VParsed = this.VParsed();
    if (!VParsed) {
      return '';
    }
    const VDateText = FFormatDisplayDate(VParsed.date);
    return this.VWithTime() ? `${VDateText} · ${VParsed.hour}:${VParsed.minute}` : VDateText;
  });
  protected readonly VPlaceholderText = computed(
    () => this.VPlaceholder() || (this.VWithTime() ? 'Choose date and time' : 'Choose a date'),
  );
  protected readonly VShowClear = computed(
    () => this.VClearable() && !this.VDisabled() && Boolean(this.VValue()),
  );

  MOnDateChange(VDate: Date | null): void {
    if (!VDate) {
      this.VValue.set('');
      return;
    }
    const VDatePart = FFormatIsoDate(VDate);
    if (this.VWithTime()) {
      this.VValue.set(`${VDatePart}T${this.VHour()}:${this.VMinute()}`);
    } else {
      this.VValue.set(VDatePart);
    }
  }

  MOnHourChange(VHour: string | null | undefined): void {
    if (!VHour) {
      return;
    }
    this.VHour.set(VHour);
    const VDate = this.VSelectedDate();
    if (VDate) {
      this.VValue.set(`${FFormatIsoDate(VDate)}T${VHour}:${this.VMinute()}`);
    }
  }

  MOnMinuteChange(VMinute: string | null | undefined): void {
    if (!VMinute) {
      return;
    }
    this.VMinute.set(VMinute);
    const VDate = this.VSelectedDate();
    if (VDate) {
      this.VValue.set(`${FFormatIsoDate(VDate)}T${this.VHour()}:${VMinute}`);
    }
  }

  MSelectToday(): void {
    const VNow = new Date();
    const VToday = new Date(VNow.getFullYear(), VNow.getMonth(), VNow.getDate());
    this.MOnDateChange(VToday);
    if (!this.VWithTime()) {
      this.VPicker()?.close();
    }
  }

  MClear(VEvent?: MouseEvent): void {
    VEvent?.preventDefault();
    VEvent?.stopPropagation();
    this.VValue.set('');
    this.VPicker()?.close();
  }

  MClose(): void {
    this.VPicker()?.close();
  }

  MToggle(): void {
    if (this.VDisabled()) {
      return;
    }
    if (this.VOpen()) {
      this.VPicker()?.close();
    } else {
      this.VPicker()?.open();
    }
  }

  MOnStateChange(VState: BrnOverlayState): void {
    const VWasOpen = this.VOpen();
    this.VOpen.set(VState === 'open');
    if (VWasOpen && VState === 'closed') {
      this.VBlurred.emit();
    }
  }
}

function FPadTwo(VValue: number): string {
  return String(VValue).padStart(2, '0');
}

function FFormatIsoDate(VDate: Date): string {
  return `${VDate.getFullYear()}-${FPadTwo(VDate.getMonth() + 1)}-${FPadTwo(VDate.getDate())}`;
}

function FFormatDisplayDate(VDate: Date): string {
  return `${VShortMonths[VDate.getMonth()]} ${VDate.getDate()}, ${VDate.getFullYear()}`;
}

function FParseDateValue(VValue: string, VWithTime: boolean): IParsedDateValue | null {
  if (!VValue) {
    return null;
  }
  const VMatch = VWithTime ? VDateTimePattern.exec(VValue) : VDateOnlyPattern.exec(VValue);
  if (!VMatch) {
    return null;
  }
  const VYear = Number(VMatch[1]);
  const VMonth = Number(VMatch[2]);
  const VDay = Number(VMatch[3]);
  const VDate = new Date(VYear, VMonth - 1, VDay);
  if (
    VDate.getFullYear() !== VYear ||
    VDate.getMonth() !== VMonth - 1 ||
    VDate.getDate() !== VDay
  ) {
    return null;
  }
  if (!VWithTime) {
    return { date: VDate, hour: VDefaultHour, minute: VDefaultMinute };
  }
  const VHourNum = Number(VMatch[4]);
  const VMinuteNum = Number(VMatch[5]);
  if (VHourNum > 23 || VMinuteNum > 59) {
    return null;
  }
  return { date: VDate, hour: VMatch[4], minute: VMatch[5] };
}

function FBuildMinuteOptions(VCurrentMinute: string): string[] {
  if (VBaseMinuteOptions.includes(VCurrentMinute)) {
    return VBaseMinuteOptions;
  }
  return [...VBaseMinuteOptions, VCurrentMinute].sort();
}
