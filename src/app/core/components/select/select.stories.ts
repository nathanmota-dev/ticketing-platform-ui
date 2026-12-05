import preview from '../../../../../.storybook/preview';
import { CSelect, ISelectOption } from './select';

interface ISelectStoryArgs {
  value: string;
  options: ISelectOption[];
  prefix: string;
  ariaLabel: string;
}

const VMeta = preview.type<{ args: ISelectStoryArgs }>().meta({
  title: 'Core/Select',
  component: CSelect,
  tags: ['autodocs'],
  args: {
    value: 'date',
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
