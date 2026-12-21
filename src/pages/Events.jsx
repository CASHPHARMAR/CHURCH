import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, X, ExternalLink } from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_ASSETS, CHURCH_INFO } from '../lib/churchData';
import { formatEventDate } from '../lib/mediaUtils';
import MediaImage from '../components/MediaImage';
import Button from '../components/Button';

const Events = () => {
  const { events, loadingData } = useChurchData();
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    if (!selectedEvent) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedEvent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent]);

  return (
    <div className="bg-primary">
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
            Church Calendar
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-5">
            Upcoming Events
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Special gatherings, prayer nights, outreach programs, and celebrations at Upper
            Room.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-5xl mx-auto px-5 md:px-8">
          {loadingData ? (
            <div className="space-y-6">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-48 rounded-xl bg-surface border border-white/10 animate-pulse"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-surface p-12 text-center">
              <Calendar className="w-9 h-9 text-accent mx-auto mb-4" />
              <h2 className="font-display text-2xl font-semibold text-white mb-2">
                No Upcoming Events
              </h2>
              <p className="text-slate-300 text-sm max-w-md mx-auto">
                Check back soon for new announcements and special programs from our church
                family.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {events.map((event) => {
                const dateInfo = formatEventDate(event.event_date);
                return (
                  <article
                    key={event.id}
                    className="bg-surface rounded-xl border border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch"
                  >
                    <div className="md:col-span-4 min-h-[220px]">
                      <MediaImage
                        src={event.image_url || CHURCH_ASSETS.heroWorship}
                        alt={event.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={event.title}
                      />
                    </div>
                    <div className="md:col-span-8 p-6 md:p-8 flex flex-col justify-center">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-accent mb-3 tabular-nums">
                        <span>{dateInfo.full}</span>
                        <span aria-hidden="true" className="text-slate-500">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {event.event_time}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-white mb-3">
                        {event.title}
                      </h2>
                      <p className="text-sm text-slate-300 leading-relaxed mb-4">
                        {event.description}
                      </p>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-6">
                        <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                        {event.location}
                      </p>
                      <div>
                        <Button
                          variant="outlineGold"
                          size="sm"
                          onClick={() => setSelectedEvent(event)}
                        >
                          Event Details
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
        >
          <div
            className="bg-surface border border-white/15 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-surface-deep">
              <MediaImage
                src={selectedEvent.image_url || CHURCH_ASSETS.heroWorship}
                alt={selectedEvent.title}
                className="w-full h-full object-contain bg-surface-deep"
                fallbackTitle={selectedEvent.title}
              />
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close event details"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-primary/90 text-white hover:text-accent flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-accent mb-3 tabular-nums">
                <span>{formatEventDate(selectedEvent.event_date).full}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>{selectedEvent.event_time}</span>
              </div>
              <h3
                id="event-modal-title"
                className="font-display text-2xl md:text-3xl font-semibold text-white mb-4"
              >
                {selectedEvent.title}
              </h3>
              <p className="text-slate-300 leading-relaxed mb-6">
                {selectedEvent.description}
              </p>
              <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-slate-300 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-accent shrink-0" />
                  {selectedEvent.location}
                </p>
                <a
                  href={CHURCH_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-white transition-colors whitespace-nowrap"
                >
                  Directions
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
