import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import { NEVER } from 'rxjs';
import preview from '../../../../../.storybook/preview';
import { CAuthFacade } from '../../../core/services/auth-facade';
import { CRegisterForm } from './register-form';

interface IRegisterFormStoryArgs {
  loginPath: string;
}

const VMeta = preview.type<{ args: IRegisterFormStoryArgs }>().meta({
  title: 'Shared/Register Form',
  component: CRegisterForm,
  tags: ['autodocs'],
  args: { loginPath: '/login' },
  decorators: [
    applicationConfig({
      providers: [
        provideRouter([]),
        { provide: CAuthFacade, useValue: { MRegister: () => NEVER } },
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Name, email and password of the consumer and organizer register. Creates the account with the `role` the page sets, logs in, and emits `registered`.',
      },
    },
  },
});

export const VDefault = VMeta.story({ name: 'Default' });
