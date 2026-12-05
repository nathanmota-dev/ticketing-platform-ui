import { TestBed } from '@angular/core/testing';
import { CSearchBar, ISearchBarValue } from './search-bar';

describe('CSearchBar', () => {
  it('emits the typed values on submit', async () => {
    const VFixture = TestBed.createComponent(CSearchBar);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VValues: ISearchBarValue[] = [];
    VFixture.componentInstance.VSearchSubmit.subscribe((VValue) => VValues.push(VValue));

    const [VSearch, VCity] = Array.from(VElement.querySelectorAll('input'));
    VSearch.value = 'Coldplay';
    VSearch.dispatchEvent(new Event('input'));
    VCity.value = 'London';
    VCity.dispatchEvent(new Event('input'));
    (VElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );

    expect(VValues).toEqual([{ search: 'Coldplay', city: 'London', date: '' }]);
  });
});
