import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import { NEVER } from 'rxjs';
import preview from '../../../../../.storybook/preview';
import { CAuthFacade } from '../../../core/services/auth-facade';
import { CLoginForm } from './login-form';

interface ILoginFormStoryArgs {
  registerPath: string;
}

const VMeta = preview.type<{ args: ILoginFormStoryArgs }>().meta({
  title: 'Shared/Login Form',
  component: CLoginForm,
  tags: ['autodocs'],
  args: { registerPath: '/register' },
  decorators: [
    applicationConfig({
      providers: [provideRouter([]), { provide: CAuthFacade, useValue: { MLogin: () => NEVER } }],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Email and password of the consumer and organizer login. Logs in through `CAuthFacade` and emits `loggedIn`; the page decides where to go.',
      },
    },
  },
});

export const VDefault = VMeta.story({ name: 'Default' });
