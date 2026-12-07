import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import preview from '../../../../../.storybook/preview';
import { CNavbar, TNavbarVariant } from './navbar';

interface INavbarStoryArgs {
  variant: TNavbarVariant;
  authenticated: boolean;
}

const VMeta = preview.type<{ args: INavbarStoryArgs }>().meta({
  title: 'Core/Navbar',
  component: CNavbar,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['consumer', 'organizer', 'admin'] },
    authenticated: { control: 'boolean' },
  },
  args: { variant: 'consumer', authenticated: false },
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Header of every page. The `consumer` variant has Events, My Bookings and Create Event, and its cart and Login/Register buttons emit `cart` and `login`. With `authenticated`, My Account takes the place of Login/Register and emits `account`. The `organizer` variant has My Events and Venues, and its My Account button emits `account`. The `admin` variant has only My Account: the admin pages keep their links in the sidebar.',
      },
    },
  },
});

export const VDefault = VMeta.story({
  name: 'Default',
});

export const VLoggedIn = VMeta.story({
  name: 'Logged in',
  args: { authenticated: true },
});

export const VOrganizer = VMeta.story({
  name: 'Organizer',
  args: { variant: 'organizer' },
});

export const VAdmin = VMeta.story({
  name: 'Admin',
  args: { variant: 'admin' },
});
