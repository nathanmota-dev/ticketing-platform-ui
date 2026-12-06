import {
  FUnsavedChangesGuard,
  IHasUnsavedChanges,
  VUnsavedChangesMessage,
} from './unsaved-changes-guard';

describe('FUnsavedChangesGuard', () => {
  function FRun(VHasChanges: boolean) {
    const VComponent: IHasUnsavedChanges = { MHasUnsavedChanges: () => VHasChanges };
    return FUnsavedChangesGuard(VComponent, {} as never, {} as never, {} as never);
  }

  afterEach(() => vi.restoreAllMocks());

  it('lets the user leave a page without changes, without asking', () => {
    const VConfirm = vi.spyOn(window, 'confirm');
    expect(FRun(false)).toBe(true);
    expect(VConfirm).not.toHaveBeenCalled();
  });

  it('asks before leaving a page with changes', () => {
    const VConfirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    expect(FRun(true)).toBe(true);
    expect(VConfirm).toHaveBeenCalledWith(VUnsavedChangesMessage);
  });

  it('keeps the user on the page when they decline', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    expect(FRun(true)).toBe(false);
  });
});
