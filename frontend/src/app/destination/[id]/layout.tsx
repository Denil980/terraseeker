import type { Metadata } from 'next';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const name = id ? id.charAt(0).toUpperCase() + id.slice(1) : 'Destination';
  
  return {
    title: `${name} Travel Guide | TerraSeeker`,
    description: `Discover key attractions, transit logistics, best season guidelines, and AI-optimized itineraries for ${name} on TerraSeeker.`,
  };
}

export default function DestinationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
