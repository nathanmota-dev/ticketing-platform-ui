import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import { NEVER } from 'rxjs';
import preview from '../../../../../.storybook/preview';
import { CAuthFacade } from '../../../core/services/auth-facade';
import { COrganizerAuthCardPreview } from './organizer-auth-card-preview';

interface IOrganizerAuthCardStoryArgs {
  title: string;
  subtitle: string;
}

const VMeta = preview.type<{ args: IOrganizerAuthCardStoryArgs }>().meta({
  title: 'Shared/Organizer Auth Card',
  component: COrganizerAuthCardPreview,
  tags: ['autodocs'],
  args: { title: 'Organizer Log In', subtitle: 'Log in to create and manage your events.' },
  decorators: [
    applicationConfig({
      providers: [provideRouter([]), { provide: CAuthFacade, useValue: { MLogin: () => NEVER } }],
    }),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The organizer login and register. Project the form into it. Below `md`, the photo is hidden and only the form stays.',
      },
    },
  },
});

export const VDefault = VMeta.story({ name: 'Default' });
