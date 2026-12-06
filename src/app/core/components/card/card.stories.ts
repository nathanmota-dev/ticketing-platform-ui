import preview from '../../../../../.storybook/preview';
import { CCardPreview } from './card-preview';

interface ICardStoryArgs {
  title: string;
  action: boolean;
}

const VMeta = preview.type<{ args: ICardStoryArgs }>().meta({
  title: 'Core/Card',
  component: CCardPreview,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Use `<app-card title="...">` and project the content. An element marked `cardAction` goes to the right of the title.',
      },
    },
  },
  args: { title: 'Sections', action: true },
});

export const VWithAction = VMeta.story({ name: 'With action' });

export const VTitleOnly = VMeta.story({
  name: 'Title only',
  args: { title: 'Venue details', action: false },
});
