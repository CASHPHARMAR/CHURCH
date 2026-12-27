import React, { useState } from 'react';
import {
  Megaphone,
  Radio,
  Clock,
  Save,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { CHURCH_INFO, saveSiteSettings } from '../../lib/churchData';
import { WEEKDAYS } from '../../lib/mediaUtils';
import AnnouncementBanner from '../AnnouncementBanner';
import LiveCountdownBanner from '../LiveCountdownBanner';
import Button from '../Button';

const SITE_SETTINGS_SQL = `create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  announcement_enabled boolean not null default false,
  announcement_text text not null default '' check (char_length(announcement_text) <= 240),
  announcement_link_label text not null default '' check (char_length(announcement_link_label) <= 40),
  announcement_link_url text not null default '' check (char_length(announcement_link_url) <= 500),
  live_enabled boolean not null default false,
  live_title text not null default 'Sunday Worship Service' check (char_length(live_title) <= 120),
  live_stream_url text not null default '' check (char_length(live_stream_url) <= 500),
  countdown_enabled boolean not null default true,
  countdown_label text not null default 'Next Sunday Morning Worship' check (char_length(countdown_label) <= 100),
  countdown_day integer not null default 0 check (countdown_day between 0 and 6),
  countdown_time text not null default '10:00' check (countdown_time ~ '^([01]\\d|2[0-3]):[0-5]\\d$'),
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Site settings are publicly viewable" on public.site_settings;
create policy "Site settings are publicly viewable"
  on public.site_settings for select using (true);

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
  on public.site_settings for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete site settings" on public.site_settings;
create policy "Admins can delete site settings"
  on public.site_settings for delete to authenticated
  using (public.is_admin());

insert into public.site_settings (id) values ('default') on conflict (id) do nothing;`;

const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
      checked
        ? 'bg-secondary border-secondary'
        : 'bg-primary border-white/25'
    }`}
  >
    <span
      className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

const BannersManager = ({
  settings,
  tableMissing,
  onSaved,
  onTableCreated,
}) => {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SITE_SETTINGS_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not copy automatically. Copy section 10 from supabase/schema.sql.',
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (form.announcement_enabled && !form.announcement_text.trim()) {
      setFeedback({
        type: 'error',
        message: 'Enter an announcement message or turn off the announcement banner.',
      });
      return;
    }

    if (form.live_enabled && !form.live_stream_url.trim()) {
      setFeedback({
        type: 'error',
        message: 'Enter a live stream URL before turning on the Watch Live banner.',
      });
      return;
    }

    setSaving(true);
    try {
      const saved = await saveSiteSettings(form);
      setForm(saved);
      if (onSaved) onSaved(saved);
      if (onTableCreated) onTableCreated();
      setFeedback({
        type: 'success',
        message: 'Banner settings saved and updated across the website.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save banner settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {tableMissing && (
        <div className="bg-surface border border-accent/50 rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-accent">
                One-Time Database Setup Needed
              </p>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Run section 10 of <code className="text-white">supabase/schema.sql</code> in
                your Supabase SQL Editor to enable saving banner changes. Until then, the
                default Sunday 10:00 AM GMT countdown still runs automatically.
              </p>
            </div>
            <Button type="button" variant="outlineGold" size="sm" onClick={handleCopySql}>
              {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSql ? 'Copied SQL' : 'Copy SQL'}
            </Button>
          </div>
        </div>
      )}

      {/* Live Preview */}
      <div className="space-y-3">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-slate-400">
          Live Preview
        </p>
        <div className="space-y-3">
          {form.announcement_enabled && form.announcement_text.trim() ? (
            <div className="rounded-xl overflow-hidden border border-white/10">
              <AnnouncementBanner previewSettings={form} />
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 bg-surface/50 px-5 py-3 text-xs text-slate-400">
              Announcement banner is currently hidden. Toggle it on below to preview.
            </div>
          )}

          {form.live_enabled || form.countdown_enabled ? (
            <LiveCountdownBanner previewSettings={form} variant="preview" />
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 bg-surface/50 px-5 py-3 text-xs text-slate-400">
              Both Watch Live and Countdown banners are currently hidden.
            </div>
          )}
        </div>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {feedback.message && (
          <div
            role="status"
            className={`flex items-start gap-2.5 p-3.5 rounded-lg text-sm border ${
              feedback.type === 'success'
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                : 'bg-red-950/50 border-red-500/40 text-red-100'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Card 1: Announcement Banner */}
        <div className="bg-surface border border-white/10 rounded-xl p-6 md:p-7 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-lg bg-primary border border-white/10 flex items-center justify-center text-accent shrink-0">
                <Megaphone className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-white">
                  Announcements Banner
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Dismissible gold bar shown at the top of all public pages.
                </p>
              </div>
            </div>
            <Toggle
              checked={Boolean(form.announcement_enabled)}
              onChange={(val) => updateField('announcement_enabled', val)}
              label="Enable announcement banner"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="announcement-text"
                className="text-xs font-medium text-slate-300"
              >
                Announcement Message
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {(form.announcement_text || '').length}/240
              </span>
            </div>
            <input
              id="announcement-text"
              type="text"
              maxLength={240}
              value={form.announcement_text}
              onChange={(e) => updateField('announcement_text', e.target.value)}
              placeholder="Special All-Night Prayer Service this Friday at 10:00 PM — all are welcome!"
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="announcement-link-label"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Button Label (optional)
              </label>
              <input
                id="announcement-link-label"
                type="text"
                maxLength={40}
                value={form.announcement_link_label}
                onChange={(e) => updateField('announcement_link_label', e.target.value)}
                placeholder="View Events"
                className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
            </div>
            <div>
              <label
                htmlFor="announcement-link-url"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Link URL (optional — e.g. /events or https://...)
              </label>
              <input
                id="announcement-link-url"
                type="text"
                maxLength={500}
                value={form.announcement_link_url}
                onChange={(e) => updateField('announcement_link_url', e.target.value)}
                placeholder="/events"
                className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {[
                  { label: '/events', text: 'View Events' },
                  { label: '/services', text: 'Service Times' },
                  { label: '/contact', text: 'Plan Your Visit' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      updateField('announcement_link_url', preset.label);
                      if (!form.announcement_link_label.trim()) {
                        updateField('announcement_link_label', preset.text);
                      }
                    }}
                    className="text-[11px] text-slate-300 hover:text-accent border border-white/10 hover:border-accent/40 rounded px-2 py-0.5 cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Watch Live Banner */}
        <div className="bg-surface border border-white/10 rounded-xl p-6 md:p-7 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-lg bg-primary border border-white/10 flex items-center justify-center text-secondary shrink-0">
                <Radio className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-white">
                  Watch Live Broadcast
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  When turned on, replaces the countdown banner on Home and Sermons with a
                  live stream link.
                </p>
              </div>
            </div>
            <Toggle
              checked={Boolean(form.live_enabled)}
              onChange={(val) => updateField('live_enabled', val)}
              label="Enable Watch Live banner"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="live-title" className="block text-xs font-medium text-slate-300 mb-2">
                Stream Title
              </label>
              <input
                id="live-title"
                type="text"
                maxLength={120}
                value={form.live_title}
                onChange={(e) => updateField('live_title', e.target.value)}
                placeholder="Sunday Worship Service — Live Now"
                className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="live-url" className="block text-xs font-medium text-slate-300 mb-2">
                Live Stream URL (Facebook, YouTube, TikTok...)
              </label>
              <input
                id="live-url"
                type="url"
                maxLength={500}
                value={form.live_stream_url}
                onChange={(e) => updateField('live_stream_url', e.target.value)}
                placeholder="https://www.facebook.com/..."
                className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {[
                  { name: 'Facebook', url: CHURCH_INFO.social.facebook },
                  { name: 'Instagram', url: CHURCH_INFO.social.instagram },
                  { name: 'TikTok', url: CHURCH_INFO.social.tiktok },
                ].map((social) => (
                  <button
                    key={social.name}
                    type="button"
                    onClick={() => updateField('live_stream_url', social.url)}
                    className="text-[11px] text-slate-300 hover:text-accent border border-white/10 hover:border-accent/40 rounded px-2 py-0.5 cursor-pointer transition-colors"
                  >
                    Use {social.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Sunday Countdown */}
        <div className="bg-surface border border-white/10 rounded-xl p-6 md:p-7 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-lg bg-primary border border-white/10 flex items-center justify-center text-accent shrink-0">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-white">
                  Sunday Service Countdown
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Automatically counts down in Ghana time (GMT / Africa/Accra) whenever Watch
                  Live is off.
                </p>
              </div>
            </div>
            <Toggle
              checked={Boolean(form.countdown_enabled)}
              onChange={(val) => updateField('countdown_enabled', val)}
              label="Enable service countdown banner"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label
                htmlFor="countdown-label"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Countdown Label
              </label>
              <input
                id="countdown-label"
                type="text"
                maxLength={100}
                value={form.countdown_label}
                onChange={(e) => updateField('countdown_label', e.target.value)}
                placeholder="Next Sunday Morning Worship"
                className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="countdown-day"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Service Day
              </label>
              <select
                id="countdown-day"
                value={form.countdown_day}
                onChange={(e) => updateField('countdown_day', Number(e.target.value))}
                className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white focus:border-accent"
              >
                {WEEKDAYS.map((day, idx) => (
                  <option key={day} value={idx}>
                    {day}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="countdown-time"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Start Time (GMT)
              </label>
              <input
                id="countdown-time"
                type="time"
                value={form.countdown_time}
                onChange={(e) => updateField('countdown_time', e.target.value)}
                className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-accent"
              />
            </div>
          </div>
        </div>

        <Button type="submit" disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? 'Saving Settings...' : 'Save Banner Settings'}
        </Button>
      </form>
    </div>
  );
};

export default BannersManager;
