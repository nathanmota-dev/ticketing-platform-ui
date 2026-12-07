import preview from '../../../../../.storybook/preview';
import { TDatePickerVariant } from './date-picker';
import { CDatePickerPreview } from './date-picker-preview';

interface IDatePickerStoryArgs {
  value: string;
  label: string;
  placeholder: string;
  variant: TDatePickerVariant;
  withTime: boolean;
  required: boolean;
  disabled: boolean;
  error: string;
}

const VMeta = preview.type<{ args: IDatePickerStoryArgs }>().meta({
  title: 'Core/DatePicker',
  component: CDatePickerPreview,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'field'] },
  },
  args: {
    value: '',
    label: 'Date',
    placeholder: 'Any date',
    variant: 'plain',
    withTime: false,
    required: false,
    disabled: false,
    error: '',
  },
});

export const VSearchDate = VMeta.story({
  name: 'Search · Date',
  args: {
    variant: 'plain',
    label: 'Date',
    placeholder: 'Any date',
  },
});

export const VFieldDateTime = VMeta.story({
  name: 'Field · Date & Time (organizer forms)',
  args: {
    variant: 'field',
    label: 'Starts at',
    placeholder: 'Choose start date and time',
    withTime: true,
    required: true,
    value: '2026-12-07T19:00',
  },
});

export const VFieldError = VMeta.story({
  name: 'Field · With error',
  args: {
    variant: 'field',
    label: 'Starts at',
    placeholder: 'Choose start date and time',
    withTime: true,
    required: true,
    error: 'Choose when the event starts.',
  },
});
