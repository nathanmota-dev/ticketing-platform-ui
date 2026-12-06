import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import preview from '../../../../../.storybook/preview';
import { CNavbar, TNavbarVariant } from './navbar';

interface INavbarStoryArgs {
  variant: TNavbarVariant;
}

const VMeta = preview.type<{ args: INavbarStoryArgs }>().meta({
  title: 'Core/Navbar',
  component: CNavbar,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['consumer', 'organizer'] },
  },
  args: { variant: 'consumer' },
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Header of every page. The `consumer` variant has Events and My Bookings, and its cart and Login/Register buttons emit `cart` and `login`. The `organizer` variant has My Events and Venues, and its My Account button emits `account`.',
      },
    },
  },
});

export const VDefault = VMeta.story({
  name: 'Default',
});

export const VOrganizer = VMeta.story({
  name: 'Organizer',
  args: { variant: 'organizer' },
});
