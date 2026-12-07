import preview from '../../../../../.storybook/preview';
import { CListSkeleton, TListSkeletonMedia } from './list-skeleton';

interface IListSkeletonStoryArgs {
  label: string;
  rows: number;
  media: TListSkeletonMedia;
}

const VMeta = preview.type<{ args: IListSkeletonStoryArgs }>().meta({
  title: 'Core/List Skeleton',
  component: CListSkeleton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Row-based list loading placeholder shared by My Events, Users, and My Bookings.',
      },
    },
  },
  args: { label: 'Loading…', rows: 4, media: 'none' },
});

export const VDefault = VMeta.story({ name: 'Text rows (bookings)' });

export const VThumbnail = VMeta.story({
  name: 'With thumbnail (events)',
  args: { label: 'Loading your events…', rows: 4, media: 'thumbnail' },
});

export const VAvatar = VMeta.story({
  name: 'With avatar (users)',
  args: { label: 'Loading users…', rows: 5, media: 'avatar' },
});
