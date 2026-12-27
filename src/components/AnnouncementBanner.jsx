import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Megaphone, ArrowRight, ExternalLink, X } from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { isSafeMediaUrl } from '../lib/mediaUtils';

const STORAGE_PREFIX = 'upperroom_dismissed_announcement:';

function readDismissedKey() {
  try {
    return window.sessionStorage.getItem('upperroom_dismissed_announcement') || '';
  } catch {
    return '';
  }
}

const AnnouncementBanner = ({ previewSettings = null }) => {
  const { siteSettings } = useChurchData();
  const location = useLocation();
  const [dismissedKey, setDismissedKey] = useState(readDismissedKey);

  const activeSettings = previewSettings || siteSettings;
  const isPreview = Boolean(previewSettings);

  if (!isPreview && location.pathname === '/admin') return null;

  const text = (activeSettings?.announcement_text || '').trim();
  const enabled = Boolean(activeSettings?.announcement_enabled) && text.length > 0;
  const currentKey = `${STORAGE_PREFIX}${text}`;
  const isDismissed = !isPreview && dismissedKey === currentKey;

  const linkUrl = (activeSettings?.announcement_link_url || '').trim();
  const linkLabel = (activeSettings?.announcement_link_label || '').trim() || 'Learn More';
  const hasSafeLink = linkUrl.length > 0 && isSafeMediaUrl(linkUrl);
  const isInternalLink = hasSafeLink && linkUrl.startsWith('/') && !linkUrl.startsWith('//');

  const handleDismiss = () => {
    setDismissedKey(currentKey);
    try {
      window.sessionStorage.setItem('upperroom_dismissed_announcement', currentKey);
    } catch {
      // Ignore storage errors in private browsing modes.
    }
  };

  return (
    <AnimatePresence initial={false}>
      {enabled && !isDismissed && (
        <motion.div
          role="region"
          aria-label="Church announcement"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="overflow-hidden bg-accent text-primary border-b border-primary/15"
        >
          <div className="max-w-7xl mx-auto px-5 md:px-8 py-2.5 flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium min-w-0">
              <Megaphone className="w-4 h-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="font-semibold leading-snug">{text}</span>

              {hasSafeLink &&
                (isInternalLink ? (
                  <Link
                    to={linkUrl}
                    className="inline-flex items-center gap-1 font-bold underline underline-offset-4 decoration-primary/50 hover:decoration-primary whitespace-nowrap"
                  >
                    {linkLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <a
                    href={linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold underline underline-offset-4 decoration-primary/50 hover:decoration-primary whitespace-nowrap"
                  >
                    {linkLabel}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ))}
            </div>

            {!isPreview && (
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss announcement"
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-primary/75 hover:text-primary hover:bg-primary/10 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AnnouncementBanner;
