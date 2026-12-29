import {
  type FooterProps,
  type LinkCardItem,
  type OrizHeaderProps,
  OrizPageFrame,
  type SidebarProps,
} from '@chirag127/oriz-react';
import { ImageIcon, Minimize2Icon, MonitorIcon, MusicIcon, RefreshCwIcon, ScissorsIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { BASE, TOOLS, type ToolMeta, toolPath } from '../registry.ts';
import { orizFooter } from '@chirag127/oriz-brand';

// The kit shell (header with search, sidebar, link cards, footer) for every page of this site.
const NAME = 'Oriz Video Tools';

const ICONS: Record<string, LinkCardItem['icon']> = {
  compress: Minimize2Icon,
  trim: ScissorsIcon,
  convert: RefreshCwIcon,
  'to-gif': ImageIcon,
  'extract-audio': MusicIcon,
  'screen-recorder': MonitorIcon,
};

const link = (slug: string) => {
  const t = TOOLS.find((x) => x.slug === slug);
  if (!t) throw new Error(`Unknown tool: ${slug}`);
  return { label: t.name, href: toolPath(t.slug) };
};

export const header: OrizHeaderProps = {
  name: NAME,
  homeHref: BASE,
  nav: [
    { label: 'Video tools', href: BASE },
    { label: 'Compress', href: toolPath('compress') },
    { label: 'Trim', href: toolPath('trim') },
    { label: 'Convert', href: toolPath('convert') },
  ],
  tools: [link('to-gif'), link('extract-audio'), link('screen-recorder'), { label: 'All Oriz tools', href: '/tools/' }],
};

export const sidebar: SidebarProps = {
  items: [{ label: 'All video tools', href: BASE }],
  groups: [
    { label: 'Edit', items: [link('compress'), link('trim')] },
    { label: 'Convert', items: [link('convert'), link('to-gif'), link('extract-audio')] },
    { label: 'Record', items: [link('screen-recorder')] },
  ],
};

export const footer: FooterProps = {
  ...orizFooter,
  name: NAME,
  blurb: 'Free video tools that run in your browser. Your files stay on your device.',
  sectionTitle: 'Video tools',
  links: TOOLS.map((t) => link(t.slug)),
  more: [{ label: 'All Oriz tools', href: '/tools/' }],
};

export function toolCard(t: ToolMeta): LinkCardItem {
  return { title: t.name, href: toolPath(t.slug), description: t.tagline, icon: ICONS[t.slug], badge: t.badge, arrow: true };
}

export function Frame({ currentPath, children }: { currentPath: string; children: ReactNode }) {
  return (
    <OrizPageFrame currentPath={currentPath} header={header} sidebar={sidebar} footer={footer}>
      {children}
    </OrizPageFrame>
  );
}
