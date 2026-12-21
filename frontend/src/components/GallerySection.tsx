import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Expand } from 'lucide-react';
import { useData } from '../context/DataContext';
import type { GalleryItem } from '../types';

const FILTERS = ['All', 'Grounds', 'Rooms', 'Dining', 'Events'] as const;

export const GallerySection: React.FC = () => {
  const { gallery } = useData();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const items = filter === 'All' ? gallery : gallery.filter((g) => g.category === filter);

  return (
    <section id="gallery" className="bg-cream-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold-600">
            Visual Tour
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest-900 sm:text-5xl">
            Gallery
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-stone-600">
            Take a closer look at our crystal-blue pool, serene gardens, welcoming rooms, and vibrant events.
          </p>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                filter === f
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'border border-stone-200 bg-white text-stone-600 hover:border-forest-700 hover:text-forest-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Masonry-style grid */}
        <div className="mt-10 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
          {items.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setLightbox(item)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl bg-stone-200 text-left shadow-sm"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-forest-950/80 via-transparent to-transparent p-4 opacity-0 transition group-hover:opacity-100">
                <div className="flex items-end justify-between text-white">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gold-300">
                      {item.category}
                    </span>
                    <p className="font-serif text-lg font-bold leading-tight">{item.title}</p>
                  </div>
                  <Expand className="h-4 w-4 shrink-0 text-gold-300" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="max-h-[85vh] max-w-4xl text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={lightbox.image}
                alt={lightbox.title}
                className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl"
              />
              <p className="mt-3 font-serif text-xl font-bold text-white">{lightbox.title}</p>
              <p className="text-xs uppercase tracking-widest text-gold-300">{lightbox.category}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
