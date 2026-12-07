import preview from '../../../../../.storybook/preview';
import { CBookingSteps, TBookingStep } from './booking-steps';

interface IBookingStepsStoryArgs {
  current: TBookingStep;
}

const VMeta = preview.type<{ args: IBookingStepsStoryArgs }>().meta({
  title: 'Shared/Booking Steps',
  component: CBookingSteps,
  tags: ['autodocs'],
  argTypes: {
    current: { control: 'inline-radio', options: ['section', 'seat', 'checkout', 'ticket'] },
  },
  args: { current: 'section' },
  parameters: {
    docs: {
      description: {
        component:
          'The 4-step consumer booking progress bar: Choose Section → Choose Seat → Checkout → Get Ticket.',
      },
    },
  },
});

export const VChooseSection = VMeta.story({ name: 'Choose Section' });

export const VChooseSeat = VMeta.story({
  name: 'Choose Seat',
  args: { current: 'seat' },
});

export const VCheckout = VMeta.story({
  name: 'Checkout',
  args: { current: 'checkout' },
});

export const VGetTicket = VMeta.story({
  name: 'Get Ticket',
  args: { current: 'ticket' },
});
