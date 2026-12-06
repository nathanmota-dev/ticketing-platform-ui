import { TestBed } from '@angular/core/testing';
import { CPublishChecklist } from './publish-checklist';

describe('CPublishChecklist', () => {
  it('shows each check and whether it is done, missing or optional', async () => {
    const VFixture = TestBed.createComponent(CPublishChecklist);
    VFixture.componentRef.setInput('ready', false);
    VFixture.componentRef.setInput('checks', [
      { label: 'Venue chosen', detail: 'Jeunesse Arena', done: true, required: true },
      { label: 'Flyer uploaded', detail: 'Optional', done: false, required: false },
      { label: 'Tickets generated', detail: 'Add at least one batch', done: false, required: true },
    ]);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('h2')?.textContent?.trim()).toBe('Not ready yet');
    const VItems = [...VElement.querySelectorAll('li')].map((VItem) =>
      [VItem.querySelector('.sr-only'), ...VItem.querySelectorAll('div > span')].map((VSpan) =>
        VSpan?.textContent?.trim(),
      ),
    );
    expect(VItems).toEqual([
      ['Done:', 'Venue chosen', 'Jeunesse Arena'],
      ['Optional:', 'Flyer uploaded', 'Optional'],
      ['Missing:', 'Tickets generated', 'Add at least one batch'],
    ]);
  });
});
