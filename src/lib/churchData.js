import { supabase, isSupabaseConfigured } from './supabase';
import { isSafeMediaUrl } from './mediaUtils';

import heroWorshipImg from '../assets/images/hero_sanctuary_worship_1797814070750.jpg';
import fellowshipImg from '../assets/images/church_community_fellowship_1797814070611.jpg';
import historyBibleImg from '../assets/images/church_history_bible_1797814071427.jpg';
import choirImg from '../assets/images/gallery_praise_choir_1797814071346.jpg';
import prayerNightImg from '../assets/images/gallery_prayer_night_1797814072238.jpg';
import shidafestImg from '../assets/shidafest.jpg';

export const CHURCH_LOGO_URL = '/assets/aistudio/upperroom_bcd7250f.jpeg';

export const CHURCH_ASSETS = {
  logo: CHURCH_LOGO_URL,
  heroWorship: heroWorshipImg,
  fellowship: fellowshipImg,
  historyBible: historyBibleImg,
  choir: choirImg,
  prayerNight: prayerNightImg,
  shidafest: shidafestImg,
};

export const CHURCH_INFO = {
  name: 'Assemblies Of God (Upper Room)',
  shortName: 'UPPER ROOM',
  tagline: 'Empowered by Spirit. United in Purpose.',
  email: 'upperroomashalaja@gmail.com',
  addressLine1: 'Amasaman, Ashalaja',
  addressLine2: 'Near K. Ofori Ltd, Accra',
  fullAddress: 'Amasaman, Ashalaja, Near K. Ofori Ltd, Accra, Ghana',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Amasaman+Ashalaja+Near+K.+Ofori+Ltd+Accra+Ghana',
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61582560673037',
    instagram: 'https://instagram.com/upper_room?igsh=aGFwNXJ6Nmo5MGZi',
    tiktok: 'https://www.tiktok.com/@upper_room.ag?is_from_webapp=1&sender_device=pc',
  },
};

export const DEFAULT_SERVICES = [
  {
    id: 'default-srv-1',
    group_name: 'Sunday Service',
    name: 'Morning Worship',
    day_label: 'Sunday',
    time_label: '10:00 AM',
    description: 'Main sanctuary worship, prayer, and the Word.',
    sort_order: 1,
  },
  {
    id: 'default-srv-2',
    group_name: 'Sunday Service',
    name: 'Evening Service',
    day_label: 'Sunday',
    time_label: '6:00 PM',
    description: 'Encounter service with extended praise and ministry.',
    sort_order: 2,
  },
  {
    id: 'default-srv-3',
    group_name: 'Midweek',
    name: 'Wednesday Bible Study',
    day_label: 'Wednesday',
    time_label: '7:00 PM',
    description: 'Verse-by-verse teaching and group discussion.',
    sort_order: 3,
  },
  {
    id: 'default-srv-4',
    group_name: 'Midweek',
    name: 'Friday Prayer Night',
    day_label: 'Friday',
    time_label: '8:00 PM',
    description: 'Corporate intercession and waiting on the Holy Spirit.',
    sort_order: 4,
  },
];

export const DEFAULT_MINISTRIES = [
  {
    id: 'default-min-1',
    title: 'Kids Ministry',
    description: 'Nurturing faith and biblical joy in the next generation.',
    icon_name: 'heart',
    sort_order: 1,
  },
  {
    id: 'default-min-2',
    title: 'Youth Group',
    description: 'Empowering teens and young adults to live boldly for Christ.',
    icon_name: 'users',
    sort_order: 2,
  },
  {
    id: 'default-min-3',
    title: 'Worship Team',
    description: 'Leading the congregation in heartfelt, Spirit-filled praise.',
    icon_name: 'music',
    sort_order: 3,
  },
  {
    id: 'default-min-4',
    title: 'Bible Study',
    description: 'Deepening our roots and understanding of Scripture together.',
    icon_name: 'book',
    sort_order: 4,
  },
];

