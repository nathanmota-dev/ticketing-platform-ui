import preview from '../../../../../.storybook/preview';
import { TInputVariant } from './input';
import { CInputPreview, TInputPreviewIcon } from './input-preview';

interface IInputStoryArgs {
  label: string;
  placeholder: string;
  type: string;
  variant: TInputVariant;
  icon: TInputPreviewIcon;
  submit: boolean;
}

const VMeta = preview.type<{ args: IInputStoryArgs }>().meta({
  title: 'Core/Input',
  component: CInputPreview,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Use `<app-input [(value)]="...">` and project the icon with `inputIcon` and an optional trailing action with `inputSuffix`.',
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'outlined'] },
    icon: { control: 'inline-radio', options: ['search', 'map-pin', 'calendar', 'mail'] },
  },
  args: {
    label: '',
    placeholder: 'Enter your email',
    type: 'text',
    variant: 'outlined',
    icon: 'mail',
    submit: false,
  },
});

export const VSearchEvent = VMeta.story({
  name: 'Search · Event',
  args: {
    label: 'Event',
    placeholder: 'Search by event or artist',
    variant: 'plain',
    icon: 'search',
  },
});

export const VSearchCity = VMeta.story({
  name: 'Search · City',
  args: { label: 'City', placeholder: 'All cities', variant: 'plain', icon: 'map-pin' },
});

export const VSearchDate = VMeta.story({
  name: 'Search · Date',
  args: { label: 'Date', placeholder: 'Any date', variant: 'plain', icon: 'calendar' },
});

export const VNewsletter = VMeta.story({
  name: 'Newsletter (footer)',
  args: { type: 'email', icon: 'mail', submit: true },
});
