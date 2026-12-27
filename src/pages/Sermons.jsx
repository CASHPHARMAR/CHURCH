import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Facebook, Instagram } from 'lucide-react';
import { FaTiktok } from 'react-icons/fa';
import { CHURCH_INFO, CHURCH_LOGO_URL } from '../lib/churchData';
import LiveCountdownBanner from '../components/LiveCountdownBanner';

const Sermons = () => {
  return (
    <div className="bg-primary">
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
            The Word
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-5">
            Sermons
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Messages and teachings from Assemblies Of God (Upper Room) in Ashalaja.
          </p>
        </div>
      </section>

      {/* Sunday Countdown / Watch Live Banner */}
      <LiveCountdownBanner variant="sermons" />

      <section className="py-24 md:py-28 bg-cream text-ink">
        <div className="max-w-2xl mx-auto px-5 md:px-8 text-center">
          <div className="w-20 h-20 rounded-2xl bg-white border border-cream-border shadow-sm p-1.5 flex items-center justify-center mx-auto mb-6">
            <img
              src={CHURCH_LOGO_URL}
              alt="Assemblies of God Ashalaja Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-primary mb-4">
            No Sermons Posted Yet
          </h2>
          <p className="text-ink-muted text-base leading-relaxed mb-8">
            Our sermon archive is currently cleared. Join us in person this Sunday, browse
            photos and videos in our Gallery, or follow us on social media for recent clips
            and live service moments.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
            <a
              href={CHURCH_INFO.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cream-card border border-cream-border text-sm font-medium text-primary hover:border-secondary hover:text-secondary transition-colors"
            >
              <Facebook className="w-4 h-4" />
              Facebook
            </a>
            <a
              href={CHURCH_INFO.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cream-card border border-cream-border text-sm font-medium text-primary hover:border-secondary hover:text-secondary transition-colors"
            >
              <Instagram className="w-4 h-4" />
              Instagram
            </a>
            <a
              href={CHURCH_INFO.social.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cream-card border border-cream-border text-sm font-medium text-primary hover:border-secondary hover:text-secondary transition-colors"
            >
              <FaTiktok className="w-4 h-4" />
              TikTok
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold transition-colors"
            >
              View Service Times
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/gallery"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg border border-primary/25 text-primary hover:border-primary hover:bg-primary hover:text-white text-sm font-semibold transition-colors"
            >
              Visit Gallery
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Sermons;
