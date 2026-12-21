import React, { useState } from 'react';
import { Phone, Mail, MapPin, Navigation, CheckCircle2, MessageCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import { buildWhatsAppUrl, sanitizePhoneForLink } from '../lib/utils';

export const ContactSection: React.FC = () => {
  const { settings, addMessage } = useData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addMessage({
      type: 'contact',
      name,
      phone,
      email,
      details: message,
    });
    setSent(true);
    setName('');
    setPhone('');
    setEmail('');
    setMessage('');
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <section id="contact" className="bg-cream-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold-600">
            Find Us in Jinja
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest-900 sm:text-5xl">
            Location & Contact
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Info + Map */}
          <div className="space-y-6 lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-900">
                  <Phone className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-stone-400">
                  Call Reception
                </p>
                <a
                  href={`tel:${sanitizePhoneForLink(settings.phonePrimary)}`}
                  className="mt-1 block text-base font-bold text-forest-900 hover:text-gold-700"
                >
                  {settings.phonePrimary}
                </a>
                <a
                  href={`tel:${sanitizePhoneForLink(settings.phoneSecondary)}`}
                  className="block text-sm font-semibold text-stone-600 hover:text-forest-900"
                >
                  {settings.phoneSecondary}
                </a>
              </div>

              <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-900">
                  <Mail className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-stone-400">
                  Email Us
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-1 block break-all text-sm font-bold text-forest-900 hover:text-gold-700"
                >
                  {settings.email}
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    'Hello Jambula Country Hotel! I would like to make an inquiry.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
              <iframe
                title="Jambula Country Hotel Map — Jinja, Uganda"
                src={settings.mapsEmbedUrl}
                className="h-64 w-full border-0 sm:h-72"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-forest-900">
                  <MapPin className="h-4 w-4 text-gold-600" />
                  {settings.address}
                </div>
                <a
                  href={settings.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-forest-800"
                >
                  <Navigation className="h-3.5 w-3.5 text-gold-300" />
                  Get Directions
                </a>
              </div>
            </div>
          </div>

          {/* Direct Inquiry Form */}
          <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
            <h3 className="font-serif text-3xl font-bold text-forest-900">Send Us a Message</h3>
            <p className="mt-1 text-sm text-stone-500">
              Questions about rooms, pool day passes, airport transfers, or group stays? Write to us.
            </p>

            {sent && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Message received! Our reception team will reply promptly.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
                />
              </div>
              <input
                type="email"
                placeholder="Email Address (optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <textarea
                rows={5}
                required
                placeholder="How can we help make your visit memorable?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-cream-50 px-4 py-3 text-sm outline-none focus:border-forest-700"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-forest-900 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-forest-800"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
