import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { useData } from '../context/DataContext';

export const EventsSection: React.FC = () => {
  const { events, addMessage } = useData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState('Poolside Garden Wedding');
  const [eventDate, setEventDate] = useState('');
  const [guests, setGuests] = useState('');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addMessage({
      type: 'event',
      name,
      phone,
      email,
      details: `${eventType} | Date: ${eventDate || 'TBD'} | Guests: ${guests || 'TBD'} | ${details}`,
    });
    setSent(true);
    setName('');
    setPhone('');
    setEmail('');
    setEventDate('');
    setGuests('');
    setDetails('');
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <section id="events" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold-600">
            Gatherings & Celebrations
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest-900 sm:text-5xl">
            Conferences, Weddings & Events
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">
            Bring people together amidst lush tropical lawns, executive facilities, and illuminated poolside ambiance.
          </p>
        </div>

        {/* Event Package Cards */}
        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {events.map((evt) => (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              className="flex flex-col overflow-hidden rounded-3xl border border-stone-200/80 bg-cream-50 shadow-sm transition hover:border-gold-300 hover:shadow-luxury"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={evt.image}
                  alt={evt.title}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-forest-900/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-200">
                  {evt.type}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-serif text-2xl font-bold text-forest-900">{evt.title}</h3>
                <div className="mt-2 flex items-center justify-between text-xs font-semibold text-gold-700">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {evt.capacity}
                  </span>
                  <span>{evt.priceLabel}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{evt.description}</p>
                <ul className="mt-4 space-y-2 text-xs text-stone-700">
                  {evt.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Event Quote Form */}
        <div className="mt-14 rounded-3xl border border-gold-200/80 bg-cream-50 p-6 shadow-sm sm:p-10">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-900 text-gold-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-bold text-forest-900 sm:text-3xl">
                Request an Event Quote
              </h3>
              <p className="text-xs text-stone-500 sm:text-sm">
                Tell us about your upcoming wedding, workshop, or private celebration.
              </p>
            </div>
          </div>

          {sent && (
            <div className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Thank you! Our events coordinator will reach out with a tailored quote.
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Full Name / Organization"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
            />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
            />
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
            >
              <option>Poolside Garden Wedding</option>
              <option>Corporate Conference / Workshop</option>
              <option>Team Retreat</option>
              <option>Birthday / Private Celebration</option>
            </select>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
            />
            <input
              type="number"
              min="5"
              placeholder="Estimated Guest Count"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
            />
            <textarea
              rows={3}
              placeholder="Tell us about your event setup, catering, or accommodation needs..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="sm:col-span-2 lg:col-span-3 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest-700"
            />
            <button
              type="submit"
              className="sm:col-span-2 lg:col-span-3 rounded-xl bg-forest-900 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-forest-800"
            >
              Submit Event Inquiry
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
