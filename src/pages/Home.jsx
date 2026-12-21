import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Play, Clock } from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_ASSETS, CHURCH_INFO } from '../lib/churchData';
import { formatEventDate, getVideoEmbedInfo } from '../lib/mediaUtils';
import MediaImage from '../components/MediaImage';

const Home = () => {
  const { services, events, gallery } = useChurchData();
  const nextEvent = events[0] || null;
  const featuredMedia = gallery.slice(0, 3);
  const topServices = services.slice(0, 3);

  return (
    <div className="bg-primary">
      {/* Hero Section */}
      <section className="relative min-h-[82vh] md:min-h-[88vh] flex items-end md:items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={CHURCH_ASSETS.heroWorship}
            alt="Worship service inside Assemblies Of God Upper Room"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/70 to-primary/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/85 via-primary/40 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 md:px-8 pt-24 pb-16 md:py-24">
          <div className="max-w-2xl">
            <p className="text-xs md:text-sm font-medium tracking-[0.18em] uppercase text-accent mb-4">
              Assemblies Of God · Amasaman, Ashalaja
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.12] mb-6">
              Empowered by Spirit. United in Purpose.
            </h1>
            <p className="text-base md:text-lg text-slate-200 leading-relaxed mb-9 max-w-xl">
              Where prayer meets power. Join our congregation in Ashalaja for heartfelt
              worship, faithful teaching, and a loving community rooted in Christ.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/services"
                className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] rounded-lg bg-secondary hover:bg-secondary-hover text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                Join Us This Sunday
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] rounded-lg border border-white/30 text-white hover:border-accent hover:text-accent text-sm font-semibold whitespace-nowrap transition-colors"
              >
                Plan Your Visit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Utility Strip */}
      <section className="bg-surface-deep border-y border-white/10">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4 items-start md:items-center">
            {topServices.length > 0 ? (
              topServices.map((srv) => (
                <div key={srv.id} className="md:border-r md:border-white/10 md:pr-4 last:border-r-0">
                  <p className="text-xs text-accent font-medium mb-1">{srv.group_name}</p>
                  <p className="text-sm font-semibold text-white">{srv.name}</p>
                  <p className="text-xs text-slate-300 tabular-nums mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {srv.day_label ? `${srv.day_label} · ${srv.time_label}` : srv.time_label}
                  </p>
                </div>
              ))
            ) : (
              <div className="md:col-span-3 text-sm text-slate-300">
                Service times are being updated. Check back soon or contact our church office.
              </div>
            )}
            <div className="md:pl-2">
              <p className="text-xs text-accent font-medium mb-1">Location</p>
              <p className="text-sm font-semibold text-white">{CHURCH_INFO.addressLine1}</p>
              <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {CHURCH_INFO.addressLine2}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Welcome Editorial Split */}
      <section className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-white/10">
                <MediaImage
                  src={CHURCH_ASSETS.fellowship}
                  alt="Church family greeting each other in fellowship"
                  className="w-full h-full object-cover"
                  fallbackTitle="Upper Room Fellowship"
                />
              </div>
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
                Welcome Home
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-white leading-tight mb-6">
                A Vibrant, Spirit-Filled Community
              </h2>
              <p className="text-slate-300 text-base leading-relaxed mb-5 max-w-prose">
                Assemblies Of God (Upper Room) is a Spirit-filled Christian family rooted in
                the Pentecostal tradition. We gather to seek God in prayer, lift His name in
                worship, grow in the Word, and care for our neighbors across Amasaman and
                Ashalaja.
              </p>
              <p className="text-slate-300 text-base leading-relaxed mb-8 max-w-prose">
                Whether you are exploring faith for the first time or looking for a church
                home for your family, our doors and hearts are open to you.
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-white/10">
                <div>
                  <p className="font-display text-2xl font-semibold text-accent tabular-nums">
                    2013
                  </p>
                  <p className="text-xs text-slate-400">Temple Dedicated</p>
                </div>
                <div className="w-px h-10 bg-white/10" aria-hidden="true" />
                <div>
                  <p className="font-display text-2xl font-semibold text-accent tabular-nums">
                    {services.length}
                  </p>
                  <p className="text-xs text-slate-400">Weekly Gatherings</p>
                </div>
                <div className="ml-auto">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-white transition-colors"
                  >
                    Our Story & Beliefs
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Upcoming Event */}
      {nextEvent && (
        <section className="py-16 md:py-24 bg-surface border-y border-white/10">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-2">
                  Featured Gathering
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold text-white">
                  Upcoming Event
                </h2>
              </div>
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-white transition-colors"
              >
                View All Events
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-primary rounded-xl border border-white/10 overflow-hidden">
              <div className="lg:col-span-5 min-h-[260px] lg:min-h-[340px]">
                <MediaImage
                  src={nextEvent.image_url || CHURCH_ASSETS.heroWorship}
                  alt={nextEvent.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={nextEvent.title}
                />
              </div>
              <div className="lg:col-span-7 p-7 md:p-10 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-accent font-medium mb-3 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatEventDate(nextEvent.event_date).full}
                  </span>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span>{nextEvent.event_time}</span>
                </div>
                <h3 className="font-display text-2xl md:text-3xl font-semibold text-white mb-4">
                  {nextEvent.title}
                </h3>
                <p className="text-slate-300 leading-relaxed mb-6 max-w-prose">
                  {nextEvent.description}
                </p>
                <p className="text-sm text-slate-300 flex items-center gap-2 mb-7">
                  <MapPin className="w-4 h-4 text-accent shrink-0" />
                  {nextEvent.location}
                </p>
                <div>
                  <Link
                    to="/events"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg border border-accent/60 text-accent hover:bg-accent hover:text-primary text-sm font-semibold transition-colors"
                  >
                    See Event Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Gallery Preview */}
      {featuredMedia.length > 0 && (
        <section className="py-20 md:py-24">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-2">
                  Life at Upper Room
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold text-white">
                  From Our Gallery
                </h2>
              </div>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-white transition-colors"
              >
                Explore Full Gallery
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredMedia.map((item) => {
                const isVideo = item.media_type === 'video';
                const embedInfo = isVideo ? getVideoEmbedInfo(item.media_url) : null;
                const thumb = isVideo
                  ? item.thumbnail_url || embedInfo?.thumbnailUrl || CHURCH_ASSETS.heroWorship
                  : item.media_url;
                return (
                  <Link
                    key={item.id}
                    to="/gallery"
                    className="group block rounded-xl overflow-hidden border border-white/10 bg-surface"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <MediaImage
                        src={thumb}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        fallbackTitle={item.title}
                      />
                      {isVideo && (
                        <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                          <span className="w-12 h-12 rounded-full bg-secondary/95 text-white flex items-center justify-center shadow-lg">
                            <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-slate-400 mb-1">
                        {item.category} · {isVideo ? 'Video' : 'Photo'}
                      </p>
                      <h3 className="font-sans text-base font-semibold text-white group-hover:text-accent transition-colors truncate">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
