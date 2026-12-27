import React, { useState } from 'react';
import { CHURCH_LOGO_URL } from '../lib/churchData';
import { isSafeMediaUrl } from '../lib/mediaUtils';

const MediaImage = ({ src, alt, className = '', fallbackTitle }) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = isSafeMediaUrl(src) ? src : null;

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface via-primary to-surface-deep text-slate-200 p-6 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackTitle || 'Assemblies Of God Upper Room'}
      >
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white p-1 shadow-md ring-1 ring-accent/40 mb-3">
          <img
            src={CHURCH_LOGO_URL}
            alt="Assemblies of God Ashalaja"
            className="w-full h-full object-contain"
          />
        </div>
        {fallbackTitle && (
          <span className="text-xs text-slate-200/90 line-clamp-2 max-w-[200px]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt || 'Assemblies Of God Upper Room'}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
};

export default MediaImage;
