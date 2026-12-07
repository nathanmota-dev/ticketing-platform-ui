import { TestBed } from '@angular/core/testing';
import {
  CParticleCode,
  FStepParticles,
  IParticleField,
  IPointerState,
} from './particle-code';

function FCreateField(VPoints: ReadonlyArray<[number, number]>): IParticleField {
  const VCount = VPoints.length;
  const VX = new Float32Array(VCount);
  const VY = new Float32Array(VCount);
  const VOx = new Float32Array(VCount);
  const VOy = new Float32Array(VCount);

  VPoints.forEach(([VPx, VPy], VIndex) => {
    VX[VIndex] = VPx;
    VY[VIndex] = VPy;
    VOx[VIndex] = VPx;
    VOy[VIndex] = VPy;
  });

  return {
    count: VCount,
    width: 600,
    height: 300,
    dpr: 1,
    x: VX,
    y: VY,
    ox: VOx,
    oy: VOy,
    vx: new Float32Array(VCount),
    vy: new Float32Array(VCount),
    active: new Uint8Array(VCount),
  };
}

describe('CParticleCode', () => {
  it('renders a decorative canvas and exposes the code text for testing', async () => {
    const VFixture = TestBed.createComponent(CParticleCode);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const VCanvas = VElement.querySelector('canvas');
    expect(VCanvas).not.toBeNull();
    expect(VElement.querySelector('[data-testid="not-found-code"]')?.textContent?.trim()).toBe(
      '404',
    );
    expect(VElement.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it('removes window pointer listeners cleanly when destroyed', async () => {
    const VAddSpy = vi.spyOn(window, 'addEventListener');
    const VRemoveSpy = vi.spyOn(window, 'removeEventListener');

    const VFixture = TestBed.createComponent(CParticleCode);
    await VFixture.whenStable();
    VFixture.destroy();

    const VAddedPointerMove = VAddSpy.mock.calls.some(([VType]) => VType === 'pointermove');
    const VRemovedPointerMove = VRemoveSpy.mock.calls.some(([VType]) => VType === 'pointermove');
    expect(VAddedPointerMove).toBe(true);
    expect(VRemovedPointerMove).toBe(true);

    VAddSpy.mockRestore();
    VRemoveSpy.mockRestore();
  });

  it('does not schedule animation frames on pointermove when reduced motion is preferred', async () => {
    const VOriginalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
    } as MediaQueryList);
    const VRafSpy = vi.spyOn(window, 'requestAnimationFrame');

    const VFixture = TestBed.createComponent(CParticleCode);
    await VFixture.whenStable();

    VRafSpy.mockClear();
    window.dispatchEvent(new Event('pointermove'));
    expect(VRafSpy).not.toHaveBeenCalled();

    VFixture.destroy();
    VRafSpy.mockRestore();
    window.matchMedia = VOriginalMatchMedia;
  });

  describe('FStepParticles', () => {
    it('pushes nearby particles radially outward while leaving distant particles untouched', () => {
      const VField = FCreateField([
        [120, 100],
        [400, 100],
      ]);
      const VPointer: IPointerState = { x: 100, y: 100, isHovering: true };

      const VHasActive = FStepParticles(VField, VPointer, 60, 10, 0.08, 0.85);

      expect(VHasActive).toBe(true);
      expect(VField.x[0]).toBeGreaterThan(120);
      expect(VField.active[0]).toBe(1);
      expect(VField.x[1]).toBe(400);
      expect(VField.y[1]).toBe(100);
      expect(VField.active[1]).toBe(0);
    });

    it('returns displaced particles to their origin and settles once pointer leaves', () => {
      const VField = FCreateField([[120, 100]]);
      const VPointer: IPointerState = { x: 100, y: 100, isHovering: true };

      for (let VFrame = 0; VFrame < 10; VFrame++) {
        FStepParticles(VField, VPointer, 60, 10, 0.08, 0.85);
      }
      expect(VField.x[0]).toBeGreaterThan(135);

      VPointer.isHovering = false;
      let VStillActive = true;
      for (let VFrame = 0; VFrame < 250 && VStillActive; VFrame++) {
        VStillActive = FStepParticles(VField, VPointer, 60, 10, 0.08, 0.85);
      }

      expect(VStillActive).toBe(false);
      expect(VField.x[0]).toBe(120);
      expect(VField.y[0]).toBe(100);
      expect(VField.active[0]).toBe(0);
    });
  });
});
