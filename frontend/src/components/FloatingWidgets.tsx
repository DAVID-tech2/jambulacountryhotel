import React, { useState } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import { useData } from '../context/DataContext';
import { buildWhatsAppUrl } from '../lib/utils';
import { AIReceptionistWidget } from './AIReceptionistWidget';

interface FloatingWidgetsProps {
  onOpenBooking: () => void;
}

export const FloatingWidgets: React.FC<FloatingWidgetsProps> = ({ onOpenBooking }) => {
  const { settings } = useData();
  const [chatOpen, setChatOpen] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello Jambula Country Hotel! I would like to inquire about rooms, rates, or availability.'
  );

  return (
    <>
      <AIReceptionistWidget
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        onOpenBooking={() => {
          setChatOpen(false);
          onOpenBooking();
        }}
      />

      {/* Stacked Floating Action Buttons (Bottom-Right Corner) */}
      <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3.5 sm:bottom-6 sm:right-6">
        {/* Top Button: Official Green WhatsApp */}
        <div className="group relative flex items-center">
          <span className="pointer-events-none mr-2.5 hidden rounded-full bg-forest-950/90 px-3 py-1 text-xs font-semibold text-white opacity-0 shadow-md transition group-hover:opacity-100 sm:inline-block">
            Chat on WhatsApp
          </span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with Jambula Country Hotel on WhatsApp"
            className="flex h-13 w-13 h-[52px] w-[52px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#20bd5a] active:scale-95"
          >
            <MessageCircle className="h-6 w-6 fill-white text-[#25D366]" />
          </a>
        </div>

        {/* Bottom Button (Directly Below WhatsApp): Jambula Receptionist with Pulsing Radar-Spread Animation */}
        <div className="group relative flex items-center">
          <span className="pointer-events-none mr-2.5 whitespace-nowrap rounded-full bg-[#052e23] px-3 py-1 text-xs font-semibold text-gold-200 opacity-0 shadow-lg transition group-hover:opacity-100">
            Jambula Receptionist
          </span>
          <div className="relative flex h-[54px] w-[54px] items-center justify-center">
            {!chatOpen && (
              <>
                <span className="absolute inset-0 animate-radar rounded-full bg-emerald-400/60" />
                <span className="absolute inset-0 animate-radar-delayed rounded-full bg-gold-400/50" />
              </>
            )}
            <button
              type="button"
              onClick={() => setChatOpen((v) => !v)}
              aria-label="Open Jambula Receptionist AI Assistant"
              title="Jambula Receptionist"
              className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full border-2 border-gold-300/80 bg-[#052e23] text-gold-200 shadow-xl transition hover:scale-105 hover:bg-forest-800 active:scale-95"
            >
              <Sparkles className="h-6 w-6" />
              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-[#052e23] bg-emerald-400" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