export const DEFAULT_EVENTS = [
  {
    id: 'default-evt-1',
    title: 'Launching Shidafest',
    event_date: '2025-11-23',
    event_time: '8:00 AM',
    location: 'Church Auditorium, Upper Room, Amasaman, Ashalaja',
    description:
      'Join us for Thanksgiving, Worship, and Praise with the Upper Praise Choir.',
    image_url: shidafestImg,
    storage_path: null,
  },
];

export const DEFAULT_GALLERY = [
  {
    id: 'default-gal-1',
    title: 'Sunday Worship Gathering',
    description: 'Congregation lifting hands in praise inside the sanctuary.',
    media_type: 'image',
    media_url: heroWorshipImg,
    thumbnail_url: null,
    category: 'Worship',
    storage_path: null,
    created_at: '2025-11-01T10:00:00.000Z',
  },
  {
    id: 'default-gal-2',
    title: 'Church Family Fellowship',
    description: 'Warm moments of connection and joy after Sunday service.',
    media_type: 'image',
    media_url: fellowshipImg,
    thumbnail_url: null,
    category: 'Fellowship',
    storage_path: null,
    created_at: '2025-10-25T10:00:00.000Z',
  },
  {
    id: 'default-gal-3',
    title: 'Upper Praise Choir',
    description: 'Leading the congregation in celebratory songs of thanksgiving.',
    media_type: 'image',
    media_url: choirImg,
    thumbnail_url: null,
    category: 'Worship',
    storage_path: null,
    created_at: '2025-10-18T10:00:00.000Z',
  },
  {
    id: 'default-gal-4',
    title: 'Evening Prayer Night',
    description: 'Believers gathered in focused intercession and quiet reverence.',
    media_type: 'image',
    media_url: prayerNightImg,
    thumbnail_url: null,
    category: 'Prayer',
    storage_path: null,
    created_at: '2025-10-12T10:00:00.000Z',
  },
  {
    id: 'default-gal-5',
    title: 'The Word at the Pulpit',
    description: 'Rooted in Scripture and faithful teaching each week.',
    media_type: 'image',
    media_url: historyBibleImg,
    thumbnail_url: null,
    category: 'Sanctuary',
    storage_path: null,
    created_at: '2025-10-04T10:00:00.000Z',
  },
  {
    id: 'default-gal-6',
    title: 'Shidafest Celebration Flyer',
    description: 'Annual thanksgiving, worship, and praise gathering.',
    media_type: 'image',
    media_url: shidafestImg,
    thumbnail_url: null,
    category: 'Events',
    storage_path: null,
    created_at: '2025-11-10T10:00:00.000Z',
  },
];

export const DEFAULT_SITE_SETTINGS = {
  id: 'default',
  announcement_enabled: false,
  announcement_text: '',
  announcement_link_label: 'View Events',
  announcement_link_url: '/events',
  live_enabled: false,
  live_title: 'Sunday Worship Service — Live Now',
  live_stream_url: CHURCH_INFO.social.facebook,
  countdown_enabled: true,
  countdown_label: 'Next Sunday Morning Worship',
  countdown_day: 0,
  countdown_time: '10:00',
};

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not connected yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and run supabase/schema.sql in your Supabase SQL Editor.'
    );
  }
  return supabase;
}

