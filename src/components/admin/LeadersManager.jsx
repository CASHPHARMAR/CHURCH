import React, { useState, useRef } from 'react';
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Copy,
  Check,
  X,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  createLeader,
  updateLeader,
  deleteLeader,
  uploadMediaFile,
  CHURCH_LOGO_URL,
} from '../../lib/churchData';
import { isSafeMediaUrl, validateUploadFile } from '../../lib/mediaUtils';
import MediaImage from '../MediaImage';
import Button from '../Button';

const LEADERS_SQL = `create table if not exists public.leaders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  role text not null check (char_length(role) between 1 and 100),
  bio text not null default '' check (char_length(bio) <= 600),
  photo_url text check (photo_url is null or char_length(photo_url) <= 1000),
  storage_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_leaders_order on public.leaders (sort_order asc, created_at asc);

alter table public.leaders enable row level security;

drop policy if exists "Leaders are publicly viewable" on public.leaders;
create policy "Leaders are publicly viewable"
  on public.leaders for select using (true);

drop policy if exists "Admins can insert leaders" on public.leaders;
create policy "Admins can insert leaders"
  on public.leaders for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update leaders" on public.leaders;
create policy "Admins can update leaders"
  on public.leaders for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete leaders" on public.leaders;
create policy "Admins can delete leaders"
  on public.leaders for delete to authenticated
  using (public.is_admin());`;

const EMPTY_FORM = {
  name: '',
  role: '',
  bio: '',
  photo_url: '',
  sort_order: 10,
};

