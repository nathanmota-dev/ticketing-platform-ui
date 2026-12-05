import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import preview from '../../../../../.storybook/preview';
import { CNavbar } from './navbar';

const VMeta = preview.meta({
  title: 'Core/Navbar',
  component: CNavbar,
  tags: ['autodocs'],
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Header of every page. Events and My Bookings are router links; the cart and Login/Register buttons emit `cart` and `login`.',
      },
    },
  },
});

export const VDefault = VMeta.story({
  name: 'Default',
});
