import React, { useState, useMemo, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Image as ImageIcon, Video } from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_ASSETS } from '../lib/churchData';
import { getVideoEmbedInfo, isSafeMediaUrl } from '../lib/mediaUtils';
import MediaImage from '../components/MediaImage';

const Gallery = () => {
  const { gallery, loadingData } = useChurchData();
  const [filter, setFilter] = useState('all'); // 'all' | 'image' | 'video'
  const [selectedIndex, setSelectedIndex] = useState(null);

  const counts = useMemo(() => {
    const images = gallery.filter((g) => g.media_type === 'image').length;
    const videos = gallery.filter((g) => g.media_type === 'video').length;
    return { all: gallery.length, image: images, video: videos };
  }, [gallery]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return gallery;
    return gallery.filter((item) => item.media_type === filter);
  }, [gallery, filter]);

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

  return (
    <div className="bg-primary">
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep">
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
              Moments & Highlights
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-4">
              Photo & Video Gallery
            </h1>
            <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Pictures and videos from worship services, prayer nights, choir ministrations,
              and fellowship at Upper Room.
            </p>
          </div>

          {/* Interactive Filter Tabs */}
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
                    active
                      ? 'bg-secondary text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          {loadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="aspect-[4/3] rounded-xl bg-surface border border-white/10 animate-pulse"
                />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-surface p-12 text-center">
              {filter === 'video' ? (
                <Video className="w-9 h-9 text-accent mx-auto mb-4" />
              ) : (
                <ImageIcon className="w-9 h-9 text-accent mx-auto mb-4" />
              )}
              <h2 className="font-display text-2xl font-semibold text-white mb-2">
                No {filter === 'video' ? 'Videos' : filter === 'image' ? 'Photos' : 'Media'} Yet
              </h2>
              <p className="text-slate-300 text-sm max-w-md mx-auto">
                {filter === 'video'
                  ? 'Videos uploaded by the church admin will appear here.'
                  : 'Pictures and videos uploaded by the church admin will appear here.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item, idx) => {
                const isVideo = item.media_type === 'video';
                const embedInfo = isVideo ? getVideoEmbedInfo(item.media_url) : null;
                const safeDirectVideo =
                  isVideo && embedInfo?.kind === 'file' && isSafeMediaUrl(item.media_url);
                const thumbUrl = isVideo
                  ? item.thumbnail_url || embedInfo?.thumbnailUrl || CHURCH_ASSETS.heroWorship
                  : item.media_url;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className="group text-left bg-surface rounded-xl border border-white/10 overflow-hidden cursor-pointer flex flex-col focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-deep">
                      {safeDirectVideo && !item.thumbnail_url ? (
                        <video
                          src={item.media_url}
                          preload="metadata"
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <MediaImage
                          src={thumbUrl}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          fallbackTitle={item.title}
                        />
                      )}

                      {isVideo && (
                        <div className="absolute inset-0 bg-black/35 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                          <span className="w-14 h-14 rounded-full bg-secondary/95 text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                            <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-slate-400 mb-1">
                          {item.category} · {isVideo ? 'Video' : 'Photo'}
                        </p>
                        <h2 className="font-sans text-base font-semibold text-white group-hover:text-accent transition-colors">
                          {item.title}
                        </h2>
                        {item.description && (
                          <p className="text-sm text-slate-300 mt-1 line-clamp-2">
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

      {/* Lightbox Modal (supports Photos, direct Videos, and YouTube/Vimeo embeds) */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4"
          onClick={() => setSelectedIndex(null)}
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
                  setSelectedIndex((prev) =>
                    prev === 0 ? filteredItems.length - 1 : prev - 1
                  );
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
                  setSelectedIndex((prev) =>
                    prev === filteredItems.length - 1 ? 0 : prev + 1
                  );
                }}
                aria-label="Next item"
                className="hidden sm:flex absolute right-4 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-secondary items-center justify-center transition-colors cursor-pointer z-10"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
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
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;