const LeadersManager = ({ leaders, tableMissing, onChanged, onTableCreated }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [existingStoragePath, setExistingStoragePath] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fileRef = useRef(null);

  const updatePhotoFile = (file) => {
    setPhotoFile(file);
    setFilePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : '';
    });
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setExistingStoragePath(null);
    updatePhotoFile(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const startEdit = (leader) => {
    setConfirmDeleteId(null);
    setEditingId(leader.id);
    setExistingStoragePath(leader.storage_path || null);
    setForm({
      name: leader.name || '',
      role: leader.role || '',
      bio: leader.bio || '',
      photo_url: leader.photo_url || '',
      sort_order: leader.sort_order ?? 0,
    });
    updatePhotoFile(null);
    if (fileRef.current) fileRef.current.value = '';
    setFeedback({ type: '', message: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(LEADERS_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not copy automatically. Copy section 11 from supabase/schema.sql.',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!form.name.trim() || !form.role.trim()) {
      setFeedback({ type: 'error', message: 'Name and role/title are required.' });
      return;
    }

    if (photoFile) {
      const fileError = validateUploadFile(photoFile, 'image');
      if (fileError) {
        setFeedback({ type: 'error', message: fileError });
        return;
      }
    } else if (form.photo_url && !isSafeMediaUrl(form.photo_url)) {
      setFeedback({
        type: 'error',
        message: 'Please provide a valid http:// or https:// photo URL.',
      });
      return;
    }

    setSubmitting(true);
    try {
      let photoUrl = form.photo_url.trim() || null;
      let storagePath = existingStoragePath;

      if (photoFile) {
        const uploaded = await uploadMediaFile(photoFile, 'leaders');
        photoUrl = uploaded.publicUrl;
        storagePath = uploaded.storagePath;
      }

      const payload = {
        name: form.name,
        role: form.role,
        bio: form.bio,
        photo_url: photoUrl,
        storage_path: storagePath,
        sort_order: form.sort_order,
      };

      if (editingId) {
        await updateLeader(editingId, payload);
        setFeedback({ type: 'success', message: 'Leader profile updated.' });
      } else {
        await createLeader(payload);
        setFeedback({ type: 'success', message: 'Leader added to the About page.' });
      }

      if (onTableCreated) onTableCreated();
      resetForm();
      await onChanged();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save leader profile.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (leader) => {
    setDeletingId(leader.id);
    setFeedback({ type: '', message: '' });
    try {
      await deleteLeader(leader);
      setConfirmDeleteId(null);
      if (editingId === leader.id) resetForm();
      await onChanged();
      setFeedback({ type: 'success', message: 'Leader profile removed.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete leader profile.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const activePreviewUrl =
    filePreviewUrl || (isSafeMediaUrl(form.photo_url) ? form.photo_url.trim() : '');

  return (
    <div className="space-y-10">
      {tableMissing && (
        <div className="bg-surface border border-accent/50 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-accent">
              One-Time Database Setup Needed
            </p>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Run section 11 of <code className="text-white">supabase/schema.sql</code> in
              your Supabase SQL Editor to create the <code className="text-white">leaders</code>{' '}
              table and start publishing pastor and elder profiles on the About page.
            </p>
          </div>
          <Button type="button" variant="outlineGold" size="sm" onClick={handleCopySql}>
            {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedSql ? 'Copied SQL' : 'Copy SQL'}
          </Button>
        </div>
      )}

      {/* Add / Edit Leader Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface border border-white/10 rounded-xl p-6 md:p-8 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              {editingId ? 'Edit Leader Profile' : 'Add Pastor or Leader'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Profiles appear in the Pastors &amp; Leadership section on the About page.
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

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-300 mb-2">Full Name</label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Rev. Daniel Mensah"
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>

          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Role / Title
            </label>
            <input
              type="text"
              required
              list="leader-role-options"
              maxLength={100}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="Head Pastor"
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
            <datalist id="leader-role-options">
              <option value="Head Pastor" />
              <option value="Associate Pastor" />
              <option value="Resident Pastor" />
              <option value="Elder" />
              <option value="Deacon" />
              <option value="Deaconess" />
              <option value="Youth Leader" />
              <option value="Choir Director" />
            </datalist>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-2">Order</label>
            <input
              type="number"
              min={0}
              max={999}
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-accent"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-slate-300">
              Short Bio (optional)
            </label>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {(form.bio || '').length}/600
            </span>
          </div>
          <textarea
            rows={3}
            maxLength={600}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="A brief introduction about their ministry and heart for the church."
            className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Upload Portrait Photo (optional)
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => updatePhotoFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-white hover:file:bg-secondary-hover file:cursor-pointer"
              />
              {photoFile && (
                <button
                  type="button"
                  onClick={() => {
                    updatePhotoFile(null);
                    if (fileRef.current) fileRef.current.value = '';
                  }}
                  className="mt-1.5 text-xs text-accent hover:underline cursor-pointer"
                >
                  Clear selected photo
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Or Paste Photo URL (optional)
              </label>
              <input
                type="url"
                value={form.photo_url}
                onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                placeholder="https://example.com/pastor.jpg"
                className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col items-start lg:items-end gap-1">
            <span className="text-[11px] text-slate-400">
              {activePreviewUrl ? 'Portrait preview' : 'Default crest preview'}
            </span>
            <div
              className={`w-28 h-24 rounded-lg overflow-hidden border border-white/15 flex items-center justify-center ${
                activePreviewUrl ? 'bg-surface-deep' : 'bg-white p-2'
              }`}
            >
              {activePreviewUrl ? (
                <MediaImage
                  src={activePreviewUrl}
                  alt="Leader portrait preview"
                  className="w-full h-full object-cover object-top"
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
          {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Add Leader'}
        </Button>
      </form>

      {/* Current Leaders List */}
      <div className="space-y-4">
        <h3 className="font-display text-xl font-semibold text-white tabular-nums">
          Leadership Directory ({leaders.length})
        </h3>
        {leaders.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-surface p-10 text-center">
            <Users className="w-8 h-8 text-accent mx-auto mb-3" />
            <p className="text-sm text-slate-300">No leaders added yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leaders.map((leader) => {
              const usingLogo = !leader.photo_url;
              return (
                <div
                  key={leader.id}
                  className="bg-surface border border-white/10 rounded-xl p-4 flex gap-4 items-center"
                >
                  <div
                    className={`w-20 h-20 rounded-lg overflow-hidden shrink-0 flex items-center justify-center ${
                      usingLogo ? 'bg-white p-1.5' : 'bg-surface-deep'
                    }`}
                  >
                    {usingLogo ? (
                      <img
                        src={CHURCH_LOGO_URL}
                        alt={leader.name}
                        className="w-14 h-14 object-contain"
                      />
                    ) : (
                      <MediaImage
                        src={leader.photo_url}
                        alt={leader.name}
                        className="w-full h-full object-cover object-top"
                        fallbackTitle={leader.name}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-accent truncate">{leader.role}</p>
                    <h4 className="text-base font-semibold text-white truncate">
                      {leader.name}
                    </h4>
                    {leader.bio && (
                      <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">{leader.bio}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    {confirmDeleteId === leader.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs text-slate-300 hover:text-white cursor-pointer px-1.5"
                        >
                          Cancel
                        </button>
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={deletingId === leader.id}
                          onClick={() => handleDelete(leader)}
                        >
                          {deletingId === leader.id ? '...' : 'Confirm'}
                        </Button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(leader)}
                          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-200 hover:text-accent hover:bg-white/5 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(leader.id)}
                          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-red-300 hover:text-white hover:bg-red-600/80 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadersManager;
