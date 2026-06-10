import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nomad Community | TerraSeeker',
  description: 'Read travel logs, view recent destination photography, and connect with global nomads.',
};

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
