import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import preview from '../../../../../.storybook/preview';
import { CSidebar, ISidebarSection } from './sidebar';

interface ISidebarStoryArgs {
  ariaLabel: string;
  sections: ISidebarSection[];
}

const VMeta = preview.type<{ args: ISidebarStoryArgs }>().meta({
  title: 'Core/Sidebar',
  component: CSidebar,
  tags: ['autodocs'],
  args: {
    ariaLabel: 'Admin',
    sections: [
      {
        label: 'Admin',
        items: [
          { label: 'Overview', path: '/admin', exact: true },
          { label: 'Users', path: '/admin/users' },
        ],
      },
      {
        label: 'Organizer',
        items: [
          { label: 'My Events', path: '/organizer/events' },
          { label: 'Venues', path: '/organizer/venues' },
        ],
      },
      { label: 'Store', items: [{ label: 'Events', path: '/', exact: true }] },
    ],
  },
  decorators: [applicationConfig({ providers: [provideRouter([])] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Side navigation of an area with many pages, such as the admin area. `sections` groups the links under an optional heading; the link of the current page is highlighted. Below the `md` breakpoint it turns into a row of links that scrolls sideways.',
      },
    },
  },
});

export const VDefault = VMeta.story({ name: 'Default' });
