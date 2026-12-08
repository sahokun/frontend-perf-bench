import type { Meta, StoryObj } from '@storybook/react-vite';
import { App } from './App';

const meta = {
  title: '注文/ダッシュボード',
  component: App,
  tags: ['autodocs'],
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllRegions: Story = {};
export const Kansai: Story = { args: { initialRegion: '関西' } };
