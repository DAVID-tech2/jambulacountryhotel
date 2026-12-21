import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UtensilsCrossed, CheckCircle2, Clock } from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatMoney } from '../lib/utils';

const CATEGORIES = ['All', 'Breakfast', 'Main Dishes', 'Grill', 'Drinks'] as const;

export const DiningSection: React.FC = () => {
  const { menu, currency, settings, addMessage } = useData();
  const [activeCat, setActiveCat] = useState<(typeof CATEGORIES)[number]>('All');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const filtered = activeCat === 'All' ? menu : menu.filter((m) => m.category === activeCat);

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    await addMessage({
      type: 'dining',
      name: guestName,
      phone: guestPhone,
      email: '',
      details: `Table reservation for ${partySize} guests on ${dateTime}. Notes: ${notes || 'None'}`,
    });
    setSubmitted(true);
    setGuestName('');
    setGuestPhone('');
    setDateTime('');
    setNotes('');
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <section id="dining" className="bg-cream-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold-600">
            Restaurant & Dining
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest-900 sm:text-5xl">
            Fresh Flavours of Uganda
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">
            From sunrise breakfasts and charcoal-grilled Lake Victoria tilapia to refreshing poolside coolers, every dish is prepared to order.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-forest-900 shadow-sm">
            <Clock className="h-3.5 w-3.5 text-gold-600" />
            Open Daily: 6:30 AM – 10:30 PM
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition ${
                activeCat === cat
                  ? 'bg-forest-900 text-white shadow-md'
                  : 'border border-stone-200 bg-white text-stone-600 hover:border-forest-700 hover:text-forest-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Digital Menu Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              className="flex gap-4 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm transition hover:border-gold-300 hover:shadow-card"
            >
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
                />
              )}
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-xl font-bold leading-snug text-forest-900">
                      {item.name}
                    </h3>
                    <span className="shrink-0 text-sm font-bold text-gold-700">
                      {formatMoney(item.priceUgx, currency, settings.usdRate)}
                    </span>
                  </div>
                  <span className="mt-0.5 inline-block text-[10px] font-bold uppercase tracking-widest text-stone-400">
                    {item.category}
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
                    {item.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Table Reservation Request Form */}
        <div className="mt-14 overflow-hidden rounded-3xl bg-forest-900 text-white shadow-luxury">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gold-500/20 text-gold-300">
                <UtensilsCrossed className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-serif text-3xl font-bold">Reserve a Table</h3>
              <p className="mt-3 text-sm leading-relaxed text-cream-100/85">
                Planning a family lunch, romantic garden dinner, or poolside celebration? Reserve your table ahead and our kitchen will have everything ready.
              </p>
              <p className="mt-4 text-xs text-gold-300">
                Direct dining desk: {settings.phonePrimary} | {settings.phoneSecondary}
              </p>
            </div>

            <form
              onSubmit={handleReserve}
              className="grid grid-cols-1 gap-4 bg-white p-8 text-stone-800 sm:grid-cols-2 sm:p-10 lg:col-span-7"
            >
              {submitted && (
                <div className="sm:col-span-2 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Table reservation request sent! Our team will confirm shortly.
                </div>
              )}
              <input
                type="text"
                required
                placeholder="Your Full Name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number (e.g. 0754...)"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <input
                type="datetime-local"
                required
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <select
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
              >
                {['1', '2', '3', '4', '5', '6', '8', '10+'].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === '1' ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                placeholder="Special requests (poolside table, dietary notes, celebration...)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="sm:col-span-2 rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <button
                type="submit"
                className="sm:col-span-2 rounded-xl bg-forest-900 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-forest-800"
              >
                Request Table Reservation
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
