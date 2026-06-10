import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explorer Stats | TerraSeeker',
  description: 'Track your travel level, countries unlock progress, exploration score, and journey logs.',
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
