import preview from '../../../../../.storybook/preview';
import { CConfirmDialog } from './confirm-dialog';

interface IConfirmDialogStoryArgs {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  loading: boolean;
  error: string;
}

const VMeta = preview.type<{ args: IConfirmDialogStoryArgs }>().meta({
  title: 'Shared/Confirm Dialog',
  component: CConfirmDialog,
  tags: ['autodocs'],
  args: {
    open: true,
    title: 'Delete Maria Silva?',
    message: 'Maria Silva loses access right away. This cannot be undone.',
    confirmLabel: 'Delete',
    cancelLabel: 'Cancel',
    loading: false,
    error: '',
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: '320px' },
      description: {
        component:
          'Asks to confirm an action that cannot be undone. Shown while `open` is true; emits `confirm` and `cancel` (Cancel, Esc or a click outside). While `loading`, every action is ignored; `error` shows why the action failed.',
      },
    },
  },
});

export const VDefault = VMeta.story({ name: 'Default' });

export const VLoading = VMeta.story({ name: 'Loading', args: { loading: true } });

export const VWithError = VMeta.story({
  name: 'With error',
  args: { error: 'The platform needs at least one admin.' },
});

export const VCancelAction = VMeta.story({
  name: 'Cancel as the action',
  args: {
    title: 'Cancel Rock in Rio Warm-up?',
    message: 'Buyers can no longer get tickets. This cannot be undone.',
    confirmLabel: 'Cancel Event',
    cancelLabel: 'Keep Event',
  },
});
