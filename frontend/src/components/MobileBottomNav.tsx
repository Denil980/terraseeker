import Link from 'next/link';

interface MobileBottomNavProps {
  activeSegment?: string;
}

export default function MobileBottomNav({ activeSegment }: MobileBottomNavProps) {
  const items = [
    { name: 'Home', icon: 'home', href: '/', segment: 'home' },
    { name: 'Map', icon: 'map', href: '/map', segment: 'map' },
    { name: 'Explore', icon: 'explore', href: '/explore', segment: 'explore', float: true },
    { name: 'Social', icon: 'public', href: '/community', segment: 'community' },
    { name: 'Profile', icon: 'person', href: '/profile', segment: 'profile' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full h-16 bg-surface/90 backdrop-blur-lg flex justify-around items-center px-4 pb-safe z-50 border-t border-outline-variant/30 shadow-[0_-10px_30px_rgba(26,54,93,0.08)]">
      {items.map((item) => {
        const isActive = activeSegment === item.segment;
        if (item.float) {
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center rounded-full px-5 py-2 scale-110 transition-all ${
                isActive
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-primary text-white shadow-md'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
            </Link>
          );
        }

        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center justify-center px-3 py-2 transition-colors ${
              isActive ? 'text-primary font-semibold' : 'text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="text-[10px] mt-0.5">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
