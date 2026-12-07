import preview from '../../../../../.storybook/preview';
import { CFormSkeleton } from './form-skeleton';

interface IFormSkeletonStoryArgs {
  label: string;
  cards: number;
}

const VMeta = preview.type<{ args: IFormSkeletonStoryArgs }>().meta({
  title: 'Core/Form Skeleton',
  component: CFormSkeleton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Two-column loading placeholder shared by edit form views (event, venue, and user forms).',
      },
    },
  },
  args: { label: 'Loading…', cards: 2 },
});

export const VDefault = VMeta.story({ name: 'Default (2 cards)' });

export const VThreeCards = VMeta.story({
  name: 'Three cards',
  args: { label: 'Loading the event…', cards: 3 },
});
