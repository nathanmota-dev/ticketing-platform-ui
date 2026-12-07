import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { COrganizerAuthCardPreview } from './organizer-auth-card-preview';

describe('COrganizerAuthCard', () => {
  it('shows the title, the subtitle, the photo and the projected form', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VFixture = TestBed.createComponent(COrganizerAuthCardPreview);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('h1')?.textContent).toBe('Organizer Log In');
    expect(VElement.textContent).toContain('Log in to create and manage your events.');
    expect(VElement.querySelector('img')?.getAttribute('src')).toBe('images/organizer-auth.jpg');
    expect(VElement.querySelector('form')).not.toBeNull();
  });
});
