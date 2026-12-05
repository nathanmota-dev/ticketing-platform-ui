import preview from '../../../../../.storybook/preview';
import { CSelect, ISelectOption, TSelectVariant } from './select';

interface ISelectStoryArgs {
  value: string;
  variant: TSelectVariant;
  label: string;
  error: string;
  options: ISelectOption[];
  prefix: string;
  ariaLabel: string;
}

const VMeta = preview.type<{ args: ISelectStoryArgs }>().meta({
  title: 'Core/Select',
  component: CSelect,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['chip', 'field'] },
  },
  args: {
    value: 'date',
    variant: 'chip',
    label: '',
    error: '',
    prefix: 'Sort:',
    ariaLabel: 'Sort events by',
    options: [
      { value: 'date', label: 'Date' },
      { value: 'name', label: 'Name' },
      { value: 'city', label: 'City' },
    ],
  },
});

export const VSort = VMeta.story({
  name: 'Sort (home)',
});

export const VField = VMeta.story({
  name: 'Field (organizer forms)',
  args: {
    variant: 'field',
    label: 'Venue',
    value: 'arena',
    options: [
      { value: '', label: 'Choose a venue' },
      { value: 'arena', label: 'Jeunesse Arena · Rio de Janeiro' },
      { value: 'allianz', label: 'Allianz Parque · São Paulo' },
    ],
  },
});
