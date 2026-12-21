export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
];

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export function isSafeMediaUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  // Allow relative local bundled assets (e.g. /assets/... or /src/assets/...)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getVideoEmbedInfo(url) {
  if (!isSafeMediaUrl(url)) return null;

  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    // YouTube watch / shorts / live / embed
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      let videoId = parsed.searchParams.get('v');
      if (!videoId) {
        const match = parsed.pathname.match(/^\/(embed|shorts|live)\/([a-zA-Z0-9_-]{6,20})/);
        if (match) videoId = match[2];
      }
      if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'iframe',
          provider: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
          thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        };
      }
    }

    // youtu.be short link
    if (host === 'youtu.be') {
      const videoId = parsed.pathname.slice(1).split('/')[0];
      if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'iframe',
          provider: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
          thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        };
      }
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d{6,14})/);
      if (match) {
        return {
          kind: 'iframe',
          provider: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
          thumbnailUrl: null,
        };
      }
    }
  } catch {
    return null;
  }

  return {
    kind: 'file',
    provider: 'direct',
    embedUrl: url.trim(),
    thumbnailUrl: null,
  };
}

export function validateUploadFile(file, expectedType) {
  if (!file) return 'Please select a file to upload.';
  const allowed =
    expectedType === 'video'
      ? ALLOWED_VIDEO_TYPES
      : expectedType === 'image'
      ? ALLOWED_IMAGE_TYPES
      : [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES];

  if (!allowed.includes(file.type)) {
    return expectedType === 'video'
      ? 'Please upload an MP4, WebM, OGG, or MOV video file.'
      : 'Please upload a JPG, PNG, WebP, or GIF image file.';
  }

  const maxBytes = file.type.startsWith('video/') ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    return file.type.startsWith('video/')
      ? 'Video file must be 50 MB or smaller.'
      : 'Image file must be 10 MB or smaller.';
  }

  return null;
}

export function formatEventDate(dateStr) {
  if (!dateStr) return { month: '', day: '', year: '', full: '' };
  const parts = String(dateStr).split('-');
  if (parts.length === 3) {
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!Number.isNaN(dt.getTime())) {
      return {
        month: dt.toLocaleString('en-US', { month: 'short' }),
        day: String(dt.getDate()),
        year: String(dt.getFullYear()),
        full: dt.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
      };
    }
  }
  return { month: '', day: '', year: '', full: String(dateStr) };
}
