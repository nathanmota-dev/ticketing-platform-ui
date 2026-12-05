import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import preview from '../../../../../.storybook/preview';
import { CFooter } from './footer';

const VMeta = preview.meta({
  title: 'Core/Footer',
  component: CFooter,
  tags: ['autodocs'],
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Footer of every page. The newsletter form emits `subscribe` with the typed email and clears the field.',
      },
    },
  },
});

export const VDefault = VMeta.story({
  name: 'Default',
});
