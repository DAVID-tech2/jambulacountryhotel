import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Wifi,
  Car,
  UtensilsCrossed,
  Trees,
  Presentation,
  Phone,
  Waves,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { sanitizePhoneForLink } from '../lib/utils';

const HIGHLIGHTS = [
  { icon: Clock, title: '24/7 Reception', desc: 'Warm, attentive assistance day and night.' },
  { icon: Wifi, title: 'Free Wi-Fi', desc: 'Stay connected across rooms and lawns.' },
  { icon: Car, title: 'Ample Parking', desc: 'Spacious, secure on-site guest parking.' },
  { icon: UtensilsCrossed, title: 'Fine Dining', desc: 'Fresh Ugandan & continental dishes daily.' },
  { icon: Trees, title: 'Lush Gardens', desc: 'Manicured tropical lawns to unwind in.' },
  { icon: Presentation, title: 'Conference Facilities', desc: 'Serene venues for retreats & events.' },
];

export const AboutSection: React.FC = () => {
  const { settings } = useData();

  return (
    <section id="about" className="relative bg-cream-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Story Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold-600">
              About Jambula Country Hotel
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-forest-900 sm:text-5xl">
              {settings.aboutHeading}
            </h2>
            <div className="mt-4 h-1 w-20 rounded-full bg-gold-500" />
            <p className="mt-6 text-base leading-relaxed text-stone-600">
              {settings.aboutBody}
            </p>
            <p className="mt-4 text-base leading-relaxed text-stone-600">
              {settings.aboutBodySecondary}
            </p>

            {/* Quick services pill row */}
            <div className="mt-6 flex flex-wrap gap-2">
              {['Swimming', 'Restaurant', 'Gardens', 'Accommodation'].map((svc) => (
                <span
                  key={svc}
                  className="inline-flex items-center gap-1.5 rounded-full border border-forest-800/15 bg-forest-50 px-3.5 py-1.5 text-xs font-semibold text-forest-900"
                >
                  <Waves className="h-3.5 w-3.5 text-gold-600" />
                  {svc}
                </span>
              ))}
            </div>

            {/* Direct call CTA */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={`tel:${sanitizePhoneForLink(settings.phonePrimary)}`}
                className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-forest-800"
              >
                <Phone className="h-4 w-4 text-gold-400" />
                Call {settings.phonePrimary}
              </a>
              <a
                href={`tel:${sanitizePhoneForLink(settings.phoneSecondary)}`}
                className="text-sm font-semibold text-forest-900 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-forest-700"
              >
                or {settings.phoneSecondary}
              </a>
            </div>
          </motion.div>

          {/* Right Official Banner + Real Photo Collage */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="space-y-4 lg:col-span-6"
          >
            <div className="overflow-hidden rounded-3xl border border-gold-200 bg-white p-2 shadow-luxury">
              <img
                src={settings.featuredBannerImage}
                alt="Jambula Country Hotel — Reconnect. Refresh. Relax. Services: Swimming, Restaurant, Gardens, Accommodation"
                className="w-full rounded-2xl object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-2xl shadow-card">
                <img
                  src="/images/new/u42.webp"
                  alt="Lush sunlit tropical gardens at Jambula Country Hotel"
                  className="h-40 w-full object-cover transition duration-500 hover:scale-105 sm:h-48"
                />
              </div>
              <div className="overflow-hidden rounded-2xl shadow-card">
                <img
                  src="/images/new/u41.webp"
                  alt="Palm-lined swimming pool at Jambula Country Hotel"
                  className="h-40 w-full object-cover transition duration-500 hover:scale-105 sm:h-48"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* 6 Hospitality Highlights Grid */}
        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="group flex items-start gap-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-card"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-900 transition group-hover:bg-forest-900 group-hover:text-gold-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-forest-900">{item.title}</h3>
                  <p className="mt-1 text-sm text-stone-600">{item.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
