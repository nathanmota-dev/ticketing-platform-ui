import preview from '../../../../../.storybook/preview';
import { CTextarea } from './textarea';

interface ITextareaStoryArgs {
  label: string;
  placeholder: string;
  value: string;
  error: string;
}

const VMeta = preview.type<{ args: ITextareaStoryArgs }>().meta({
  title: 'Core/Textarea',
  component: CTextarea,
  tags: ['autodocs'],
  args: {
    label: 'Description',
    placeholder: 'What should buyers know about the event?',
    value: 'A night of rock to warm up for the festival. Doors open one hour before the show.',
    error: '',
  },
});

export const VDefault = VMeta.story({
  name: 'Description (event form)',
});

export const VWithError = VMeta.story({
  name: 'With error',
  args: { error: 'Use up to 5000 characters.' },
});
