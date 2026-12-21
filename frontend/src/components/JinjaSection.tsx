import React from 'react';
import { motion } from 'framer-motion';
import { Compass, MapPin } from 'lucide-react';
import { JINJA_ATTRACTIONS } from '../data/defaultData';

export const JinjaSection: React.FC = () => {
  return (
    <section id="jinja" className="bg-forest-950 py-20 text-white sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.26em] text-gold-300">
              <Compass className="h-3.5 w-3.5" />
              East Africa’s Adventure Capital
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-5xl">
              Explore Jinja
            </h2>
            <p className="mt-2 max-w-xl text-sm text-cream-100/80 sm:text-base">
              Make Jambula Country Hotel your tranquil base while discovering the iconic wonders along the River Nile.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {JINJA_ATTRACTIONS.map((spot, idx) => (
            <motion.div
              key={spot.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group overflow-hidden rounded-3xl border border-white/10 bg-forest-900/70 backdrop-blur-sm transition hover:border-gold-400/50"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={spot.image}
                  alt={spot.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/20 to-transparent" />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-gold-500/90 px-2.5 py-1 text-[11px] font-bold text-forest-950">
                  <MapPin className="h-3 w-3" />
                  {spot.distance}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-serif text-2xl font-bold text-white">{spot.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-cream-100/80 sm:text-sm">
                  {spot.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
