import React, { useState } from 'react';
import { Star, Quote, CheckCircle2 } from 'lucide-react';
import { useData } from '../context/DataContext';

export const TestimonialsSection: React.FC = () => {
  const { testimonials, addTestimonial } = useData();
  const approved = testimonials.filter((t) => t.approved);

  const [guestName, setGuestName] = useState('');
  const [origin, setOrigin] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addTestimonial({
      guestName,
      origin: origin || 'Guest',
      rating,
      comment,
      approved: false, // Moderated in Admin Panel
    });
    setSubmitted(true);
    setGuestName('');
    setOrigin('');
    setRating(5);
    setComment('');
    setTimeout(() => setSubmitted(false), 6000);
  };

  return (
    <section id="reviews" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold-600">
            Guest Stories
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest-900 sm:text-5xl">
            Testimonials & Reviews
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {approved.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between rounded-3xl border border-stone-200/80 bg-cream-50 p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-gold-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < t.rating ? 'fill-gold-500' : 'text-stone-300'}`}
                      />
                    ))}
                  </div>
                  <Quote className="h-6 w-6 text-gold-300" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-stone-700">“{t.comment}”</p>
              </div>
              <div className="mt-6 flex items-center gap-3.5 border-t border-stone-200/70 pt-4">
                {t.avatar ? (
                  <img
                    src={t.avatar}
                    alt={t.guestName}
                    className="h-12 w-12 shrink-0 rounded-full border-2 border-gold-300 object-cover shadow-sm"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-gold-300 bg-forest-900 text-sm font-bold text-gold-200">
                    {t.guestName
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-serif text-lg font-bold leading-tight text-forest-900">
                    {t.guestName}
                  </p>
                  <p className="text-xs text-stone-500">{t.origin}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit a review */}
        <div className="mx-auto mt-14 max-w-2xl rounded-3xl border border-stone-200 bg-cream-50 p-6 sm:p-8">
          <h3 className="text-center font-serif text-2xl font-bold text-forest-900">
            Share Your Experience
          </h3>
          <p className="mt-1 text-center text-xs text-stone-500">
            Reviews appear on our site once approved by our hospitality team.
          </p>

          {submitted && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Thank you for your review! It has been submitted for approval.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-forest-700"
            />
            <input
              type="text"
              placeholder="City / Country (optional)"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-forest-700"
            />
            <div className="sm:col-span-2 flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5">
              <span className="text-xs font-semibold text-stone-500">Your Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-5 w-5 transition ${
                        star <= rating ? 'fill-gold-500 text-gold-500' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Tell us what you enjoyed most about your stay..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-forest-700"
            />
            <button
              type="submit"
              className="sm:col-span-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-forest-800"
            >
              Submit Guest Review
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
