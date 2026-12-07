import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ISectionTickets } from '../../../../core/interfaces/ticket/section-tickets';

const VLowStockThreshold = 50;

/**
 * Quantity picker for `general_admission` sections (which have no numbered seat map).
 * Enforces both the current batch's available stock and the global 10-ticket booking cap.
 */
@Component({
  selector: 'app-general-admission-picker',
  imports: [CurrencyPipe],
  templateUrl: './general-admission-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CGeneralAdmissionPicker {
  readonly VSection = input.required<ISectionTickets>({ alias: 'section' });
  readonly VQuantity = input(0, { alias: 'quantity' });
  readonly VRemainingCap = input(10, { alias: 'remainingCap' });
  readonly VQuantityChange = output<number>({ alias: 'quantityChange' });

  protected readonly VBatch = computed(() => this.VSection().currentBatch);
  protected readonly VAvailable = computed(() => this.VBatch()?.available ?? 0);
  protected readonly VLowStock = computed(
    () => this.VAvailable() > 0 && this.VAvailable() <= VLowStockThreshold,
  );
  protected readonly VMaxQuantity = computed(() =>
    Math.min(this.VAvailable(), this.VQuantity() + this.VRemainingCap()),
  );
  protected readonly VCanDecrease = computed(() => this.VQuantity() > 0);
  protected readonly VCanIncrease = computed(() => this.VQuantity() < this.VMaxQuantity());

  MDecrease(): void {
    if (this.VCanDecrease()) {
      this.VQuantityChange.emit(this.VQuantity() - 1);
    }
  }

  MIncrease(): void {
    if (this.VCanIncrease()) {
      this.VQuantityChange.emit(this.VQuantity() + 1);
    }
  }
}
