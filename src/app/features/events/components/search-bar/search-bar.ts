import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { CButton } from '../../../../core/components/button/button';
import { CDatePicker } from '../../../../core/components/date-picker/date-picker';
import { CInput } from '../../../../core/components/input/input';

export interface ISearchBarValue {
  search: string;
  city: string;
  date: string;
}

@Component({
  selector: 'app-search-bar',
  imports: [CButton, CDatePicker, CInput],
  templateUrl: './search-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSearchBar {
  readonly VInitialSearch = input('', { alias: 'search' });
  readonly VInitialCity = input('', { alias: 'city' });
  readonly VInitialDate = input('', { alias: 'date' });
  readonly VSearchSubmit = output<ISearchBarValue>({ alias: 'searchSubmit' });

  protected readonly VSearch = linkedSignal(() => this.VInitialSearch());
  protected readonly VCity = linkedSignal(() => this.VInitialCity());
  protected readonly VDate = linkedSignal(() => this.VInitialDate());

  MOnSubmit(VEvent: SubmitEvent): void {
    VEvent.preventDefault();
    this.VSearchSubmit.emit({
      search: this.VSearch().trim(),
      city: this.VCity().trim(),
      date: this.VDate(),
    });
  }
}
