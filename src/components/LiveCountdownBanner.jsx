import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Radio, Clock, ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_INFO } from '../lib/churchData';
import { getNextServiceCountdown, isSafeMediaUrl } from '../lib/mediaUtils';

const pad2 = (n) => String(n).padStart(2, '0');

const LiveCountdownBanner = ({ previewSettings = null, variant = 'home' }) => {
  const { siteSettings } = useChurchData();
  const [nowMs, setNowMs] = useState(() => Date.now());

  const activeSettings = previewSettings || siteSettings;
  const liveStreamUrl = (activeSettings?.live_stream_url || '').trim();
  const isLive = Boolean(activeSettings?.live_enabled) && isSafeMediaUrl(liveStreamUrl);
  const showCountdown = !isLive && Boolean(activeSettings?.countdown_enabled);

  useEffect(() => {
    if (!showCountdown) return undefined;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [showCountdown]);

  if (!isLive && !showCountdown) return null;

  const countdown = showCountdown
    ? getNextServiceCountdown(
        activeSettings?.countdown_day ?? 0,
        activeSettings?.countdown_time || '10:00',
        nowMs
      )
    : null;

  const wrapperSpacing =
    variant === 'preview' ? 'rounded-xl border' : 'border-b';

  if (isLive) {
    return (
      <section
        aria-label="Live service broadcast"
        className={`bg-gradient-to-r from-[#2c0912] via-[#1c1028] to-primary border-secondary/45 text-white ${wrapperSpacing}`}
      >
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 md:py-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <span className="w-11 h-11 rounded-lg bg-secondary/25 border border-secondary/60 flex items-center justify-center text-white shrink-0">
              <Radio className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#ff8fa3] mb-1">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" aria-hidden="true" />
                Live Broadcast
              </p>
              <h2 className="font-display text-xl md:text-2xl font-semibold text-white leading-snug">
                {activeSettings?.live_title || 'Sunday Worship Service'}
              </h2>
            </div>
          </div>

          <a
            href={liveStreamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors shadow-sm"
          >
            Watch Live
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Next service countdown"
      className={`bg-primary border-white/10 text-white ${wrapperSpacing}`}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 md:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <span className="w-10 h-10 rounded-lg bg-surface border border-white/10 flex items-center justify-center text-accent shrink-0">
            <Clock className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-accent mb-0.5">
              {countdown.isHappeningNow ? 'Happening Right Now' : 'Join Us Next'}
            </p>
            <p className="font-display text-lg md:text-xl font-semibold text-white leading-snug">
              {activeSettings?.countdown_label || 'Next Sunday Morning Worship'}
            </p>
            <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
              {countdown.formattedTarget} · Ashalaja Sanctuary
            </p>
          </div>
        </div>

        {countdown.isHappeningNow ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              Service is underway!
            </span>
            <a
              href={CHURCH_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-accent hover:bg-[#eab522] text-primary text-xs font-bold whitespace-nowrap transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              Get Directions
            </a>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6">
            <div className="flex items-center gap-2.5" aria-live="off">
              {[
                { label: 'Days', value: String(countdown.days) },
                { label: 'Hrs', value: pad2(countdown.hours) },
                { label: 'Min', value: pad2(countdown.minutes) },
                { label: 'Sec', value: pad2(countdown.seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="min-w-[54px] sm:min-w-[60px] rounded-lg bg-surface border border-white/10 px-2.5 py-2 text-center"
                >
                  <p className="font-display text-lg sm:text-xl font-semibold text-accent leading-none tabular-nums">
                    {unit.value}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-300 mt-1">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>

            {variant !== 'preview' && (
              <Link
                to={variant === 'sermons' ? '/services' : '/contact'}
                className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-white hover:text-accent transition-colors whitespace-nowrap shrink-0"
              >
                {variant === 'sermons' ? 'Service Times' : 'Plan Your Visit'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default LiveCountdownBanner;
