import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Clock,
  BedDouble,
  Users,
  Maximize2,
  CheckCircle2,
  Bell,
  X,
  Wifi,
  Coffee,
  Waves,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatMoney } from '../lib/utils';
import type { Room } from '../types';

interface RoomsSectionProps {
  onBookRoom: (room: Room) => void;
}

export const RoomsSection: React.FC<RoomsSectionProps> = () => {
  const { rooms, currency, setCurrency, settings, addMessage } = useData();
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [waitlistRoom, setWaitlistRoom] = useState<string>('Any Room');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addMessage({
      type: 'contact',
      name: guestName,
      phone: guestPhone,
      email: guestEmail,
      details: `PRIORITY ROOM WAITLIST — Interested in: ${waitlistRoom}. Notes: ${notes || 'Notify me as soon as rooms open.'}`,
    });
    setSubmitted(true);
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    setNotes('');
    setTimeout(() => setSubmitted(false), 6000);
  };

  return (
    <section id="rooms" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-800">
              <Sparkles className="h-3.5 w-3.5 text-gold-600" />
              Opening Very Soon · Finishing Touches
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-forest-900 sm:text-5xl">
              Rooms & Suites — Coming Soon
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-stone-600 sm:text-base">
              Our brand-new accommodation building is currently completing final finishing touches. Very soon, Jambula Country Hotel will welcome overnight guests in comfort and serenity.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-stone-200 bg-cream-50 p-1">
            {(['UGX', 'USD'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  currency === curr
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'text-stone-600 hover:text-forest-900'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>

        {/* Open Now Highlight Strip */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold-200 bg-forest-900 px-6 py-5 text-white shadow-card sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/20 text-gold-300">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-serif text-xl font-bold text-white">
                Good News — Our Grounds Are Open Today!
              </p>
              <p className="mt-0.5 text-xs text-cream-100/85 sm:text-sm">
                Enjoy our <strong>Swimming Pool</strong>, <strong>Restaurant & Bar</strong>, <strong>Lush Gardens</strong>, and <strong>Events Space</strong> right now while our guest rooms put on the final touches.
              </p>
            </div>
          </div>
          <a
            href="#waitlist"
            className="shrink-0 rounded-full bg-gold-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-forest-950 transition hover:bg-gold-400"
          >
            Join Room Waitlist
          </a>
        </div>

        {/* Preview Room Cards */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
          {rooms.map((room) => (
            <motion.article
              key={room.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/80 bg-cream-50/50 shadow-sm transition hover:border-gold-300 hover:shadow-luxury"
            >
              <div className="relative h-60 overflow-hidden bg-stone-200">
                <img
                  src={room.images[0] || '/images/hero-2.webp'}
                  alt={`${room.name} preview`}
                  className="h-full w-full object-cover brightness-[0.88] transition duration-500 group-hover:scale-105 group-hover:brightness-95"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/20 to-transparent" />

                <span className="absolute left-4 top-4 rounded-full bg-forest-900/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-200 backdrop-blur-sm">
                  {room.category}
                </span>

                <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-forest-950 shadow">
                  <Clock className="h-3 w-3" />
                  Coming Soon
                </span>

                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-gold-200">
                      Expected Opening Rate
                    </span>
                    <div className="font-serif text-2xl font-bold leading-none">
                      {formatMoney(room.priceUgx, currency, settings.usdRate)}
                      <span className="font-sans text-xs font-medium text-white/85"> / night</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-serif text-2xl font-bold text-forest-900">{room.name}</h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-medium text-stone-500">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-gold-600" />
                    Up to {room.maxGuests} Guests
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5 text-gold-600" />
                    {room.bedType}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Maximize2 className="h-3.5 w-3.5 text-gold-600" />
                    {room.sizeSqm} m²
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-stone-600">{room.description}</p>

                {/* Progress indicator */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-forest-900">
                    <span>Building Completion Progress</span>
                    <span className="text-gold-700">Final Finishing</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
                    <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-forest-800 to-gold-500" />
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(room)}
                    className="flex-1 rounded-xl border border-forest-900/20 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-forest-900 transition hover:bg-forest-50"
                  >
                    Preview Details
                  </button>
                  <a
                    href="#waitlist"
                    onClick={() => setWaitlistRoom(room.name)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-forest-800"
                  >
                    <Bell className="h-3.5 w-3.5 text-gold-300" />
                    Notify Me
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Priority Waitlist Form */}
        <div
          id="waitlist"
          className="mt-14 scroll-mt-24 overflow-hidden rounded-3xl border border-gold-200 bg-cream-50 p-6 shadow-sm sm:p-10"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-900 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold-200">
                <Bell className="h-3 w-3" />
                First Access Offer
              </span>
              <h3 className="mt-3 font-serif text-3xl font-bold text-forest-900">
                Be the First to Stay
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Leave your name and phone number and our team will contact you first on WhatsApp or call as soon as our new rooms open — with special launch discounts for early guests.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-forest-900">
                <span className="inline-flex items-center gap-1"><Wifi className="h-3.5 w-3.5 text-gold-600" /> Free Wi-Fi</span>
                <span className="inline-flex items-center gap-1"><Coffee className="h-3.5 w-3.5 text-gold-600" /> Breakfast</span>
                <span className="inline-flex items-center gap-1"><Waves className="h-3.5 w-3.5 text-gold-600" /> Pool Access</span>
              </div>
            </div>

            <form
              onSubmit={handleWaitlistSubmit}
              className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7"
            >
              {submitted && (
                <div className="sm:col-span-2 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  You’re on the priority list! We’ll notify you as soon as our rooms open.
                </div>
              )}
              <input
                type="text"
                required
                placeholder="Your Full Name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <input
                type="tel"
                required
                placeholder="Phone / WhatsApp Number"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <select
                value={waitlistRoom}
                onChange={(e) => setWaitlistRoom(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
              >
                <option value="Any Room">Any Room Type</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Planned travel month or notes (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="sm:col-span-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <button
                type="submit"
                className="sm:col-span-2 rounded-xl bg-forest-900 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-forest-800"
              >
                Notify Me When Rooms Open
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {selectedRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedRoom(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            >
              <div className="relative h-60">
                <img
                  src={selectedRoom.images[0] || '/images/hero-2.webp'}
                  alt={selectedRoom.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-forest-950">
                  Coming Soon
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedRoom(null)}
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-forest-900 shadow hover:bg-white"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-6 sm:p-8">
                <h3 className="font-serif text-3xl font-bold text-forest-900">{selectedRoom.name}</h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest text-gold-600">
                  Expected Rate: {formatMoney(selectedRoom.priceUgx, currency, settings.usdRate)} / night
                </p>
                <p className="mt-4 text-sm leading-relaxed text-stone-600">
                  {selectedRoom.description}
                </p>
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-900">
                  This room category is in the final stages of building completion. Join the priority waitlist to reserve first when doors open!
                </p>
                <div className="mt-6 flex gap-3">
                  <a
                    href="#waitlist"
                    onClick={() => {
                      setWaitlistRoom(selectedRoom.name);
                      setSelectedRoom(null);
                    }}
                    className="flex-1 rounded-xl bg-forest-900 px-6 py-3 text-center text-sm font-bold text-white hover:bg-forest-800"
                  >
                    Join Priority Waitlist
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(null)}
                    className="rounded-xl border border-stone-200 px-6 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
