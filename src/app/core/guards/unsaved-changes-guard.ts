import { CanDeactivateFn } from '@angular/router';

/** A page with a form that can be left with changes nobody saved. */
export interface IHasUnsavedChanges {
  MHasUnsavedChanges(): boolean;
}

export const VUnsavedChangesMessage = 'You have unsaved changes. Leave this page and lose them?';

/** Asks before leaving a page that still has unsaved changes. */
export const FUnsavedChangesGuard: CanDeactivateFn<IHasUnsavedChanges> = (VComponent) =>
  !VComponent.MHasUnsavedChanges() || window.confirm(VUnsavedChangesMessage);
