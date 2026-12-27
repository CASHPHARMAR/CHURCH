import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, CalendarPlus, MapPin, Clock, X, ExternalLink } from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_LOGO_URL, CHURCH_INFO } from '../lib/churchData';
import { formatEventDate, isPastEvent, buildGoogleCalendarUrl } from '../lib/mediaUtils';
import MediaImage from '../components/MediaImage';
import Button from '../components/Button';

const Events = () => {
  const { events, loadingData } = useChurchData();
  const [filter, setFilter] = useState('all'); // 'all' | 'upcoming' | 'past'
  const [selectedEvent, setSelectedEvent] = useState(null);

  const counts = useMemo(() => {
    const upcoming = events.filter((evt) => !isPastEvent(evt.event_date)).length;
    const past = events.length - upcoming;
    return { all: events.length, upcoming, past };
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (filter === 'upcoming') {
      return events.filter((evt) => !isPastEvent(evt.event_date));
    }
    if (filter === 'past') {
      return events
        .filter((evt) => isPastEvent(evt.event_date))
        .slice()
        .reverse();
    }
    // Show upcoming first, then past events
    const upcoming = events.filter((evt) => !isPastEvent(evt.event_date));
    const past = events
      .filter((evt) => isPastEvent(evt.event_date))
      .slice()
      .reverse();
    return [...upcoming, ...past];
  }, [events, filter]);

  useEffect(() => {
    if (!selectedEvent) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedEvent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent]);

  return (
    <div className="bg-cream text-ink">
      {/* Page Header */}
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep text-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
              Church Calendar
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-4">
              Events &amp; Gatherings
            </h1>
            <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Special gatherings, prayer nights, outreach programs, and celebrations at Upper
              Room.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-primary rounded-lg border border-white/10 self-start md:self-auto"
            role="tablist"
            aria-label="Filter events"
          >
            {[
              { id: 'all', label: 'All', count: counts.all },
              { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
              { id: 'past', label: 'Past', count: counts.past },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-2 min-h-[38px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
                    active ? 'bg-secondary text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Event List */}
      <section className="py-16 md:py-20 bg-cream text-ink">
        <div className="max-w-5xl mx-auto px-5 md:px-8">
          {loadingData ? (
            <div className="space-y-6">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-48 rounded-xl bg-white border border-cream-border animate-pulse"
                />
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-xl border border-cream-border bg-white p-12 text-center shadow-sm">
              <div className="w-16 h-16 mx-auto mb-5 rounded-xl bg-cream border border-cream-border flex items-center justify-center overflow-hidden p-1.5">
                <img
                  src={CHURCH_LOGO_URL}
                  alt="Assemblies of God Ashalaja Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <h2 className="font-display text-2xl font-semibold text-ink mb-2">
                {filter === 'upcoming'
                  ? 'No Upcoming Events Scheduled'
                  : filter === 'past'
                  ? 'No Past Events Archived'
                  : 'No Events Yet'}
              </h2>
              <p className="text-ink-muted text-sm max-w-md mx-auto">
                {filter === 'upcoming' && counts.past > 0
                  ? 'Browse past church programs or check back soon for upcoming gatherings.'
                  : 'Check back soon for new announcements and special programs from our church family.'}
              </p>
              {filter === 'upcoming' && counts.past > 0 && (
                <div className="mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilter('all')}
                    className="border-ink/25 text-ink hover:border-secondary hover:text-secondary"
                  >
                    View All Events
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredEvents.map((event) => {
                const dateInfo = formatEventDate(event.event_date);
                const past = isPastEvent(event.event_date);
                const usingLogo = !event.image_url;

                return (
                  <article
                    key={event.id}
                    className={`bg-white rounded-xl border border-cream-border shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch transition-shadow duration-200 hover:shadow-md ${
                      past ? 'opacity-90' : ''
                    }`}
                  >
                    <div
                      className={`md:col-span-4 min-h-[220px] flex items-center justify-center overflow-hidden ${
                        usingLogo ? 'bg-cream border-b md:border-b-0 md:border-r border-cream-border p-6' : 'bg-surface-deep'
                      }`}
                    >
                      <MediaImage
                        src={event.image_url || CHURCH_LOGO_URL}
                        alt={event.title}
                        className={
                          usingLogo
                            ? 'w-36 h-36 object-contain'
                            : 'w-full h-full object-cover'
                        }
                        fallbackTitle={event.title}
                      />
                    </div>
                    <div className="md:col-span-8 p-6 md:p-8 flex flex-col justify-center">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold mb-3 tabular-nums">
                        <span className={past ? 'text-ink-muted' : 'text-secondary'}>
                          {past ? 'Past Event' : 'Upcoming'}
                        </span>
                        <span aria-hidden="true" className="text-cream-border">·</span>
                        <span className="text-ink-muted inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-primary/70" />
                          {dateInfo.full}
                        </span>
                        <span aria-hidden="true" className="text-cream-border">·</span>
                        <span className="text-ink-muted inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-primary/70" />
                          {event.event_time}
                        </span>
                      </div>

                      <h2 className="font-display text-2xl font-semibold text-ink mb-2.5">
                        {event.title}
                      </h2>
                      <p className="text-sm text-ink-muted leading-relaxed mb-4">
                        {event.description}
                      </p>
                      <p className="text-xs text-ink-muted flex items-center gap-1.5 mb-6">
                        <MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />
                        {event.location}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setSelectedEvent(event)}
                        >
                          Event Details
                        </Button>
                        {!past && (
                          <a
                            href={buildGoogleCalendarUrl(event)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-cream-border text-xs font-semibold text-ink hover:border-primary hover:bg-cream transition-colors"
                          >
                            <CalendarPlus className="w-3.5 h-3.5 text-primary" />
                            Add to Calendar
                          </a>
                        )}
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
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedEvent(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="bg-white text-ink border border-cream-border rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`relative aspect-[16/9] flex items-center justify-center ${
                  selectedEvent.image_url ? 'bg-surface-deep' : 'bg-cream border-b border-cream-border p-8'
                }`}
              >
                <MediaImage
                  src={selectedEvent.image_url || CHURCH_LOGO_URL}
                  alt={selectedEvent.title}
                  className={
                    selectedEvent.image_url
                      ? 'w-full h-full object-contain bg-surface-deep'
                      : 'h-full max-h-48 w-auto object-contain'
                  }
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
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold mb-3 tabular-nums">
                  <span
                    className={
                      isPastEvent(selectedEvent.event_date)
                        ? 'text-ink-muted'
                        : 'text-secondary'
                    }
                  >
                    {isPastEvent(selectedEvent.event_date) ? 'Past Event' : 'Upcoming'}
                  </span>
                  <span aria-hidden="true" className="text-cream-border">·</span>
                  <span className="text-ink-muted">
                    {formatEventDate(selectedEvent.event_date).full}
                  </span>
                  <span aria-hidden="true" className="text-cream-border">·</span>
                  <span className="text-ink-muted">{selectedEvent.event_time}</span>
                </div>
                <h3
                  id="event-modal-title"
                  className="font-display text-2xl md:text-3xl font-semibold text-ink mb-4"
                >
                  {selectedEvent.title}
                </h3>
                <p className="text-ink-muted leading-relaxed mb-6">
                  {selectedEvent.description}
                </p>
                <div className="pt-5 border-t border-cream-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-ink-muted flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-secondary shrink-0" />
                    {selectedEvent.location}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    {!isPastEvent(selectedEvent.event_date) && (
                      <a
                        href={buildGoogleCalendarUrl(selectedEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-secondary transition-colors whitespace-nowrap"
                      >
                        <CalendarPlus className="w-4 h-4" />
                        Add to Calendar
                      </a>
                    )}
                    <a
                      href={CHURCH_INFO.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-primary transition-colors whitespace-nowrap"
                    >
                      Directions
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Events;
