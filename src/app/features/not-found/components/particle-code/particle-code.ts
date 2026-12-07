import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  NgZone,
  viewChild,
} from '@angular/core';

export interface IParticleField {
  count: number;
  width: number;
  height: number;
  dpr: number;
  x: Float32Array;
  y: Float32Array;
  ox: Float32Array;
  oy: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  active: Uint8Array;
}

export interface IPointerState {
  x: number;
  y: number;
  isHovering: boolean;
}

const VDefaultDotColor = '#9b9eb0';
const VDefaultDotRadius = 0.75;
const VDefaultRepelForce = 10;
const VDefaultReturnSpeed = 0.08;
const VDefaultFriction = 0.85;
const VDensityRatio = 0.16;
const VMinDots = 2200;
const VMaxDots = 26000;
const VMinCanvasDimension = 32;
const VMaxDpr = 2;
const VReferenceFontSize = 200;
const VFontFamily = 'Inter, ui-sans-serif, system-ui, sans-serif';
const VFontWeight = '400';
const VAlphaThreshold = 24;
const VNoiseStrength = 0.35;
const VStopVelocitySq = 0.005;
const VStopDistanceSq = 0.01;

@Component({
  selector: 'app-particle-code',
  templateUrl: './particle-code.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class CParticleCode {
  readonly VText = input('404', { alias: 'text' });
  readonly VDotColor = input(VDefaultDotColor, { alias: 'dotColor' });
  readonly VDotRadius = input(VDefaultDotRadius, { alias: 'dotRadius' });
  readonly VRepelForce = input(VDefaultRepelForce, { alias: 'repelForce' });
  readonly VReturnSpeed = input(VDefaultReturnSpeed, { alias: 'returnSpeed' });
  readonly VFriction = input(VDefaultFriction, { alias: 'friction' });

  private readonly VContainer = viewChild<ElementRef<HTMLDivElement>>('container');
  private readonly VCanvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  private readonly VDestroyRef = inject(DestroyRef);
  private readonly VNgZone = inject(NgZone);

  private VField: IParticleField = FCreateEmptyField();
  private readonly VPointer: IPointerState = { x: -9999, y: -9999, isHovering: false };
  private VAnimationId: number | null = null;
  private VResizeObserver: ResizeObserver | null = null;
  private VDestroyed = false;
  private VReducedMotion = false;

  constructor() {
    afterNextRender(() => {
      this.VNgZone.runOutsideAngular(() => {
        this.MInit();
      });
    });

    this.VDestroyRef.onDestroy(() => {
      this.VDestroyed = true;
      this.MStopLoop();
      this.VResizeObserver?.disconnect();
      this.VResizeObserver = null;
    });
  }

  private MInit(): void {
    const VContainerEl = this.VContainer()?.nativeElement;
    const VCanvasEl = this.VCanvas()?.nativeElement;
    if (!VContainerEl || !VCanvasEl) {
      return;
    }

    this.VReducedMotion = FPrefersReducedMotion();

    const VOnPointerMove = (VEvent: PointerEvent): void => {
      this.MHandlePointerMove(VEvent);
    };
    const VOnPointerUp = (VEvent: PointerEvent): void => {
      if (VEvent.pointerType === 'touch') {
        this.MHandlePointerLeave();
      }
    };
    const VOnPointerLeave = (): void => {
      this.MHandlePointerLeave();
    };

    window.addEventListener('pointermove', VOnPointerMove, { passive: true });
    window.addEventListener('pointerup', VOnPointerUp, { passive: true });
    window.addEventListener('pointercancel', VOnPointerLeave, { passive: true });
    document.addEventListener('pointerleave', VOnPointerLeave);
    window.addEventListener('blur', VOnPointerLeave);

    this.VDestroyRef.onDestroy(() => {
      window.removeEventListener('pointermove', VOnPointerMove);
      window.removeEventListener('pointerup', VOnPointerUp);
      window.removeEventListener('pointercancel', VOnPointerLeave);
      document.removeEventListener('pointerleave', VOnPointerLeave);
      window.removeEventListener('blur', VOnPointerLeave);
    });

    this.MRebuildParticles(true);

    if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!this.VDestroyed) {
          this.MRebuildParticles(true);
        }
      });
    }

    if (typeof ResizeObserver !== 'undefined') {
      this.VResizeObserver = new ResizeObserver(() => {
        if (!this.VDestroyed) {
          this.MRebuildParticles(false);
        }
      });
      this.VResizeObserver.observe(VContainerEl);
    }
  }

  private MRebuildParticles(VForce: boolean): void {
    const VContainerEl = this.VContainer()?.nativeElement;
    const VCanvasEl = this.VCanvas()?.nativeElement;
    if (!VContainerEl || !VCanvasEl) {
      return;
    }

    const VWidth = Math.round(VContainerEl.clientWidth);
    const VHeight = Math.round(VContainerEl.clientHeight);
    if (VWidth < VMinCanvasDimension || VHeight < VMinCanvasDimension) {
      return;
    }

    const VDpr = Math.min(window.devicePixelRatio || 1, VMaxDpr);
    if (
      !VForce &&
      this.VField.width === VWidth &&
      this.VField.height === VHeight &&
      this.VField.dpr === VDpr
    ) {
      return;
    }
    VCanvasEl.width = Math.round(VWidth * VDpr);
    VCanvasEl.height = Math.round(VHeight * VDpr);

    const VNextField = FBuildParticles(this.VText(), VWidth, VHeight, VDpr);
    if (!VNextField) {
      return;
    }

    this.VField = VNextField;
    this.MDrawStaticFrame();

    if (this.VPointer.isHovering && !this.VReducedMotion) {
      this.MStartLoop();
    }
  }

  private MHandlePointerMove(VEvent: PointerEvent): void {
    if (this.VReducedMotion || this.VField.count === 0) {
      return;
    }

    const VCanvasEl = this.VCanvas()?.nativeElement;
    if (!VCanvasEl) {
      return;
    }

    const VRect = VCanvasEl.getBoundingClientRect();
    if (VRect.width <= 0 || VRect.height <= 0) {
      return;
    }

    const VRepelRadius = FComputeRepelRadius(this.VField.width, this.VField.height);
    const VLocalX = ((VEvent.clientX - VRect.left) / VRect.width) * this.VField.width;
    const VLocalY = ((VEvent.clientY - VRect.top) / VRect.height) * this.VField.height;
    const VInsideBounds =
      VLocalX >= -VRepelRadius &&
      VLocalX <= this.VField.width + VRepelRadius &&
      VLocalY >= -VRepelRadius &&
      VLocalY <= this.VField.height + VRepelRadius;

    if (VInsideBounds) {
      this.VPointer.x = VLocalX;
      this.VPointer.y = VLocalY;
      this.VPointer.isHovering = true;
      this.MStartLoop();
    } else if (this.VPointer.isHovering) {
      this.MHandlePointerLeave();
    }
  }

  private MHandlePointerLeave(): void {
    this.VPointer.isHovering = false;
    this.VPointer.x = -9999;
    this.VPointer.y = -9999;
  }

  private MStartLoop(): void {
    if (this.VAnimationId !== null || this.VDestroyed) {
      return;
    }
    this.VAnimationId = requestAnimationFrame(() => this.MRenderFrame());
  }

  private MStopLoop(): void {
    if (this.VAnimationId !== null) {
      cancelAnimationFrame(this.VAnimationId);
      this.VAnimationId = null;
    }
  }

  private MDrawStaticFrame(): void {
    const VCanvasEl = this.VCanvas()?.nativeElement;
    if (!VCanvasEl) {
      return;
    }
    const VContext = VCanvasEl.getContext('2d');
    if (!VContext) {
      return;
    }
    FDrawParticles(VContext, this.VField, this.VDotColor(), this.VDotRadius());
  }

  private MRenderFrame(): void {
    this.VAnimationId = null;
    if (this.VDestroyed) {
      return;
    }

    const VCanvasEl = this.VCanvas()?.nativeElement;
    const VContext = VCanvasEl?.getContext('2d');
    if (!VContext || this.VField.count === 0) {
      return;
    }

    const VRepelRadius = FComputeRepelRadius(this.VField.width, this.VField.height);
    const VHasActive = FStepParticles(
      this.VField,
      this.VPointer,
      VRepelRadius,
      this.VRepelForce(),
      this.VReturnSpeed(),
      this.VFriction(),
    );

    FDrawParticles(VContext, this.VField, this.VDotColor(), this.VDotRadius());

    if (this.VPointer.isHovering || VHasActive) {
      this.VAnimationId = requestAnimationFrame(() => this.MRenderFrame());
    }
  }
}

