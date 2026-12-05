import preview from '../../../../../.storybook/preview';
import { CPagination } from './pagination';

interface IPaginationStoryArgs {
  page: number;
  pageSize: number;
  total: number;
}

const VMeta = preview.type<{ args: IPaginationStoryArgs }>().meta({
  title: 'Core/Pagination',
  component: CPagination,
  tags: ['autodocs'],
  argTypes: {
    page: { control: { type: 'number', min: 1 } },
    pageSize: { control: { type: 'number', min: 1 } },
    total: { control: { type: 'number', min: 0 } },
  },
  args: { page: 1, pageSize: 12, total: 48 },
});

export const VHome = VMeta.story({
  name: 'Home (12 per page, 48 events)',
});

export const VLastPage = VMeta.story({
  name: 'Last page',
  args: { page: 4 },
});

export const VManyPages = VMeta.story({
  name: 'Many pages',
  args: { page: 10, total: 240 },
});

export const VSinglePage = VMeta.story({
  name: 'Single page',
  args: { total: 8 },
});