export async function checkIsAdmin(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return false;
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

export async function uploadMediaFile(file, folder = 'gallery') {
  const client = requireSupabase();
  const safeExt = (file.name.split('.').pop() || 'bin')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 8);
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${safeExt}`;
  const storagePath = `${folder}/${uniqueName}`;

  const { error: uploadError } = await client.storage
    .from('church-media')
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'File upload failed.');
  }

  const { data } = client.storage.from('church-media').getPublicUrl(storagePath);
  return {
    publicUrl: data.publicUrl,
    storagePath,
  };
}

export async function removeStorageFile(storagePath) {
  if (!storagePath || !isSupabaseConfigured || !supabase) return;
  await supabase.storage.from('church-media').remove([storagePath]);
}

// --- Gallery ---
export async function fetchGalleryItems() {
  if (!isSupabaseConfigured || !supabase) return DEFAULT_GALLERY;
  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error('Unable to load gallery items.');
  return data || [];
}

export async function createGalleryItem(item) {
  const client = requireSupabase();
  if (!isSafeMediaUrl(item.media_url)) {
    throw new Error('Please provide a valid HTTP or HTTPS media URL.');
  }
  const { data, error } = await client
    .from('gallery_items')
    .insert({
      title: item.title.trim(),
      description: (item.description || '').trim(),
      media_type: item.media_type,
      media_url: item.media_url.trim(),
      storage_path: item.storage_path || null,
      thumbnail_url: item.thumbnail_url || null,
      category: (item.category || 'Worship').trim(),
    })
    .select()
    .single();
  if (error) throw new Error(error.message || 'Unable to add gallery item.');
  return data;
}

export async function updateGalleryItem(id, updates) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('gallery_items')
    .update({
      title: updates.title.trim(),
      description: (updates.description || '').trim(),
      category: (updates.category || 'Worship').trim(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message || 'Unable to update gallery item.');
  return data;
}

export async function deleteGalleryItem(item) {
  const client = requireSupabase();
  const { error } = await client.from('gallery_items').delete().eq('id', item.id);
  if (error) throw new Error(error.message || 'Unable to delete gallery item.');
  if (item.storage_path) {
    await removeStorageFile(item.storage_path);
  }
}

// --- Events ---
export async function fetchEvents() {
  if (!isSupabaseConfigured || !supabase) return DEFAULT_EVENTS;
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('event_date', { ascending: true });
  if (error) throw new Error('Unable to load events.');
  return data || [];
}

export async function createEvent(evt) {
  const client = requireSupabase();
  if (evt.image_url && !isSafeMediaUrl(evt.image_url)) {
    throw new Error('Please provide a valid HTTP or HTTPS image URL.');
  }
  const { data, error } = await client
    .from('events')
    .insert({
      title: evt.title.trim(),
      event_date: evt.event_date,
      event_time: evt.event_time.trim(),
      location: evt.location.trim(),
      description: (evt.description || '').trim(),
      image_url: evt.image_url ? evt.image_url.trim() : null,
      storage_path: evt.storage_path || null,
    })
    .select()
    .single();
  if (error) throw new Error(error.message || 'Unable to create event.');
  return data;
}

export async function updateEvent(id, evt) {
  const client = requireSupabase();
  if (evt.image_url && !isSafeMediaUrl(evt.image_url)) {
    throw new Error('Please provide a valid HTTP or HTTPS image URL.');
  }
  const { data, error } = await client
    .from('events')
    .update({
      title: evt.title.trim(),
      event_date: evt.event_date,
      event_time: evt.event_time.trim(),
      location: evt.location.trim(),
      description: (evt.description || '').trim(),
      image_url: evt.image_url ? evt.image_url.trim() : null,
      storage_path: evt.storage_path || null,
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message || 'Unable to update event.');
  return data;
}

export async function deleteEvent(item) {
  const client = requireSupabase();
  const { error } = await client.from('events').delete().eq('id', item.id);
  if (error) throw new Error(error.message || 'Unable to delete event.');
  if (item.storage_path) {
    await removeStorageFile(item.storage_path);
  }
}

// --- Services ---
export async function fetchServices() {
  if (!isSupabaseConfigured || !supabase) return DEFAULT_SERVICES;
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw new Error('Unable to load service schedule.');
  return data || [];
}

export async function createService(service) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('services')
    .insert({
      group_name: service.group_name.trim(),
      name: service.name.trim(),
      day_label: (service.day_label || '').trim(),
      time_label: service.time_label.trim(),
      description: (service.description || '').trim(),
      sort_order: Number(service.sort_order) || 0,
    })
    .select()
    .single();
  if (error) throw new Error(error.message || 'Unable to add service.');
  return data;
}

export async function updateService(id, service) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('services')
    .update({
      group_name: service.group_name.trim(),
      name: service.name.trim(),
      day_label: (service.day_label || '').trim(),
      time_label: service.time_label.trim(),
      description: (service.description || '').trim(),
      sort_order: Number(service.sort_order) || 0,
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message || 'Unable to update service.');
  return data;
}

export async function deleteService(id) {
  const client = requireSupabase();
  const { error } = await client.from('services').delete().eq('id', id);
  if (error) throw new Error(error.message || 'Unable to delete service.');
}

// --- Ministries ---
export async function fetchMinistries() {
  if (!isSupabaseConfigured || !supabase) return DEFAULT_MINISTRIES;
  const { data, error } = await supabase
    .from('ministries')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw new Error('Unable to load ministries.');
  return data || [];
}

export async function createMinistry(ministry) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('ministries')
    .insert({
      title: ministry.title.trim(),
      description: (ministry.description || '').trim(),
      icon_name: ministry.icon_name || 'heart',
      sort_order: Number(ministry.sort_order) || 0,
    })
    .select()
    .single();
  if (error) throw new Error(error.message || 'Unable to add ministry.');
  return data;
}

export async function deleteMinistry(id) {
  const client = requireSupabase();
  const { error } = await client.from('ministries').delete().eq('id', id);
  if (error) throw new Error(error.message || 'Unable to delete ministry.');
}

export async function updateMinistry(id, ministry) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('ministries')
    .update({
      title: ministry.title.trim(),
      description: (ministry.description || '').trim(),
      icon_name: ministry.icon_name || 'heart',
      sort_order: Number(ministry.sort_order) || 0,
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message || 'Unable to update ministry.');
  return data;
}

// --- Contact Messages ---
export async function submitContactMessage(payload) {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').insert({
    first_name: payload.first_name.trim(),
    last_name: payload.last_name.trim(),
    email: payload.email.trim(),
    message: payload.message.trim(),
    status: 'unread',
  });
  if (error) throw new Error(error.message || 'Unable to send message.');
}

export async function fetchContactMessages() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message || 'Unable to load messages.');
  return data || [];
}

export async function updateContactMessageStatus(id, status) {
  const client = requireSupabase();
  const { error } = await client
    .from('contact_messages')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message || 'Unable to update message.');
}

export async function deleteContactMessage(id) {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').delete().eq('id', id);
  if (error) throw new Error(error.message || 'Unable to delete message.');
}

// --- Site Settings (Announcements, Watch Live, Countdown) ---
export async function fetchSiteSettings() {
  if (!isSupabaseConfigured || !supabase) {
    return { settings: DEFAULT_SITE_SETTINGS, tableMissing: false };
  }
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    const msg = `${error.code || ''} ${error.message || ''}`.toLowerCase();
    const tableMissing =
      error.code === '42P01' ||
      error.code === 'PGRST205' ||
      msg.includes('could not find the table') ||
      msg.includes('does not exist');
    if (tableMissing) {
      return { settings: DEFAULT_SITE_SETTINGS, tableMissing: true };
    }
    return { settings: DEFAULT_SITE_SETTINGS, tableMissing: false };
  }

  return {
    settings: data ? { ...DEFAULT_SITE_SETTINGS, ...data } : DEFAULT_SITE_SETTINGS,
    tableMissing: false,
  };
}

export async function saveSiteSettings(updates) {
  const client = requireSupabase();

  const announcementUrl = (updates.announcement_link_url || '').trim();
  if (announcementUrl && !isSafeMediaUrl(announcementUrl)) {
    throw new Error('Announcement link must start with https://, http://, or / (internal page).');
  }

  const liveUrl = (updates.live_stream_url || '').trim();
  if (liveUrl && !isSafeMediaUrl(liveUrl)) {
    throw new Error('Live stream URL must be a valid https:// or http:// link.');
  }

  const payload = {
    id: 'default',
    announcement_enabled: Boolean(updates.announcement_enabled),
    announcement_text: (updates.announcement_text || '').trim().slice(0, 240),
    announcement_link_label: (updates.announcement_link_label || '').trim().slice(0, 40),
    announcement_link_url: announcementUrl,
    live_enabled: Boolean(updates.live_enabled),
    live_title: (updates.live_title || 'Sunday Worship Service').trim().slice(0, 120),
    live_stream_url: liveUrl,
    countdown_enabled: Boolean(updates.countdown_enabled),
    countdown_label: (updates.countdown_label || 'Next Sunday Morning Worship')
      .trim()
      .slice(0, 100),
    countdown_day: Math.min(6, Math.max(0, Number(updates.countdown_day) || 0)),
    countdown_time: /^([01]\d|2[0-3]):[0-5]\d$/.test(updates.countdown_time || '')
      ? updates.countdown_time
      : '10:00',
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await client
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    const msg = `${error.code || ''} ${error.message || ''}`.toLowerCase();
    if (
      error.code === '42P01' ||
      error.code === 'PGRST205' ||
      msg.includes('could not find the table') ||
      msg.includes('does not exist')
    ) {
      const err = new Error(
        'The site_settings table has not been created in Supabase yet. Run section 10 of supabase/schema.sql in your Supabase SQL Editor first.'
      );
      err.code = 'TABLE_MISSING';
      throw err;
    }
    throw new Error(error.message || 'Unable to save banner settings.');
  }

  return { ...DEFAULT_SITE_SETTINGS, ...data };
}

// --- Leaders (Pastors & Leadership) ---
function isTableMissingError(error) {
  const msg = `${error?.code || ''} ${error?.message || ''}`.toLowerCase();
  return (
    error?.code === '42P01' ||
    error?.code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

export async function fetchLeaders() {
  if (!isSupabaseConfigured || !supabase) {
    return { leaders: [], tableMissing: false };
  }
  const { data, error } = await supabase
    .from('leaders')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    if (isTableMissingError(error)) {
      return { leaders: [], tableMissing: true };
    }
    return { leaders: [], tableMissing: false };
  }

  return { leaders: data || [], tableMissing: false };
}

export async function createLeader(leader) {
  const client = requireSupabase();
  if (leader.photo_url && !isSafeMediaUrl(leader.photo_url)) {
    throw new Error('Please provide a valid HTTP or HTTPS photo URL.');
  }
  const { data, error } = await client
    .from('leaders')
    .insert({
      name: leader.name.trim(),
      role: leader.role.trim(),
      bio: (leader.bio || '').trim(),
      photo_url: leader.photo_url ? leader.photo_url.trim() : null,
      storage_path: leader.storage_path || null,
      sort_order: Number(leader.sort_order) || 0,
    })
    .select()
    .single();
  if (error) {
    if (isTableMissingError(error)) {
      const err = new Error(
        'The leaders table has not been created in Supabase yet. Run section 11 of supabase/schema.sql in your Supabase SQL Editor first.'
      );
      err.code = 'TABLE_MISSING';
      throw err;
    }
    throw new Error(error.message || 'Unable to add leader.');
  }
  return data;
}

export async function updateLeader(id, leader) {
  const client = requireSupabase();
  if (leader.photo_url && !isSafeMediaUrl(leader.photo_url)) {
    throw new Error('Please provide a valid HTTP or HTTPS photo URL.');
  }
  const { data, error } = await client
    .from('leaders')
    .update({
      name: leader.name.trim(),
      role: leader.role.trim(),
      bio: (leader.bio || '').trim(),
      photo_url: leader.photo_url ? leader.photo_url.trim() : null,
      storage_path: leader.storage_path || null,
      sort_order: Number(leader.sort_order) || 0,
    })
    .eq('id', id)
    .select()
    .single();
  if (error) {
    if (isTableMissingError(error)) {
      const err = new Error(
        'The leaders table has not been created in Supabase yet. Run section 11 of supabase/schema.sql in your Supabase SQL Editor first.'
      );
      err.code = 'TABLE_MISSING';
      throw err;
    }
    throw new Error(error.message || 'Unable to update leader.');
  }
  return data;
}

export async function deleteLeader(leader) {
  const client = requireSupabase();
  const { error } = await client.from('leaders').delete().eq('id', leader.id);
  if (error) throw new Error(error.message || 'Unable to remove leader.');
  if (leader.storage_path) {
    await removeStorageFile(leader.storage_path);
  }
}


