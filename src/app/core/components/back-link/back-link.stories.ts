import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import preview from '../../../../../.storybook/preview';
import { CBackLink } from './back-link';

interface IBackLinkStoryArgs {
  link: string;
  ariaLabel: string;
}

const VMeta = preview.type<{ args: IBackLinkStoryArgs }>().meta({
  title: 'Core/Back Link',
  component: CBackLink,
  tags: ['autodocs'],
  args: { link: '/admin/users', ariaLabel: 'Back to Users' },
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Arrow and "Back", always at the top left of a page, above its title. `link` is where it goes (a path or a `UrlTree`, to keep a query); `ariaLabel` names the destination for screen readers.',
      },
    },
  },
});

export const VDefault = VMeta.story({ name: 'Default' });
