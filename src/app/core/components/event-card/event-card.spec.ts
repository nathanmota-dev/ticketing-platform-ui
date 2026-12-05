import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CEventCard } from './event-card';

@Component({
  imports: [CEventCard],
  templateUrl: './event-card.spec.html',
})
class CEventCardHost {
  readonly VPrice = signal<number | null>(180);
  readonly VImageUrl = signal<string | null>('https://example.com/flyer.jpg');
  VOpenCount = 0;

  MOnOpen(): void {
    this.VOpenCount++;
  }
}

describe('CEventCard', () => {
  async function FSetup() {
    const VFixture = TestBed.createComponent(CEventCardHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement };
  }

  it('renders the event data, the formatted date and the price', async () => {
    const { VElement } = await FSetup();
    expect(VElement.textContent).toContain('Taylor Swift: The Eras Tour');
    expect(VElement.textContent).toContain('Concert');
    expect(VElement.textContent).toContain('Sun, Mar 22 · 08:00 PM');
    expect(VElement.textContent).toContain('Royal Albert Hall · London');
    expect(VElement.textContent).toContain('R$ 180');
    expect(VElement.querySelector('img')?.getAttribute('src')).toBe(
      'https://example.com/flyer.jpg',
    );
  });

  it('shows a placeholder without a flyer and hides the price without one', async () => {
    const { VFixture, VElement } = await FSetup();
    VFixture.componentInstance.VImageUrl.set(null);
    VFixture.componentInstance.VPrice.set(null);
    await VFixture.whenStable();
    expect(VElement.querySelector('img')).toBeNull();
    expect(VElement.querySelector('[data-testid="event-card-placeholder"]')).not.toBeNull();
    expect(VElement.textContent).not.toContain('From');
  });

  it('emits open once from the card and once from Book Now', async () => {
    const { VFixture, VElement } = await FSetup();
    (VElement.querySelector('article') as HTMLElement).click();
    (VElement.querySelector('button') as HTMLButtonElement).click();
    expect(VFixture.componentInstance.VOpenCount).toBe(2);
  });
});
