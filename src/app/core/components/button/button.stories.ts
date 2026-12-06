import preview from '../../../../../.storybook/preview';
import { TButtonRounded, TButtonSize, TButtonVariant } from './button';
import { CButtonPreview, TButtonPreviewIcon } from './button-preview';

interface IButtonStoryArgs {
  label: string;
  variant: TButtonVariant;
  size: TButtonSize;
  rounded: TButtonRounded;
  icon: TButtonPreviewIcon;
  loading: boolean;
  disabled: boolean;
}

const VMeta = preview.type<{ args: IButtonStoryArgs }>().meta({
  title: 'Core/Button',
  component: CButtonPreview,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Use `<button app-button>` and project the label and icons. Every story below is a button from the consumer home.',
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'outline', 'secondary', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    rounded: { control: 'inline-radio', options: ['md', 'lg', 'full'] },
    icon: { control: 'inline-radio', options: ['none', 'user', 'arrow-right'] },
  },
  args: {
    label: 'Login/Register',
    variant: 'primary',
    size: 'md',
    rounded: 'lg',
    icon: 'none',
    loading: false,
    disabled: false,
  },
});

export const VLoginRegister = VMeta.story({
  name: 'Login/Register',
  args: { label: 'Login/Register', icon: 'user' },
});

export const VGetTickets = VMeta.story({
  name: 'Get Tickets',
  args: { label: 'Get Tickets', size: 'lg', icon: 'arrow-right' },
});

export const VFindEvents = VMeta.story({
  name: 'Find Events',
  args: { label: 'Find Events', size: 'xl', rounded: 'md' },
});

export const VChipSelected = VMeta.story({
  name: 'Chip selected (All)',
  args: { label: 'All', rounded: 'full' },
});

export const VChipUnselected = VMeta.story({
  name: 'Chip unselected (Concerts)',
  args: { label: 'Concerts', variant: 'secondary', rounded: 'full' },
});

export const VBookNow = VMeta.story({
  name: 'Book Now',
  args: { label: 'Book Now', variant: 'outline', size: 'sm' },
});

export const VDanger = VMeta.story({
  name: 'Danger',
  args: { label: 'Delete', variant: 'danger' },
});

export const VDisabled = VMeta.story({
  name: 'Disabled',
  args: { label: 'Get Tickets', size: 'lg', disabled: true },
});

export const VLoading = VMeta.story({
  name: 'Loading',
  args: { label: 'Get Tickets', size: 'lg', loading: true },
});
