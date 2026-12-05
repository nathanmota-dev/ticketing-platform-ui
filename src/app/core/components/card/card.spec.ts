import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CCard } from './card';

@Component({
  imports: [CCard],
  templateUrl: './card.spec.html',
})
class CCardHost {}

describe('CCard', () => {
  it('renders the title, the header action and the content', async () => {
    const VFixture = TestBed.createComponent(CCardHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('h2#sections-title')?.textContent?.trim()).toBe('Sections');
    expect(VElement.querySelector('section')?.getAttribute('aria-labelledby')).toBe(
      'sections-title',
    );
    expect(VElement.querySelector('header button')?.textContent).toBe('Add Section');
    expect(VElement.querySelector('section > p')?.textContent).toBe('Content');
  });
});
