import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import preview from '../../../../../.storybook/preview';
import { CEventSteps, TEventStep } from './event-steps';

interface IEventStepsStoryArgs {
  current: TEventStep;
  eventId: string | null;
}

const VMeta = preview.type<{ args: IEventStepsStoryArgs }>().meta({
  title: 'Shared/Event Steps',
  component: CEventSteps,
  tags: ['autodocs'],
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  argTypes: {
    current: { control: 'inline-radio', options: ['details', 'tickets', 'publish'] },
  },
  args: { current: 'details', eventId: null },
  parameters: {
    docs: {
      description: {
        component:
          'The "Details · Tickets · Publish" steps of putting a draft on sale. Steps before `current` show a check; once the event exists (`eventId`), the other steps link to their pages.',
      },
    },
  },
});

export const VNewEvent = VMeta.story({ name: 'New event' });

export const VTickets = VMeta.story({
  name: 'Tickets',
  args: { current: 'tickets', eventId: 'e1' },
});

export const VPublish = VMeta.story({
  name: 'Publish',
  args: { current: 'publish', eventId: 'e1' },
});
