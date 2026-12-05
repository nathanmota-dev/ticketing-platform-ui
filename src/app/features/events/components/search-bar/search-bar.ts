import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';
import { CButton } from '../../../../core/components/button/button';
import { CInput } from '../../../../core/components/input/input';

export interface ISearchBarValue {
  search: string;
  city: string;
  date: string;
}

@Component({
  selector: 'app-search-bar',
  imports: [CButton, CInput],
  templateUrl: './search-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSearchBar {
  readonly VSearchSubmit = output<ISearchBarValue>({ alias: 'search' });

  protected readonly VSearch = signal('');
  protected readonly VCity = signal('');
  protected readonly VDate = signal('');

  MOnSubmit(VEvent: SubmitEvent): void {
    VEvent.preventDefault();
    this.VSearchSubmit.emit({ search: this.VSearch(), city: this.VCity(), date: this.VDate() });
  }
}
