import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Play, Image as ImageIcon, Video } from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_LOGO_URL } from '../lib/churchData';
import { getVideoEmbedInfo, isSafeMediaUrl } from '../lib/mediaUtils';
import MediaImage from '../components/MediaImage';

const Gallery = () => {
  const { gallery, loadingData } = useChurchData();
  const [filter, setFilter] = useState('all'); // 'all' | 'image' | 'video'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const touchStartX = useRef(null);

  const counts = useMemo(() => {
    const images = gallery.filter((g) => g.media_type === 'image').length;
    const videos = gallery.filter((g) => g.media_type === 'video').length;
    return { all: gallery.length, image: images, video: videos };
  }, [gallery]);

  const categories = useMemo(() => {
    const unique = new Set();
    gallery.forEach((item) => {
      if (item.category) unique.add(item.category);
    });
    return ['all', ...Array.from(unique)];
  }, [gallery]);

  const filteredItems = useMemo(() => {
    return gallery.filter((item) => {
      const matchesType = filter === 'all' || item.media_type === filter;
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchesType && matchesCategory;
    });
  }, [gallery, filter, categoryFilter]);

  const selectedItem = selectedIndex !== null ? filteredItems[selectedIndex] : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev === 0 ? filteredItems.length - 1 : prev - 1));
      }
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === filteredItems.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, filteredItems.length]);

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setSelectedIndex(null);
  };

  const handleCategoryChange = (nextCategory) => {
    setCategoryFilter(nextCategory);
    setSelectedIndex(null);
  };

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? filteredItems.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === filteredItems.length - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || filteredItems.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) >= 50) {
      if (deltaX > 0) handlePrev();
      else handleNext();
    }
  };

  const useFeaturedSpan =
    filter === 'all' && categoryFilter === 'all' && filteredItems.length >= 4;

  return (
    <div className="bg-cream text-ink">
      {/* Page Header */}
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep text-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
              Moments &amp; Highlights
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-4">
              Photo &amp; Video Gallery
            </h1>
            <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Pictures and videos from worship services, prayer nights, choir ministrations,
              and fellowship at Upper Room.
            </p>
          </div>

          {/* Media Type Filter Tabs */}
          <div
            className="inline-flex items-center gap-1 p-1 bg-primary rounded-lg border border-white/10 self-start md:self-auto"
            role="tablist"
            aria-label="Filter gallery media"
          >
            {[
              { id: 'all', label: 'All', count: counts.all },
              { id: 'image', label: 'Photos', count: counts.image },
              { id: 'video', label: 'Videos', count: counts.video },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleFilterChange(tab.id)}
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

      {/* Gallery Grid */}
      <section className="py-14 md:py-20 bg-cream text-ink">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          {/* Dynamic Category Filter Bar */}
          {categories.length > 2 && (
            <div className="flex flex-wrap items-center gap-2 mb-8 pb-5 border-b border-cream-border">
              <span className="text-xs font-medium text-ink-muted mr-1">Category:</span>
              {categories.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer border ${
                      active
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-ink-muted border-cream-border hover:border-primary/40 hover:text-ink'
                    }`}
                  >
                    {cat === 'all' ? 'All Categories' : cat}
                  </button>
                );
              })}
            </div>
          )}

          {loadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="aspect-[4/3] rounded-xl bg-white border border-cream-border animate-pulse"
                />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-xl border border-cream-border bg-white p-12 text-center shadow-sm">
              <div className="w-16 h-16 mx-auto mb-5 rounded-xl bg-cream border border-cream-border flex items-center justify-center overflow-hidden p-1.5">
                <img
                  src={CHURCH_LOGO_URL}
                  alt="Assemblies of God Ashalaja Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              {filter === 'video' ? (
                <Video className="w-5 h-5 text-secondary mx-auto mb-2" />
              ) : (
                <ImageIcon className="w-5 h-5 text-secondary mx-auto mb-2" />
              )}
              <h2 className="font-display text-2xl font-semibold text-ink mb-2">
                No {filter === 'video' ? 'Videos' : filter === 'image' ? 'Photos' : 'Media'} Found
              </h2>
              <p className="text-ink-muted text-sm max-w-md mx-auto">
                {categoryFilter !== 'all'
                  ? `No ${filter === 'video' ? 'videos' : filter === 'image' ? 'photos' : 'items'} in the "${categoryFilter}" category yet.`
                  : filter === 'video'
                  ? 'Videos uploaded by the church admin will appear here.'
                  : 'Pictures and videos uploaded by the church admin will appear here.'}
              </p>
              {(filter !== 'all' || categoryFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setCategoryFilter('all');
                  }}
                  className="mt-5 px-4 py-2 rounded-lg border border-cream-border text-xs font-semibold text-ink hover:border-primary transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item, idx) => {
                const isVideo = item.media_type === 'video';
                const embedInfo = isVideo ? getVideoEmbedInfo(item.media_url) : null;
                const safeDirectVideo =
                  isVideo && embedInfo?.kind === 'file' && isSafeMediaUrl(item.media_url);
                const explicitThumb = isVideo
                  ? item.thumbnail_url || embedInfo?.thumbnailUrl || null
                  : item.media_url;
                const usingLogoThumb = !explicitThumb && !(safeDirectVideo && !item.thumbnail_url);
                const isFeatured = useFeaturedSpan && idx === 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`group text-left bg-white rounded-xl border border-cream-border shadow-sm hover:shadow-md overflow-hidden cursor-pointer flex flex-col focus-visible:ring-2 focus-visible:ring-accent transition-shadow duration-200 ${
                      isFeatured ? 'sm:col-span-2 lg:col-span-2' : ''
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden flex items-center justify-center ${
                        isFeatured ? 'aspect-[4/3] sm:aspect-[16/9]' : 'aspect-[4/3]'
                      } ${usingLogoThumb ? 'bg-cream' : 'bg-surface-deep'}`}
                    >
                      {safeDirectVideo && !item.thumbnail_url ? (
                        <video
                          src={item.media_url}
                          preload="metadata"
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : usingLogoThumb ? (
                        <img
                          src={CHURCH_LOGO_URL}
                          alt={item.title}
                          className="w-28 h-28 object-contain"
                        />
                      ) : (
                        <MediaImage
                          src={explicitThumb}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          fallbackTitle={item.title}
                        />
                      )}

                      {isVideo && (
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/25 to-black/10 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                          <span className="w-14 h-14 rounded-full bg-secondary/95 text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                            <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 md:p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-medium text-ink-muted mb-1">
                          {item.category} · {isVideo ? 'Video' : 'Photo'}
                        </p>
                        <h2
                          className={`font-sans font-semibold text-ink group-hover:text-secondary transition-colors ${
                            isFeatured ? 'text-lg' : 'text-base'
                          }`}
                        >
                          {item.title}
                        </h2>
                        {item.description && (
                          <p className="text-sm text-ink-muted mt-1 line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal (supports Photos, direct Videos, YouTube/Vimeo embeds, and touch swipe) */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4"
            onClick={() => setSelectedIndex(null)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.title}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close media viewer"
              className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-secondary flex items-center justify-center transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {filteredItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  aria-label="Previous item"
                  className="hidden sm:flex absolute left-4 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-secondary items-center justify-center transition-colors cursor-pointer z-10"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  aria-label="Next item"
                  className="hidden sm:flex absolute right-4 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-secondary items-center justify-center transition-colors cursor-pointer z-10"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.div
              key={selectedItem.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              className="max-w-5xl w-full flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              {selectedItem.media_type === 'video' ? (
                (() => {
                  const embed = getVideoEmbedInfo(selectedItem.media_url);
                  if (embed?.kind === 'iframe') {
                    return (
                      <div className="w-full aspect-video rounded-lg overflow-hidden bg-black border border-white/10">
                        <iframe
                          src={embed.embedUrl}
                          title={selectedItem.title}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          sandbox="allow-scripts allow-same-origin allow-presentation"
                        />
                      </div>
                    );
                  }
                  if (isSafeMediaUrl(selectedItem.media_url)) {
                    return (
                      <video
                        src={selectedItem.media_url}
                        controls
                        autoPlay
                        playsInline
                        className="max-h-[75vh] max-w-full rounded-lg bg-black border border-white/10"
                      />
                    );
                  }
                  return (
                    <p className="text-sm text-slate-300">Unable to load this video.</p>
                  );
                })()
              ) : (
                <MediaImage
                  src={selectedItem.media_url}
                  alt={selectedItem.title}
                  className="max-h-[76vh] max-w-full object-contain rounded-lg"
                  fallbackTitle={selectedItem.title}
                />
              )}

              <div className="text-center max-w-2xl px-2">
                <p className="text-xs text-accent mb-1 tabular-nums">
                  {selectedItem.category} ·{' '}
                  {selectedItem.media_type === 'video' ? 'Video' : 'Photo'} ·{' '}
                  {selectedIndex + 1} / {filteredItems.length}
                </p>
                <h3 className="font-display text-xl text-white font-semibold">
                  {selectedItem.title}
                </h3>
                {selectedItem.description && (
                  <p className="text-sm text-slate-300 mt-1">{selectedItem.description}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
