import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explorer Map | TerraSeeker',
  description: 'Track your global travels, view geographic heatmaps, and discover local secret pins on the interactive map.',
};

export default function MapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
