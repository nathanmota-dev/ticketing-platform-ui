import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CDatePicker } from '../../../../core/components/date-picker/date-picker';
import { CSearchBar, ISearchBarValue } from './search-bar';

describe('CSearchBar', () => {
  it('emits trimmed values including the chosen date on submit', async () => {
    const VFixture = TestBed.createComponent(CSearchBar);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VValues: ISearchBarValue[] = [];
    VFixture.componentInstance.VSearchSubmit.subscribe((VValue) => VValues.push(VValue));

    const [VSearch, VCity] = Array.from(VElement.querySelectorAll('input'));
    const VDatePicker = VFixture.debugElement.query(By.directive(CDatePicker))
      .componentInstance as CDatePicker;

    VSearch.value = ' Coldplay ';
    VSearch.dispatchEvent(new Event('input'));
    VCity.value = ' London ';
    VCity.dispatchEvent(new Event('input'));
    VDatePicker.VValue.set('2027-03-16');
    await VFixture.whenStable();

    (VElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );

    expect(VValues).toEqual([{ search: 'Coldplay', city: 'London', date: '2027-03-16' }]);
  });

  it('syncs inputs when initial values change', async () => {
    const VFixture = TestBed.createComponent(CSearchBar);
    VFixture.componentRef.setInput('search', 'Hamlet');
    VFixture.componentRef.setInput('city', 'Manchester');
    VFixture.componentRef.setInput('date', '2027-04-10');
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    const [VSearch, VCity] = Array.from(VElement.querySelectorAll('input'));
    expect(VSearch.value).toBe('Hamlet');
    expect(VCity.value).toBe('Manchester');
    expect(VElement.querySelector('app-date-picker')?.textContent).toContain('Apr 10, 2027');
  });
});
