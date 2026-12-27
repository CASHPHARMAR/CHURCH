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

export function isPastEvent(dateStr) {
  if (!dateStr) return false;
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return false;
  const eventEnd = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 23, 59, 59);
  if (Number.isNaN(eventEnd.getTime())) return false;
  return eventEnd.getTime() < Date.now();
}

export function buildGoogleCalendarUrl(event) {
  if (!event?.event_date || !event?.title) return '#';
  const cleanDate = String(event.event_date).replace(/-/g, '');
  if (!/^\d{8}$/.test(cleanDate)) return '#';

  // Parse optional time string like "8:00 AM" or "6:30 PM"
  let startHour = 9;
  let startMin = 0;
  const timeMatch = String(event.event_time || '').match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (timeMatch) {
    startHour = Number(timeMatch[1]);
    startMin = Number(timeMatch[2] || 0);
    const period = (timeMatch[3] || '').toUpperCase();
    if (period === 'PM' && startHour < 12) startHour += 12;
    if (period === 'AM' && startHour === 12) startHour = 0;
  }

  const pad = (n) => String(n).padStart(2, '0');
  const start = `${cleanDate}T${pad(startHour)}${pad(startMin)}00`;
  const endHour = Math.min(23, startHour + 2);
  const end = `${cleanDate}T${pad(endHour)}${pad(startMin)}00`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: event.description || 'Assemblies Of God (Upper Room) event',
    location: event.location || 'Amasaman, Ashalaja, Accra, Ghana',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function formatTime12Hour(timeHHMM) {
  const match = String(timeHHMM || '10:00').match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '10:00 AM';
  const hour24 = Number(match[1]);
  const minute = match[2];
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute} ${period}`;
}

export function formatServiceScheduleLabel(dayOfWeek, timeHHMM) {
  const dayIdx = Number(dayOfWeek);
  const dayName = WEEKDAYS[dayIdx >= 0 && dayIdx <= 6 ? dayIdx : 0];
  return `${dayName}s at ${formatTime12Hour(timeHHMM)} GMT`;
}

// Calculates countdown to next weekly service in Ghana time (Africa/Accra = UTC+0, no DST).
export function getNextServiceCountdown(dayOfWeek = 0, timeHHMM = '10:00', nowMs = Date.now()) {
  const targetDay = Number(dayOfWeek) >= 0 && Number(dayOfWeek) <= 6 ? Number(dayOfWeek) : 0;
  const match = String(timeHHMM || '10:00').match(/^(\d{1,2}):(\d{2})$/);
  const targetHour = match ? Math.min(23, Math.max(0, Number(match[1]))) : 10;
  const targetMinute = match ? Math.min(59, Math.max(0, Number(match[2]))) : 0;

  const now = new Date(nowMs);
  const currentDay = now.getUTCDay();
  const daysUntil = (targetDay - currentDay + 7) % 7;

  const candidate = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + daysUntil,
      targetHour,
      targetMinute,
      0,
      0
    )
  );

  const serviceDurationMs = 2 * 60 * 60 * 1000; // 2-hour window
  const diffFromCandidate = nowMs - candidate.getTime();

  // If service started less than 2 hours ago, mark it as happening now
  if (diffFromCandidate >= 0 && diffFromCandidate < serviceDurationMs) {
    return {
      isHappeningNow: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formattedTarget: formatServiceScheduleLabel(targetDay, timeHHMM),
    };
  }

  let nextMs = candidate.getTime();
  if (nextMs <= nowMs) {
    nextMs += 7 * 24 * 60 * 60 * 1000;
  }

  const remainingSeconds = Math.max(0, Math.floor((nextMs - nowMs) / 1000));
  const days = Math.floor(remainingSeconds / 86400);
  const hours = Math.floor((remainingSeconds % 86400) / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  return {
    isHappeningNow: false,
    days,
    hours,
    minutes,
    seconds,
    formattedTarget: formatServiceScheduleLabel(targetDay, timeHHMM),
  };
}

