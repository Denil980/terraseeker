import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Trip Planner | TerraSeeker',
  description: 'Generate personalized itineraries, optimize transit times, and discover vector-routed highlights with Terra AI.',
};

export default function PlanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
