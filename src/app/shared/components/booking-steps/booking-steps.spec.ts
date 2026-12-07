import { TestBed } from '@angular/core/testing';
import { CBookingSteps } from './booking-steps';

describe('CBookingSteps', () => {
  it('marks the current booking step with aria-current="step"', async () => {
    const VFixture = TestBed.createComponent(CBookingSteps);
    VFixture.componentRef.setInput('current', 'section');
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const VItems = Array.from(VElement.querySelectorAll('li'));
    expect(VItems.length).toBe(4);
    expect(VItems[0].getAttribute('aria-current')).toBe('step');
    expect(VItems[0].textContent).toContain('Choose Section');
    expect(VItems[1].getAttribute('aria-current')).toBeNull();
  });

  it('shows a check icon for completed steps before current', async () => {
    const VFixture = TestBed.createComponent(CBookingSteps);
    VFixture.componentRef.setInput('current', 'checkout');
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const VItems = Array.from(VElement.querySelectorAll('li'));
    expect(VItems[0].querySelector('svg')).not.toBeNull();
    expect(VItems[1].querySelector('svg')).not.toBeNull();
    expect(VItems[2].getAttribute('aria-current')).toBe('step');
    expect(VItems[2].querySelector('svg')).toBeNull();
  });
});
