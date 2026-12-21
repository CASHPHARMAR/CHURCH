import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { isSafeMediaUrl } from '../lib/mediaUtils';

const MediaImage = ({ src, alt, className = '', fallbackTitle }) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = isSafeMediaUrl(src) ? src : null;

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface via-primary to-surface-deep text-slate-300 px-4 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackTitle || 'Church media'}
      >
        <ImageIcon className="w-7 h-7 text-accent/60 mb-2" />
        {fallbackTitle && (
          <span className="text-xs text-slate-300/80 line-clamp-2">{fallbackTitle}</span>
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
