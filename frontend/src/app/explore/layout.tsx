import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explore Destinations | TerraSeeker',
  description: 'Search and filter hidden gems, adventure hubs, and cultural hotspots. Plan your next global journey with TerraSeeker.',
};

export default function ExploreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