function FCreateEmptyField(): IParticleField {
  return {
    count: 0,
    width: 0,
    height: 0,
    dpr: 1,
    x: new Float32Array(0),
    y: new Float32Array(0),
    ox: new Float32Array(0),
    oy: new Float32Array(0),
    vx: new Float32Array(0),
    vy: new Float32Array(0),
    active: new Uint8Array(0),
  };
}

function FPrefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function FComputeRepelRadius(VWidth: number, VHeight: number): number {
  const VScale = Math.min(VWidth * 0.095, VHeight * 0.22);
  return Math.max(48, Math.min(92, VScale));
}

function FBuildParticles(
  VText: string,
  VWidth: number,
  VHeight: number,
  VDpr: number,
): IParticleField | null {
  const VOffscreen = document.createElement('canvas');
  VOffscreen.width = VWidth;
  VOffscreen.height = VHeight;
  const VContext = VOffscreen.getContext('2d', { willReadFrequently: true });
  if (!VContext) {
    return null;
  }

  VContext.clearRect(0, 0, VWidth, VHeight);
  VContext.font = `${VFontWeight} ${VReferenceFontSize}px ${VFontFamily}`;
  const VMetrics = VContext.measureText(VText);
  const VMeasuredWidth = Math.max(VMetrics.width, 1);

  const VMaxWidthScale = (VWidth * 0.94) / VMeasuredWidth;
  const VMaxHeightScale = (VHeight * 0.94) / VReferenceFontSize;
  const VFontSize = Math.max(
    48,
    Math.floor(VReferenceFontSize * Math.min(VMaxWidthScale, VMaxHeightScale)),
  );

  VContext.font = `${VFontWeight} ${VFontSize}px ${VFontFamily}`;
  VContext.fillStyle = '#000000';
  VContext.textAlign = 'center';
  VContext.textBaseline = 'middle';
  VContext.fillText(VText, VWidth / 2, VHeight / 2 + VFontSize * 0.03);

  const VImageData = VContext.getImageData(0, 0, VWidth, VHeight).data;
  const VTotalPixels = VWidth * VHeight;
  const VOpaquePixels = new Uint32Array(VTotalPixels);
  let VFilledCount = 0;

  for (let VIndex = 0; VIndex < VTotalPixels; VIndex++) {
    if (VImageData[VIndex * 4 + 3] > VAlphaThreshold) {
      VOpaquePixels[VFilledCount++] = VIndex;
    }
  }

  if (VFilledCount === 0) {
    return FCreateEmptyField();
  }

  const VDotCount = Math.min(VMaxDots, Math.max(VMinDots, Math.round(VFilledCount * VDensityRatio)));
  const VX = new Float32Array(VDotCount);
  const VY = new Float32Array(VDotCount);
  const VOx = new Float32Array(VDotCount);
  const VOy = new Float32Array(VDotCount);
  const VVx = new Float32Array(VDotCount);
  const VVy = new Float32Array(VDotCount);
  const VActive = new Uint8Array(VDotCount);

  for (let VIndex = 0; VIndex < VDotCount; VIndex++) {
    const VPixelIndex = VOpaquePixels[Math.floor(Math.random() * VFilledCount)];
    const VJitterX = (Math.random() + Math.random() - 1) * 1.8;
    const VJitterY = (Math.random() + Math.random() - 1) * 1.8;
    const VPx = Math.max(0, Math.min(VWidth, (VPixelIndex % VWidth) + VJitterX));
    const VPy = Math.max(0, Math.min(VHeight, Math.floor(VPixelIndex / VWidth) + VJitterY));

    VX[VIndex] = VPx;
    VY[VIndex] = VPy;
    VOx[VIndex] = VPx;
    VOy[VIndex] = VPy;
  }

  return {
    count: VDotCount,
    width: VWidth,
    height: VHeight,
    dpr: VDpr,
    x: VX,
    y: VY,
    ox: VOx,
    oy: VOy,
    vx: VVx,
    vy: VVy,
    active: VActive,
  };
}

