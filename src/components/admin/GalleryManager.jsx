import React, { useState, useRef } from 'react';
import { Upload, Link2, Trash2, Play, Image as ImageIcon, Video, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  createGalleryItem,
  deleteGalleryItem,
  uploadMediaFile,
  CHURCH_ASSETS,
} from '../../lib/churchData';
import {
  validateUploadFile,
  isSafeMediaUrl,
  getVideoEmbedInfo,
} from '../../lib/mediaUtils';
import MediaImage from '../MediaImage';
import Button from '../Button';

const CATEGORIES = ['Worship', 'Fellowship', 'Prayer', 'Events', 'Youth', 'Outreach', 'Sanctuary'];

const GalleryManager = ({ items, onChanged }) => {
  const [mediaType, setMediaType] = useState('image'); // 'image' | 'video'
  const [sourceMode, setSourceMode] = useState('upload'); // 'upload' | 'url'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Worship');
  const [description, setDescription] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fileInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const visibleItems =
    filter === 'all' ? items : items.filter((item) => item.media_type === filter);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setMediaUrl('');
    setThumbnailUrl('');
    setSelectedFile(null);
    setThumbFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (thumbInputRef.current) thumbInputRef.current.value = '';
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!title.trim()) {
      setFeedback({ type: 'error', message: 'Please enter a title for this item.' });
      return;
    }

    let finalUrl = mediaUrl.trim();
    let storagePath = null;
    let finalThumb = thumbnailUrl.trim() || null;

    if (sourceMode === 'upload') {
      const fileError = validateUploadFile(selectedFile, mediaType);
      if (fileError) {
        setFeedback({ type: 'error', message: fileError });
        return;
      }
    } else {
      if (!isSafeMediaUrl(finalUrl)) {
        setFeedback({
          type: 'error',
          message: 'Please enter a valid http:// or https:// media URL.',
        });
        return;
      }
      if (finalThumb && !isSafeMediaUrl(finalThumb)) {
        setFeedback({
          type: 'error',
          message: 'Thumbnail URL must be a valid http:// or https:// URL.',
        });
        return;
      }
    }

    if (mediaType === 'video' && thumbFile) {
      const thumbError = validateUploadFile(thumbFile, 'image');
      if (thumbError) {
        setFeedback({ type: 'error', message: `Thumbnail: ${thumbError}` });
        return;
      }
    }

    setSubmitting(true);
    try {
      if (sourceMode === 'upload') {
        const uploaded = await uploadMediaFile(selectedFile, 'gallery');
        finalUrl = uploaded.publicUrl;
        storagePath = uploaded.storagePath;
      }

      if (mediaType === 'video' && thumbFile) {
        const uploadedThumb = await uploadMediaFile(thumbFile, 'gallery-thumbs');
        finalThumb = uploadedThumb.publicUrl;
      } else if (mediaType === 'video' && !finalThumb) {
        const embed = getVideoEmbedInfo(finalUrl);
        if (embed?.thumbnailUrl) {
          finalThumb = embed.thumbnailUrl;
        }
      }

      await createGalleryItem({
        title,
        description,
        media_type: mediaType,
        media_url: finalUrl,
        storage_path: storagePath,
        thumbnail_url: finalThumb,
        category,
      });

      resetForm();
      await onChanged();
      setFeedback({
        type: 'success',
        message: `${mediaType === 'video' ? 'Video' : 'Photo'} added to the gallery.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save gallery item.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    setDeletingId(item.id);
    setFeedback({ type: '', message: '' });
    try {
      await deleteGalleryItem(item);
      setConfirmDeleteId(null);
      await onChanged();
      setFeedback({ type: 'success', message: 'Gallery item removed.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete item.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-10">
      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="bg-surface border border-white/10 rounded-xl p-6 md:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Add Photo or Video
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Uploads appear immediately on the public Gallery page.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-primary rounded-lg border border-white/10 self-start">
            <button
              type="button"
              onClick={() => {
                setMediaType('image');
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mediaType === 'image' ? 'bg-secondary text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Photo
            </button>
            <button
              type="button"
              onClick={() => {
                setMediaType('video');
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mediaType === 'video' ? 'bg-secondary text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              Video
            </button>
          </div>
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
              Title
            </label>
            <input
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={mediaType === 'video' ? 'Sunday Praise Highlight' : 'Thanksgiving Worship'}
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white focus:border-accent"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-2">
            Caption / Description (optional)
          </label>
          <textarea
            rows={2}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description shown beneath the photo or video."
            className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
          />
        </div>

        {/* Source mode toggle */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-slate-300">Source:</span>
            <button
              type="button"
              onClick={() => setSourceMode('upload')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                sourceMode === 'upload'
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('url')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                sourceMode === 'url'
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              {mediaType === 'video' ? 'YouTube / Vimeo / Video URL' : 'Image URL'}
            </button>
          </div>

          {sourceMode === 'upload' ? (
            <div className="rounded-lg border border-dashed border-white/25 bg-primary/60 p-5">
              <label className="block text-sm text-slate-200 font-medium mb-2">
                {mediaType === 'video'
                  ? 'Choose Video File (MP4, WebM, OGG, MOV — max 50 MB)'
                  : 'Choose Photo File (JPG, PNG, WebP, GIF — max 10 MB)'}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept={
                  mediaType === 'video'
                    ? 'video/mp4,video/webm,video/ogg,video/quicktime'
                    : 'image/jpeg,image/png,image/webp,image/gif'
                }
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-white hover:file:bg-secondary-hover file:cursor-pointer"
              />
              {selectedFile && (
                <p className="text-xs text-accent mt-2 tabular-nums">
                  Selected: {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                {mediaType === 'video'
                  ? 'YouTube, Vimeo, or Direct Video URL'
                  : 'Direct Image URL'}
              </label>
              <input
                type="url"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder={
                  mediaType === 'video'
                    ? 'https://www.youtube.com/watch?v=...'
                    : 'https://example.com/photo.jpg'
                }
                className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
            </div>
          )}

          {mediaType === 'video' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Custom Thumbnail Image Upload (optional)
                </label>
                <input
                  ref={thumbInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-surface file:text-white hover:file:bg-white/15 file:cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Or Thumbnail URL (auto-filled for YouTube links)
                </label>
                <input
                  type="url"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://example.com/cover.jpg"
                  className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2 text-sm text-white placeholder-slate-400 focus:border-accent"
                />
              </div>
            </div>
          )}
        </div>

        <Button type="submit" disabled={submitting}>
          <Upload className="w-4 h-4" />
          {submitting
            ? 'Uploading...'
            : mediaType === 'video'
            ? 'Add Video to Gallery'
            : 'Add Photo to Gallery'}
        </Button>
      </form>

      {/* Existing Media List */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h3 className="font-display text-xl font-semibold text-white tabular-nums">
            Published Media ({visibleItems.length})
          </h3>
          <div className="inline-flex items-center gap-1 p-1 bg-surface rounded-lg border border-white/10">
            {[
              { id: 'all', label: 'All' },
              { id: 'image', label: 'Photos' },
              { id: 'video', label: 'Videos' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors ${
                  filter === tab.id ? 'bg-secondary text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-surface p-10 text-center text-sm text-slate-300">
            No items found in this view.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleItems.map((item) => {
              const isVideo = item.media_type === 'video';
              const embed = isVideo ? getVideoEmbedInfo(item.media_url) : null;
              const thumb = isVideo
                ? item.thumbnail_url || embed?.thumbnailUrl || CHURCH_ASSETS.heroWorship
                : item.media_url;

              return (
                <div
                  key={item.id}
                  className="bg-surface border border-white/10 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-surface-deep">
                    <MediaImage
                      src={thumb}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={item.title}
                    />
                    {isVideo && (
                      <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                        <span className="w-10 h-10 rounded-full bg-secondary/95 text-white flex items-center justify-center">
                          <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        {item.category} · {isVideo ? 'Video' : 'Photo'}
                      </p>
                      <h4 className="text-sm font-semibold text-white mt-0.5 truncate">
                        {item.title}
                      </h4>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                      {confirmDeleteId === item.id ? (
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
                            disabled={deletingId === item.id}
                            onClick={() => handleDelete(item)}
                          >
                            {deletingId === item.id ? 'Removing...' : 'Confirm Delete'}
                          </Button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-red-300 hover:text-white hover:bg-red-600/80 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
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

export default GalleryManager;
