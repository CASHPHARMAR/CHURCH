import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Users,
  Music,
  Book,
  Heart,
  Globe,
  Sparkles,
  MapPin,
  ArrowRight,
  Navigation,
} from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_INFO } from '../lib/churchData';

const ICON_MAP = {
  heart: Heart,
  users: Users,
  music: Music,
  book: Book,
  globe: Globe,
  sparkles: Sparkles,
};

const Services = () => {
  const { services, ministries, loadingData } = useChurchData();

  const groupedServices = useMemo(() => {
    const groups = new Map();
    services.forEach((srv) => {
      const key = srv.group_name || 'Weekly Services';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(srv);
    });
    return Array.from(groups.entries());
  }, [services]);

  return (
    <div className="bg-primary">
      {/* Page Header */}
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
            Gather With Us
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-5">
            Services & Ministries
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-accent" />
              {CHURCH_INFO.fullAddress}
            </span>
          </p>
        </div>
      </section>

      {/* Warm Alabaster Service Schedule */}
      <section className="py-20 bg-cream text-ink">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          {loadingData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-52 rounded-xl bg-cream-card border border-cream-border animate-pulse"
                />
              ))}
            </div>
          ) : groupedServices.length === 0 ? (
            <div className="rounded-xl border border-cream-border bg-cream-card p-12 text-center">
              <Clock className="w-9 h-9 text-secondary mx-auto mb-4" />
              <h2 className="font-display text-2xl font-semibold text-primary mb-2">
                Service Times Updating
              </h2>
              <p className="text-ink-muted text-sm max-w-md mx-auto mb-6">
                No services are currently listed. Please check back shortly or contact our
                office for this week&apos;s gathering schedule.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-6 py-2.5 min-h-[44px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold transition-colors"
              >
                Contact Us
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {groupedServices.map(([groupName, items]) => (
                <div
                  key={groupName}
                  className="bg-cream-card rounded-xl border border-cream-border p-7 md:p-8 shadow-sm"
                >
                  <div className="flex items-center gap-3 pb-5 mb-2 border-b border-cream-border">
                    <span className="w-10 h-10 rounded-lg bg-cream flex items-center justify-center text-secondary shrink-0">
                      <Clock className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-primary">
                        {groupName}
                      </h2>
                      <p className="text-xs text-ink-muted tabular-nums">
                        {items.length} {items.length === 1 ? 'gathering' : 'gatherings'}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-cream-border">
                    {items.map((srv) => (
                      <div key={srv.id} className="py-5 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-sans text-base font-semibold text-primary">
                            {srv.name}
                          </h3>
                          {srv.day_label && (
                            <p className="text-xs text-ink-muted mt-0.5">{srv.day_label}</p>
                          )}
                          {srv.description && (
                            <p className="text-sm text-ink-muted mt-2 leading-relaxed">
                              {srv.description}
                            </p>
                          )}
                        </div>
                        <span className="font-semibold text-sm text-secondary whitespace-nowrap shrink-0 tabular-nums pt-0.5">
                          {srv.time_label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Plan Your Visit Strip */}
          <div className="mt-10 bg-primary rounded-xl p-7 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <span className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-accent shrink-0">
                <Navigation className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  Planning Your First Visit?
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  Arrive 10 minutes early for seating and children&apos;s welcome. Find us at{' '}
                  {CHURCH_INFO.fullAddress}.
                </p>
              </div>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Plan Your Visit
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Ministries (Dark Navy Band) */}
      {ministries.length > 0 && (
        <section className="py-20 bg-surface border-t border-white/10">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <div className="mb-12">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-2">
                Get Involved
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-white">
                Our Ministries
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {ministries.map((item) => {
                const Icon = ICON_MAP[item.icon_name] || Heart;
                return (
                  <div
                    key={item.id}
                    className="bg-primary rounded-xl border border-white/10 p-6 flex flex-col"
                  >
                    <span className="w-11 h-11 rounded-lg bg-surface flex items-center justify-center text-accent mb-5">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="font-sans text-base font-semibold text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Services;
