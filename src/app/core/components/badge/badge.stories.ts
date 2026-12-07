import preview from '../../../../../.storybook/preview';
import { CBadge, TBadgeVariant } from './badge';

interface IBadgeStoryArgs {
  label: string;
  variant: TBadgeVariant;
}

const VMeta = preview.type<{ args: IBadgeStoryArgs }>().meta({
  title: 'Core/Badge',
  component: CBadge,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'glass', 'success', 'warning', 'danger', 'outline'],
    },
  },
  args: { label: 'Concert', variant: 'primary' },
});

export const VCategory = VMeta.story({
  name: 'Category (event card)',
});

export const VFeatured = VMeta.story({
  name: 'Featured (banner)',
  args: { label: 'Featured · On sale now', variant: 'glass' },
  globals: { backgrounds: { value: 'dark' } },
});

export const VPublished = VMeta.story({
  name: 'Status · Published',
  args: { label: 'Published', variant: 'success' },
});

export const VPending = VMeta.story({
  name: 'Status · Pending',
  args: { label: 'Pending', variant: 'warning' },
});

export const VDraft = VMeta.story({
  name: 'Status · Draft',
  args: { label: 'Draft', variant: 'primary' },
});

export const VCancelled = VMeta.story({
  name: 'Status · Cancelled',
  args: { label: 'Cancelled', variant: 'danger' },
});

export const VReadOnly = VMeta.story({
  name: 'Status · Read only',
  args: { label: 'Read only', variant: 'outline' },
});
