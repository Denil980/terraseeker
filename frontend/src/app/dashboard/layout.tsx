import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Travel Dashboard | TerraSeeker',
  description: 'Manage your saved itineraries, view ryokan and flight bookings, and track explorer XP.',
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
