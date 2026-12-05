import preview from '../../../../../.storybook/preview';
import { CEventCardPreview } from './event-card-preview';

interface IEventCardStoryArgs {
  name: string;
  category: string;
  startsAt: string;
  venue: string;
  city: string;
  price: number | null;
  imageUrl: string | null;
}

const VMeta = preview.type<{ args: IEventCardStoryArgs }>().meta({
  title: 'Core/EventCard',
  component: CEventCardPreview,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Card of the Upcoming Events grid. The whole card and Book Now emit `open`. Without `imageUrl` it shows a grey placeholder; without `price` it hides "From".',
      },
    },
  },
  args: {
    name: 'Taylor Swift: The Eras Tour',
    category: 'Concert',
    startsAt: '2026-03-22T20:00:00',
    venue: 'Royal Albert Hall',
    city: 'London',
    price: 180,
    imageUrl:
      'https://images.unsplash.com/photo-1508179735919-161405495554?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
});

export const VDefault = VMeta.story({
  name: 'Default',
});

export const VWithoutFlyer = VMeta.story({
  name: 'Without flyer',
  args: { imageUrl: null },
});

export const VWithoutPrice = VMeta.story({
  name: 'Without price',
  args: { price: null },
});

export const VLongName = VMeta.story({
  name: 'Long name',
  args: { name: 'Glastonbury Warm-Up: An Evening of Acoustic Sessions', category: 'Festival' },
});
