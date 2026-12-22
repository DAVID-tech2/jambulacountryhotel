import React, { useEffect, useState } from 'react';
import { Menu, X, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useData } from '../context/DataContext';
import { sanitizePhoneForLink } from '../lib/utils';

interface NavbarProps {
  onBookNow: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Rooms & Suites', href: '#rooms' },
  { label: 'Dining', href: '#dining' },
  { label: 'Events', href: '#events' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Explore Jinja', href: '#jinja' },
  { label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ onBookNow }) => {
  const { settings, currency, setCurrency } = useData();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-stone-200/80 bg-white shadow-md'
          : 'bg-gradient-to-b from-forest-950/85 via-forest-950/45 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#home" aria-label="Jambula Country Hotel Home" className="min-w-0 shrink">
          <BrandLogo light={!scrolled} />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-5 xl:gap-6 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-xs font-semibold uppercase tracking-wider transition-colors ${
                scrolled
                  ? 'text-stone-700 hover:text-forest-900'
                  : 'text-white/95 hover:text-gold-300'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setCurrency(currency === 'UGX' ? 'USD' : 'UGX')}
            className={`hidden rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wider transition-colors sm:inline-flex ${
              scrolled
                ? 'border-forest-800/20 text-forest-900 hover:bg-forest-50'
                : 'border-white/35 text-white hover:bg-white/15'
            }`}
            title="Switch currency display"
          >
            {currency}
          </button>

          <button
            type="button"
            onClick={onBookNow}
            className="rounded-full bg-gold-500 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-forest-950 shadow-md transition hover:bg-gold-400 active:scale-[0.98] sm:px-5 sm:py-2.5 sm:text-xs"
          >
            Book Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-sm transition lg:hidden ${
              scrolled
                ? 'border-forest-900/25 bg-forest-900 text-gold-200 hover:bg-forest-800'
                : 'border-gold-300/70 bg-forest-950/75 text-white hover:bg-forest-900'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 pb-6 pt-3 shadow-xl lg:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-forest-50 hover:text-forest-900"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3 border-t border-stone-100 pt-4">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-medium text-stone-500">Display Currency</span>
              <button
                type="button"
                onClick={() => setCurrency(currency === 'UGX' ? 'USD' : 'UGX')}
                className="rounded-full border border-forest-900/20 px-3 py-1 text-xs font-bold text-forest-900"
              >
                {currency} (tap to toggle)
              </button>
            </div>
            <div className="flex flex-wrap gap-2 px-2 text-xs text-forest-900">
              <a
                href={`tel:${sanitizePhoneForLink(settings.phonePrimary)}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5 font-semibold"
              >
                <Phone className="h-3.5 w-3.5" />
                {settings.phonePrimary}
              </a>
              <a
                href={`tel:${sanitizePhoneForLink(settings.phoneSecondary)}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5 font-semibold"
              >
                <Phone className="h-3.5 w-3.5" />
                {settings.phoneSecondary}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
