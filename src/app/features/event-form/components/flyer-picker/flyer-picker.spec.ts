import { TestBed } from '@angular/core/testing';
import { CFlyerPicker } from './flyer-picker';

describe('CFlyerPicker', () => {
  async function FSetup(VImageUrl: string | null) {
    const VFixture = TestBed.createComponent(CFlyerPicker);
    VFixture.componentRef.setInput('imageUrl', VImageUrl);
    await VFixture.whenStable();
    return { VFixture, VElement: VFixture.nativeElement as HTMLElement };
  }

  it('asks for a flyer when there is none, accepting only the API image types', async () => {
    const { VElement } = await FSetup(null);
    expect(VElement.querySelector('img')).toBeNull();
    expect(VElement.textContent).toContain('Upload flyer');
    expect((VElement.querySelector('[data-testid="flyer-input"]') as HTMLInputElement).accept).toBe(
      'image/jpeg,image/png,image/webp',
    );
  });

  it('shows the current flyer, emits the chosen file and shows an error', async () => {
    const { VFixture, VElement } = await FSetup('https://cdn.example.com/f1.png');
    expect(VElement.querySelector('img')?.getAttribute('src')).toBe(
      'https://cdn.example.com/f1.png',
    );
    expect(VElement.textContent).toContain('Replace flyer');

    const VFiles: File[] = [];
    VFixture.componentInstance.VFileChange.subscribe((VFile) => VFiles.push(VFile));
    const VFile = new File(['x'], 'flyer.png', { type: 'image/png' });
    const VInput = VElement.querySelector('[data-testid="flyer-input"]') as HTMLInputElement;
    Object.defineProperty(VInput, 'files', { value: [VFile], configurable: true });
    VInput.dispatchEvent(new Event('change'));
    expect(VFiles).toEqual([VFile]);

    VFixture.componentRef.setInput('error', 'The file must be a JPEG, PNG or WebP image.');
    await VFixture.whenStable();
    expect(VElement.querySelector('#flyer-error')?.textContent?.trim()).toBe(
      'The file must be a JPEG, PNG or WebP image.',
    );
  });
});
