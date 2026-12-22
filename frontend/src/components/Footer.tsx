import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Lock, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useData } from '../context/DataContext';
import { sanitizePhoneForLink } from '../lib/utils';

export const Footer: React.FC = () => {
  const { settings, addMessage } = useData();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await addMessage({
      type: 'newsletter',
      name: 'Newsletter Subscriber',
      email: email.trim(),
      phone: '',
      details: `Subscribed to Jambula Country Hotel offers & updates.`,
    });
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  return (
    <footer className="bg-forest-950 text-cream-100">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <BrandLogo light />
            <p className="mt-4 text-sm leading-relaxed text-cream-100/75">
              {settings.tagline}. Serene country hospitality, crystal-blue swimming pool, dining, gardens, and events in Jinja, Uganda.
            </p>
            <div className="mt-5 flex gap-3 text-xs font-semibold">
              <a
                href={settings.socialFacebook}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/15 px-3 py-1.5 hover:border-gold-400 hover:text-gold-300"
              >
                Facebook
              </a>
              <a
                href={settings.socialInstagram}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/15 px-3 py-1.5 hover:border-gold-400 hover:text-gold-300"
              >
                Instagram
              </a>
              <a
                href={settings.socialTiktok}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 hover:border-gold-400 hover:text-gold-300"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2 6.34 6.34 0 0 0 9.49 21.5a6.34 6.34 0 0 0 6.34-6.34V8.76a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.01-.19Z" />
                </svg>
                TikTok
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-xl font-bold text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-100/80">
              <li><a href="#about" className="hover:text-gold-300">About Us</a></li>
              <li><a href="#rooms" className="hover:text-gold-300">Rooms & Suites</a></li>
              <li><a href="#dining" className="hover:text-gold-300">Dining & Menu</a></li>
              <li><a href="#events" className="hover:text-gold-300">Conferences & Weddings</a></li>
              <li><a href="#gallery" className="hover:text-gold-300">Gallery</a></li>
              <li><a href="#jinja" className="hover:text-gold-300">Explore Jinja</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-xl font-bold text-white">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-cream-100/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <div className="flex flex-col">
                  <a href={`tel:${sanitizePhoneForLink(settings.phonePrimary)}`} className="hover:text-gold-300">
                    {settings.phonePrimary}
                  </a>
                  <a href={`tel:${sanitizePhoneForLink(settings.phoneSecondary)}`} className="hover:text-gold-300">
                    {settings.phoneSecondary}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a href={`mailto:${settings.email}`} className="break-all hover:text-gold-300">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-serif text-xl font-bold text-white">Special Offers</h4>
            <p className="mt-4 text-sm text-cream-100/75">
              Subscribe for seasonal staycation rates, poolside events, and Jinja getaway updates.
            </p>
            {subscribed ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-900/60 p-3 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Subscribed! Thank you.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5">
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border border-white/15 bg-forest-900 px-4 py-2.5 text-sm text-white placeholder-cream-100/50 outline-none focus:border-gold-400"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-forest-950 transition hover:bg-gold-400"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-3 border-t border-white/10 pt-6 pb-8 text-xs text-cream-100/60 sm:flex-row sm:justify-between sm:pr-24 sm:pb-2">
          <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-3">
            <p>© {new Date().getFullYear()} {settings.hotelName}. All rights reserved.</p>
            <span className="hidden text-white/25 sm:inline">|</span>
            <p className="font-medium text-gold-300/90">Developed By Aklon</p>
          </div>
          <Link
            to="/admin"
            className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-cream-100/75 transition hover:border-gold-400 hover:text-gold-300"
          >
            <Lock className="h-3 w-3" />
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
};
