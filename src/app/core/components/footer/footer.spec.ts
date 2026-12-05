import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CFooter } from './footer';

describe('CFooter', () => {
  async function FSetup() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VFixture = TestBed.createComponent(CFooter);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VInput = VElement.querySelector('input[type="email"]') as HTMLInputElement;
    const VForm = VElement.querySelector('form') as HTMLFormElement;
    return { VFixture, VElement, VInput, VForm };
  }

  it('renders the link columns and the newsletter field', async () => {
    const { VElement, VInput } = await FSetup();
    expect(VElement.textContent).toContain('Who we are?');
    expect(VElement.textContent).toContain('Privacy Policy');
    expect(VInput.placeholder).toBe('Enter your email');
  });

  it('emits the typed email on submit and clears the field', async () => {
    const { VFixture, VInput, VForm } = await FSetup();
    const VEmails: string[] = [];
    VFixture.componentInstance.VSubscribe.subscribe((VEmail) => VEmails.push(VEmail));
    VInput.value = 'fan@example.com';
    VInput.dispatchEvent(new Event('input'));
    await VFixture.whenStable();
    VForm.dispatchEvent(new Event('submit', { cancelable: true }));
    await VFixture.whenStable();
    expect(VEmails).toEqual(['fan@example.com']);
    expect(VInput.value).toBe('');
  });

  it('does not emit when the email is empty', async () => {
    const { VFixture, VForm } = await FSetup();
    const VEmails: string[] = [];
    VFixture.componentInstance.VSubscribe.subscribe((VEmail) => VEmails.push(VEmail));
    VForm.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(VEmails).toEqual([]);
  });
});