export function FStepParticles(
  VField: IParticleField,
  VPointer: IPointerState,
  VRepelRadius: number,
  VRepelForce: number,
  VReturnSpeed: number,
  VFriction: number,
): boolean {
  const { count: VCount, x: VX, y: VY, ox: VOx, oy: VOy, vx: VVx, vy: VVy, active: VActive } = VField;
  const VIsHovering = VPointer.isHovering;
  const VPointerX = VPointer.x;
  const VPointerY = VPointer.y;
  const VRadiusSq = VRepelRadius * VRepelRadius;
  const VInvRadius = 1 / VRepelRadius;
  let VHasActive = false;

  for (let VIndex = 0; VIndex < VCount; VIndex++) {
    let VCurrentX = VX[VIndex];
    let VCurrentY = VY[VIndex];

    if (VIsHovering) {
      const VDx = VCurrentX - VPointerX;
      const VDy = VCurrentY - VPointerY;
      const VDistSq = VDx * VDx + VDy * VDy;

      if (VDistSq < VRadiusSq && VDistSq > 0.001) {
        const VDist = Math.sqrt(VDistSq);
        const VForce = (1 - VDist * VInvRadius) * VRepelForce;
        const VUnitX = VDx / VDist;
        const VUnitY = VDy / VDist;

        VVx[VIndex] += VUnitX * VForce + (Math.random() - 0.5) * VNoiseStrength;
        VVy[VIndex] += VUnitY * VForce + (Math.random() - 0.5) * VNoiseStrength;
        VActive[VIndex] = 1;
      }
    }

    if (VActive[VIndex] === 1) {
      const VHomeDx = VOx[VIndex] - VCurrentX;
      const VHomeDy = VOy[VIndex] - VCurrentY;

      VVx[VIndex] = (VVx[VIndex] + VHomeDx * VReturnSpeed) * VFriction;
      VVy[VIndex] = (VVy[VIndex] + VHomeDy * VReturnSpeed) * VFriction;

      VCurrentX += VVx[VIndex];
      VCurrentY += VVy[VIndex];
      VX[VIndex] = VCurrentX;
      VY[VIndex] = VCurrentY;

      const VVelSq = VVx[VIndex] * VVx[VIndex] + VVy[VIndex] * VVy[VIndex];
      const VHomeDistSq = VHomeDx * VHomeDx + VHomeDy * VHomeDy;

      if (VVelSq < VStopVelocitySq && VHomeDistSq < VStopDistanceSq) {
        VX[VIndex] = VOx[VIndex];
        VY[VIndex] = VOy[VIndex];
        VVx[VIndex] = 0;
        VVy[VIndex] = 0;
        VActive[VIndex] = 0;
      } else {
        VHasActive = true;
      }
    }
  }

  return VHasActive;
}

function FDrawParticles(
  VContext: CanvasRenderingContext2D,
  VField: IParticleField,
  VDotColor: string,
  VDotRadius: number,
): void {
  const { count: VCount, width: VWidth, height: VHeight, dpr: VDpr, x: VX, y: VY } = VField;
  const VDiameter = VDotRadius * 2;

  VContext.save();
  VContext.setTransform(VDpr, 0, 0, VDpr, 0, 0);
  VContext.clearRect(0, 0, VWidth, VHeight);
  VContext.fillStyle = VDotColor;
  VContext.beginPath();

  for (let VIndex = 0; VIndex < VCount; VIndex++) {
    VContext.rect(VX[VIndex] - VDotRadius, VY[VIndex] - VDotRadius, VDiameter, VDiameter);
  }

  VContext.fill();
  VContext.restore();
}
