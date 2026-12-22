import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, BedDouble, ChevronRight, MapPin } from 'lucide-react';
import { useData } from '../context/DataContext';
import type { BookingDraft } from '../types';

interface HeroProps {
  onCheckAvailability: (draft: BookingDraft) => void;
}

export const Hero: React.FC<HeroProps> = ({ onCheckAvailability }) => {
  const { settings, rooms } = useData();
  const slides = settings.heroSlides.length > 0 ? settings.heroSlides : ['/images/hero-2.webp'];
  const [activeIndex, setActiveIndex] = useState(0);

  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86400000);
  const toISO = (d: Date) => d.toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(toISO(today));
  const [checkOut, setCheckOut] = useState(toISO(tomorrow));
  const [guests, setGuests] = useState(2);
  const [roomId, setRoomId] = useState(rooms[0]?.id || '');

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCheckAvailability({ roomId: roomId || rooms[0]?.id, checkIn, checkOut, guests });
  };

  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-forest-950">
      {/* Background slider — crisp, vibrant, auto-scrolls every 3 seconds */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slides[activeIndex]}
          initial={{ opacity: 0.4, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.35 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${slides[activeIndex]}')` }}
        />
      </AnimatePresence>

      {/* Light contrast overlay so photos stay vivid and NOT faded */}
      <div className="absolute inset-0 bg-gradient-to-b from-forest-950/55 via-black/25 to-forest-950/75" />

      {/* Center Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 pb-10 pt-28 text-center sm:px-6 sm:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-300/40 bg-forest-900/55 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-200 backdrop-blur-sm"
        >
          <MapPin className="h-3.5 w-3.5 text-gold-400" />
          {settings.address} · {settings.tagline}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-serif text-4xl font-bold leading-[1.1] tracking-tight text-white drop-shadow-md sm:text-6xl lg:text-7xl"
        >
          {settings.heroTitle}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-5 max-w-2xl text-base leading-relaxed text-cream-100/95 sm:text-lg"
        >
          {settings.heroSubtitle}
        </motion.p>

        {/* Slide dots */}
        <div className="mt-8 flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Show hero image ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex ? 'w-8 bg-gold-400' : 'w-2 bg-white/45 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Embedded Quick Booking Search Bar */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6 sm:pb-12">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-white/15 bg-white/95 p-4 shadow-luxury backdrop-blur-md sm:grid-cols-2 lg:grid-cols-5 lg:items-end lg:gap-4 lg:p-5"
        >
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest-900">
              <Calendar className="h-3.5 w-3.5 text-gold-600" />
              Check-In
            </label>
            <input
              type="date"
              value={checkIn}
              min={toISO(today)}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full truncate rounded-xl border border-stone-200 bg-cream-50 px-3 py-2.5 text-sm font-medium text-stone-800 outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest-900">
              <Calendar className="h-3.5 w-3.5 text-gold-600" />
              Check-Out
            </label>
            <input
              type="date"
              value={checkOut}
              min={checkIn}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full truncate rounded-xl border border-stone-200 bg-cream-50 px-3 py-2.5 text-sm font-medium text-stone-800 outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest-900">
              <Users className="h-3.5 w-3.5 text-gold-600" />
              Guests
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full truncate rounded-xl border border-stone-200 bg-cream-50 px-3 py-2.5 text-sm font-medium text-stone-800 outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest-900">
              <BedDouble className="h-3.5 w-3.5 text-gold-600" />
              Room Type
            </label>
            <select
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full truncate rounded-xl border border-stone-200 bg-cream-50 px-3 py-2.5 text-sm font-medium text-stone-800 outline-none focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="flex h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-forest-900 px-5 text-sm font-bold text-white shadow-md transition hover:bg-forest-800 active:scale-[0.98] sm:col-span-2 lg:col-span-1"
          >
            Check Availability
            <ChevronRight className="h-4 w-4 text-gold-400" />
          </button>
        </form>
      </div>
    </section>
  );
};
