import React, { useState } from 'react';
import {
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  Waves,
  UtensilsCrossed,
  BedDouble,
  CalendarDays,
  ArrowRight,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useData } from '../context/DataContext';
import { sanitizePhoneForLink } from '../lib/utils';

interface NavbarProps {
  onBookNow: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Rooms', href: '#rooms' },
  { label: 'Dining', href: '#dining' },
  { label: 'Events', href: '#events' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Explore Jinja', href: '#jinja' },
  { label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ onBookNow }) => {
  const { settings, currency, setCurrency } = useData();
  const [activeHref, setActiveHref] = useState('#home');
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {/* 1. Top Gold Utility Bar (adapted from user's reference screenshot) */}
      <div className="bg-[#eab93f] text-[#052e23] shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[11px] font-semibold sm:px-6 lg:text-xs">
          {/* Left Quick Links */}
          <div className="hidden items-center gap-5 md:flex">
            <a href="#gallery" className="inline-flex items-center gap-1.5 transition hover:opacity-75">
              <Waves className="h-3.5 w-3.5" />
              Swimming Pool
            </a>
            <a href="#dining" className="inline-flex items-center gap-1.5 transition hover:opacity-75">
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Restaurant
            </a>
            <a href="#rooms" className="inline-flex items-center gap-1.5 transition hover:opacity-75">
              <BedDouble className="h-3.5 w-3.5" />
              Rooms (Soon)
            </a>
            <a href="#events" className="inline-flex items-center gap-1.5 transition hover:opacity-75">
              <CalendarDays className="h-3.5 w-3.5" />
              Events
            </a>
          </div>

          {/* Right Location, Phone & Email */}
          <div className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-0.5 md:w-auto md:justify-end md:gap-5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <MapPin className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
              {settings.address}
            </span>
            <a
              href={`tel:${sanitizePhoneForLink(settings.phonePrimary)}`}
              className="inline-flex items-center gap-1 whitespace-nowrap hover:underline"
            >
              <Phone className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
              {settings.phonePrimary} | {settings.phoneSecondary}
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="hidden items-center gap-1.5 hover:underline lg:inline-flex"
            >
              <Mail className="h-3.5 w-3.5" />
              {settings.email}
            </a>
          </div>
        </div>
      </div>

      {/* 2. Floating Pill Navigation Bar (deep forest-green border + subtle gold accent) */}
      <div className="mx-auto mt-3 max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="relative rounded-full bg-gradient-to-r from-[#052e23] via-[#eab93f] to-[#052e23] p-[2px] shadow-luxury">
          <div className="flex items-center justify-between gap-3 rounded-full bg-white px-4 py-2 sm:px-6">
            {/* Logo + vertical gold divider */}
            <a
              href="#home"
              onClick={() => setActiveHref('#home')}
              className="flex shrink-0 items-center gap-3"
              aria-label="Jambula Country Hotel Home"
            >
              <BrandLogo />
              <span className="hidden h-8 w-[1.5px] bg-[#eab93f]/80 xl:block" />
            </a>

            {/* Desktop Nav Links */}
            <nav className="hidden items-center gap-1 xl:gap-2 lg:flex" aria-label="Main navigation">
              {NAV_LINKS.map((link) => {
                const isActive = activeHref === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setActiveHref(link.href)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      isActive
                        ? 'bg-[#052e23] text-white shadow-sm'
                        : 'text-[#052e23] hover:bg-forest-50'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrency(currency === 'UGX' ? 'USD' : 'UGX')}
                className="hidden h-9 items-center justify-center rounded-full border border-stone-200 bg-cream-50 px-3 text-[11px] font-bold text-[#052e23] transition hover:border-[#eab93f] sm:inline-flex"
                title="Switch currency"
              >
                {currency}
              </button>

              <button
                type="button"
                onClick={onBookNow}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f2be35] px-4 py-2 text-xs font-bold text-[#052e23] shadow-sm transition hover:bg-[#e5af25] active:scale-[0.98] sm:px-5 sm:py-2.5"
              >
                Book Now
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 text-[#052e23] lg:hidden"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="mx-3 mt-2 rounded-3xl border border-[#eab93f]/50 bg-white p-4 shadow-2xl lg:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActiveHref(link.href);
                  setMobileOpen(false);
                }}
                className={`rounded-xl px-4 py-2.5 text-sm font-bold ${
                  activeHref === link.href
                    ? 'bg-[#052e23] text-white'
                    : 'text-[#052e23] hover:bg-forest-50'
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 px-2">
            <span className="text-xs font-semibold text-stone-500">Currency</span>
            <button
              type="button"
              onClick={() => setCurrency(currency === 'UGX' ? 'USD' : 'UGX')}
              className="rounded-full border border-[#052e23]/20 px-3 py-1 text-xs font-bold text-[#052e23]"
            >
              {currency} (tap to toggle)
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
