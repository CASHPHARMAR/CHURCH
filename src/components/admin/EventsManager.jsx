import React, { useState, useRef, useMemo } from 'react';
import {
  Calendar,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Search,
  X,
} from 'lucide-react';
import {
  createEvent,
  updateEvent,
  deleteEvent,
  uploadMediaFile,
  CHURCH_LOGO_URL,
} from '../../lib/churchData';
import {
  formatEventDate,
  isPastEvent,
  isSafeMediaUrl,
  validateUploadFile,
} from '../../lib/mediaUtils';
import MediaImage from '../MediaImage';
import Button from '../Button';

const EMPTY_FORM = {
  title: '',
  event_date: '',
  event_time: '',
  location: 'Church Auditorium, Upper Room, Amasaman, Ashalaja',
  description: '',
  image_url: '',
};

const EventsManager = ({ events, onChanged }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [existingStoragePath, setExistingStoragePath] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const fileRef = useRef(null);

  const updateImageFile = (file) => {
    setImageFile(file);
    setFilePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : '';
    });
  };

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return events;
    return events.filter(
      (evt) =>
        evt.title?.toLowerCase().includes(query) ||
        evt.location?.toLowerCase().includes(query) ||
        evt.description?.toLowerCase().includes(query)
    );
  }, [events, searchQuery]);

  const activePreviewUrl =
    filePreviewUrl || (isSafeMediaUrl(form.image_url) ? form.image_url.trim() : '');

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setExistingStoragePath(null);
    updateImageFile(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const startEdit = (evt) => {
    setEditingId(evt.id);
    setExistingStoragePath(evt.storage_path || null);
    setForm({
      title: evt.title || '',
      event_date: evt.event_date || '',
      event_time: evt.event_time || '',
      location: evt.location || '',
      description: evt.description || '',
      image_url: evt.image_url || '',
    });
    updateImageFile(null);
    if (fileRef.current) fileRef.current.value = '';
    setFeedback({ type: '', message: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!form.title.trim() || !form.event_date || !form.event_time.trim() || !form.location.trim()) {
      setFeedback({ type: 'error', message: 'Title, date, time, and location are required.' });
      return;
    }

    if (imageFile) {
      const fileError = validateUploadFile(imageFile, 'image');
      if (fileError) {
        setFeedback({ type: 'error', message: fileError });
        return;
      }
    } else if (form.image_url && !isSafeMediaUrl(form.image_url)) {
      setFeedback({ type: 'error', message: 'Please provide a valid http:// or https:// image URL.' });
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = form.image_url.trim() || null;
      let storagePath = existingStoragePath;

      if (imageFile) {
        const uploaded = await uploadMediaFile(imageFile, 'events');
        imageUrl = uploaded.publicUrl;
        storagePath = uploaded.storagePath;
      }

      const payload = {
        title: form.title,
        event_date: form.event_date,
        event_time: form.event_time,
        location: form.location,
        description: form.description,
        image_url: imageUrl,
        storage_path: storagePath,
      };

      if (editingId) {
        await updateEvent(editingId, payload);
        setFeedback({ type: 'success', message: 'Event updated successfully.' });
      } else {
        await createEvent(payload);
        setFeedback({ type: 'success', message: 'New event added to the calendar.' });
      }
      resetForm();
      await onChanged();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save event.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (evt) => {
    setDeletingId(evt.id);
    setFeedback({ type: '', message: '' });
    try {
      await deleteEvent(evt);
      setConfirmDeleteId(null);
      if (editingId === evt.id) resetForm();
      await onChanged();
      setFeedback({ type: 'success', message: 'Event deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete event.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-10">
      <form
        onSubmit={handleSubmit}
        className="bg-surface border border-white/10 rounded-xl p-6 md:p-8 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              {editingId ? 'Edit Event' : 'Add New Event'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Events appear on the Events page and highlight the next gathering on Home.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
              Cancel Edit
            </button>
          )}
        </div>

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Event Title
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Youth Revival Night"
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Location
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Date
            </label>
            <input
              type="date"
              required
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white focus:border-accent tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Time
            </label>
            <input
              type="text"
              required
              maxLength={60}
              value={form.event_time}
              onChange={(e) => setForm({ ...form, event_time: e.target.value })}
              placeholder="8:00 AM"
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-2">
            Description
          </label>
          <textarea
            rows={3}
            maxLength={1000}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Share what guests can expect at this event."
            className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Upload Flyer / Photo (optional)
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => updateImageFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-white hover:file:bg-secondary-hover file:cursor-pointer"
              />
              {imageFile && (
                <button
                  type="button"
                  onClick={() => {
                    updateImageFile(null);
                    if (fileRef.current) fileRef.current.value = '';
                  }}
                  className="mt-1.5 text-xs text-accent hover:underline cursor-pointer"
                >
                  Clear selected flyer
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Or Paste Image URL (optional)
              </label>
              <input
                type="url"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="https://example.com/flyer.jpg"
                className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col items-start lg:items-end gap-1">
            <span className="text-[11px] text-slate-400">
              {activePreviewUrl ? 'Flyer preview' : 'Default logo preview'}
            </span>
            <div
              className={`w-36 h-24 rounded-lg overflow-hidden border border-white/15 flex items-center justify-center ${
                activePreviewUrl ? 'bg-surface-deep' : 'bg-white p-2'
              }`}
            >
              {activePreviewUrl ? (
                <MediaImage
                  src={activePreviewUrl}
                  alt="Event flyer preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={CHURCH_LOGO_URL}
                  alt="Church logo fallback"
                  className="w-16 h-16 object-contain"
                />
              )}
            </div>
          </div>
        </div>

        <Button type="submit" disabled={submitting}>
          {editingId ? <Upload className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Add Event'}
        </Button>
      </form>

      {/* Events List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-white tabular-nums">
            Scheduled Events ({filteredEvents.length})
          </h3>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events..."
              className="bg-surface border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:border-accent w-52"
            />
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-surface p-10 text-center text-sm text-slate-300">
            {searchQuery ? 'No events match your search.' : 'No events scheduled yet.'}
          </div>
        ) : (
          filteredEvents.map((evt) => {
            const past = isPastEvent(evt.event_date);
            const usingLogo = !evt.image_url;
            return (
              <div
                key={evt.id}
                className="bg-surface border border-white/10 rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <div
                  className={`w-full sm:w-28 h-24 rounded-lg overflow-hidden shrink-0 flex items-center justify-center ${
                    usingLogo ? 'bg-white p-2' : 'bg-surface-deep'
                  }`}
                >
                  {usingLogo ? (
                    <img
                      src={CHURCH_LOGO_URL}
                      alt={evt.title}
                      className="w-16 h-16 object-contain"
                    />
                  ) : (
                    <MediaImage
                      src={evt.image_url}
                      alt={evt.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={evt.title}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className={past ? 'text-slate-400' : 'text-emerald-300 font-semibold'}>
                      {past ? 'Past' : 'Upcoming'}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-accent inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatEventDate(evt.event_date).full} · {evt.event_time}
                    </span>
                  </p>
                  <h4 className="text-base font-semibold text-white mt-0.5 truncate">
                    {evt.title}
                  </h4>
                  <p className="text-xs text-slate-400 truncate">{evt.location}</p>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {confirmDeleteId === evt.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={deletingId === evt.id}
                        onClick={() => handleDelete(evt)}
                      >
                        {deletingId === evt.id ? 'Removing...' : 'Confirm'}
                      </Button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(evt)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-200 hover:text-accent hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(evt.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-red-300 hover:text-white hover:bg-red-600/80 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default EventsManager;
