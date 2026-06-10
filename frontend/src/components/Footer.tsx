import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-primary text-white py-16 px-6 md:px-12 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <Link href="/" className="font-display text-2xl font-bold mb-4 block text-white">
            TerraSeeker
          </Link>
          <p className="text-on-primary-container max-w-sm mb-6 text-sm">
            The world's first AI-native exploration platform for professional travelers and modern nomads.
          </p>
          <div className="flex gap-4">
            <span className="material-symbols-outlined cursor-pointer hover:text-secondary-container transition-colors">public</span>
            <span className="material-symbols-outlined cursor-pointer hover:text-secondary-container transition-colors">rss_feed</span>
            <span className="material-symbols-outlined cursor-pointer hover:text-secondary-container transition-colors">alternate_email</span>
          </div>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest mb-4 font-semibold text-secondary-container">Platform</h4>
          <ul className="space-y-2 text-sm text-on-primary-container">
            <li><Link href="/plan" className="hover:text-white transition-colors">AI Planner</Link></li>
            <li><Link href="/map" className="hover:text-white transition-colors">World Map</Link></li>
            <li><Link href="/community" className="hover:text-white transition-colors">Community Hub</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest mb-4 font-semibold text-secondary-container">Company</h4>
          <ul className="space-y-2 text-sm text-on-primary-container">
            <li className="hover:text-white cursor-pointer transition-colors">About Discovery</li>
            <li className="hover:text-white cursor-pointer transition-colors">Sustainability</li>
            <li className="hover:text-white cursor-pointer transition-colors">Privacy Protocol</li>
          </ul>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-outline-variant/10 text-center text-xs text-on-primary-container/50">
        © 2026 TerraSeeker AI Technologies. All Rights Reserved. Co-engineered for the modern frontier.
      </div>
    </footer>
  );
}
