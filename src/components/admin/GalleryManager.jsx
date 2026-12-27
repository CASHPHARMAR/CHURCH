import React, { useState, useRef, useMemo } from 'react';
import {
  Upload,
  Link2,
  Trash2,
  Pencil,
  Check,
  X,
  Play,
  Image as ImageIcon,
  Video,
  Search,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  uploadMediaFile,
  CHURCH_LOGO_URL,
} from '../../lib/churchData';
import {
  validateUploadFile,
  isSafeMediaUrl,
  getVideoEmbedInfo,
} from '../../lib/mediaUtils';
import MediaImage from '../MediaImage';
import Button from '../Button';

const CATEGORIES = ['Worship', 'Fellowship', 'Prayer', 'Events', 'Youth', 'Outreach', 'Sanctuary'];
const MAX_BULK_PHOTOS = 20;

function titleFromFilename(name = '') {
  const base = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!base) return 'Church Photo';
  return base.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 140);
}

const GalleryManager = ({ items, onChanged }) => {
  const [mediaType, setMediaType] = useState('image'); // 'image' | 'video'
  const [sourceMode, setSourceMode] = useState('upload'); // 'upload' | 'url'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Worship');
  const [description, setDescription] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');

  // Multi-photo queue for bulk image uploads
  const [photoQueue, setPhotoQueue] = useState([]); // [{ id, file, title, previewUrl }]

  // Single video upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Edit existing item state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', category: 'Worship', description: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  // List filter & search
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fileInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const isBulkPhotoMode = mediaType === 'image' && sourceMode === 'upload';

  const updateSelectedFile = (file) => {
    setSelectedFile(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : '';
    });
  };

  const updateThumbFile = (file) => {
    setThumbFile(file);
    setThumbPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : '';
    });
  };

  const clearPhotoQueue = () => {
    setPhotoQueue((prev) => {
      prev.forEach((entry) => URL.revokeObjectURL(entry.previewUrl));
      return [];
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeQueuedPhoto = (id) => {
    setPhotoQueue((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const updateQueuedTitle = (id, nextTitle) => {
    setPhotoQueue((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, title: nextTitle } : entry))
    );
  };

  const appendPhotoFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const validEntries = [];
    const errors = [];

    for (const file of incoming) {
      const err = validateUploadFile(file, 'image');
      if (err) {
        errors.push(`${file.name}: ${err}`);
      } else {
        validEntries.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          file,
          title: titleFromFilename(file.name),
          previewUrl: URL.createObjectURL(file),
        });
      }
    }

    if (errors.length > 0) {
      setFeedback({ type: 'error', message: errors[0] });
    } else {
      setFeedback({ type: '', message: '' });
    }

    if (validEntries.length > 0) {
      setPhotoQueue((prev) => {
        const room = Math.max(0, MAX_BULK_PHOTOS - prev.length);
        const accepted = validEntries.slice(0, room);
        const overflow = validEntries.slice(room);
        overflow.forEach((e) => URL.revokeObjectURL(e.previewUrl));
        if (overflow.length > 0) {
          setFeedback({
            type: 'error',
            message: `You can queue up to ${MAX_BULK_PHOTOS} photos at a time.`,
          });
        }
        return [...prev, ...accepted];
      });
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType = filter === 'all' || item.media_type === filter;
      if (!matchesType) return false;
      if (!query) return true;
      return (
        item.title?.toLowerCase().includes(query) ||
        item.category?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
      );
    });
  }, [items, filter, searchQuery]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setMediaUrl('');
    setThumbnailUrl('');
    clearPhotoQueue();
    updateSelectedFile(null);
    updateThumbFile(null);
    setUploadStatus('');
    setUploadProgress({ current: 0, total: 0 });
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (thumbInputRef.current) thumbInputRef.current.value = '';
  };

  const applyVideoFile = (file) => {
    if (!file) return;
    const err = validateUploadFile(file, 'video');
    if (err) {
      setFeedback({ type: 'error', message: err });
      return;
    }
    setFeedback({ type: '', message: '' });
    updateSelectedFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;
    if (isBulkPhotoMode) {
      appendPhotoFiles(files);
    } else {
      applyVideoFile(files[0]);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    // --- Bulk / Multi-Photo Upload Flow ---
    if (isBulkPhotoMode) {
      if (photoQueue.length === 0) {
        setFeedback({ type: 'error', message: 'Please select at least one photo to upload.' });
        return;
      }

      setSubmitting(true);
      const total = photoQueue.length;
      setUploadProgress({ current: 0, total });

      let successCount = 0;
      const failedNames = [];
      const remainingQueue = [];

      for (let i = 0; i < photoQueue.length; i += 1) {
        const entry = photoQueue[i];
        const finalTitle =
          total === 1 && title.trim()
            ? title.trim()
            : entry.title.trim() || titleFromFilename(entry.file.name);

        setUploadProgress({ current: i + 1, total });
        setUploadStatus(`Uploading ${i + 1} of ${total}: ${finalTitle}...`);

        try {
          const uploaded = await uploadMediaFile(entry.file, 'gallery');
          await createGalleryItem({
            title: finalTitle,
            description,
            media_type: 'image',
            media_url: uploaded.publicUrl,
            storage_path: uploaded.storagePath,
            thumbnail_url: null,
            category,
          });
          URL.revokeObjectURL(entry.previewUrl);
          successCount += 1;
        } catch {
          failedNames.push(entry.file.name);
          remainingQueue.push(entry);
        }
      }

      setPhotoQueue(remainingQueue);
      setUploadStatus('');
      setUploadProgress({ current: 0, total: 0 });
      setSubmitting(false);

      if (successCount > 0) {
        await onChanged();
      }

      if (failedNames.length === 0) {
        setTitle('');
        setDescription('');
        setFeedback({
          type: 'success',
          message:
            successCount === 1
              ? 'Photo added to the gallery.'
              : `${successCount} photos added to the gallery.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message:
            successCount > 0
              ? `Uploaded ${successCount} photo(s), but failed: ${failedNames.join(', ')}. You can retry the remaining items.`
              : `Failed to upload: ${failedNames.join(', ')}. Please check your connection and try again.`,
        });
      }
      return;
    }

    // --- Single Video Upload / URL Flow ---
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
        setUploadStatus('Uploading video to storage...');
        const uploaded = await uploadMediaFile(selectedFile, 'gallery');
        finalUrl = uploaded.publicUrl;
        storagePath = uploaded.storagePath;
      }

      if (mediaType === 'video' && thumbFile) {
        setUploadStatus('Uploading video cover thumbnail...');
        const uploadedThumb = await uploadMediaFile(thumbFile, 'gallery-thumbs');
        finalThumb = uploadedThumb.publicUrl;
      } else if (mediaType === 'video' && !finalThumb) {
        const embed = getVideoEmbedInfo(finalUrl);
        if (embed?.thumbnailUrl) {
          finalThumb = embed.thumbnailUrl;
        }
      }

      setUploadStatus('Saving to gallery...');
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
      setUploadStatus('');
    }
  };

  const startEdit = (item) => {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditForm({
      title: item.title || '',
      category: item.category || 'Worship',
      description: item.description || '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ title: '', category: 'Worship', description: '' });
  };

  const handleSaveEdit = async (id) => {
    if (!editForm.title.trim()) {
      setFeedback({ type: 'error', message: 'Title cannot be empty.' });
      return;
    }
    setSavingEdit(true);
    setFeedback({ type: '', message: '' });
    try {
      await updateGalleryItem(id, editForm);
      cancelEdit();
      await onChanged();
      setFeedback({ type: 'success', message: 'Gallery item details updated.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to update item.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (item) => {
    setDeletingId(item.id);
    setFeedback({ type: '', message: '' });
    try {
      await deleteGalleryItem(item);
      setConfirmDeleteId(null);
      if (editingId === item.id) cancelEdit();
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

  const urlEmbedInfo =
    sourceMode === 'url' && mediaType === 'video' && isSafeMediaUrl(mediaUrl)
      ? getVideoEmbedInfo(mediaUrl)
      : null;

  const progressPct =
    uploadProgress.total > 0
      ? Math.round((uploadProgress.current / uploadProgress.total) * 100)
      : 0;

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
              Add Photos or Video
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Upload one or up to {MAX_BULK_PHOTOS} photos at once, or publish a video.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-primary rounded-lg border border-white/10 self-start">
            <button
              type="button"
              onClick={() => {
                setMediaType('image');
                updateSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mediaType === 'image' ? 'bg-secondary text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Photos
            </button>
            <button
              type="button"
              onClick={() => {
                setMediaType('video');
                clearPhotoQueue();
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
              {isBulkPhotoMode && photoQueue.length > 1
                ? 'Title (per-photo titles are editable below)'
                : isBulkPhotoMode
                ? 'Title (optional — auto-filled from filename)'
                : 'Title'}
            </label>
            <input
              type="text"
              required={!isBulkPhotoMode}
              disabled={isBulkPhotoMode && photoQueue.length > 1}
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isBulkPhotoMode && photoQueue.length > 1
                  ? `Editing ${photoQueue.length} individual titles below`
                  : mediaType === 'video'
                  ? 'Sunday Praise Highlight'
                  : 'Thanksgiving Worship'
              }
              className="w-full bg-primary border border-white/15 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Category {isBulkPhotoMode && photoQueue.length > 1 ? '(applied to all)' : ''}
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
            Caption / Description (optional{isBulkPhotoMode && photoQueue.length > 1 ? ', applied to all' : ''})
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
              {mediaType === 'image' ? 'Upload Photos (Bulk)' : 'Upload Video'}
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
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed p-6 transition-colors ${
                isDragging
                  ? 'border-accent bg-accent/10'
                  : 'border-white/25 bg-primary/60 hover:border-white/40'
              }`}
            >
              {isBulkPhotoMode ? (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-sm text-white font-medium flex items-center gap-2">
                        <Upload className="w-4 h-4 text-accent" />
                        {isDragging
                          ? 'Drop photos here to add them to the queue'
                          : 'Drag & drop multiple photos here, or browse'}
                      </p>
                      <p className="text-xs text-slate-400">
                        JPG, PNG, WebP, or GIF — up to 10 MB each (max {MAX_BULK_PHOTOS} photos
                        per batch)
                      </p>
                    </div>
                    {photoQueue.length > 0 && (
                      <button
                        type="button"
                        onClick={clearPhotoQueue}
                        disabled={submitting}
                        className="text-xs text-slate-300 hover:text-white underline cursor-pointer self-start sm:self-auto"
                      >
                        Clear Queue ({photoQueue.length})
                      </button>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => appendPhotoFiles(e.target.files)}
                    disabled={submitting}
                    className="block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-white hover:file:bg-secondary-hover file:cursor-pointer"
                  />

                  {/* Bulk Preview Queue */}
                  {photoQueue.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                      {photoQueue.map((entry) => (
                        <div
                          key={entry.id}
                          className="bg-surface border border-white/10 rounded-lg overflow-hidden flex flex-col"
                        >
                          <div className="relative aspect-[4/3] bg-surface-deep">
                            <img
                              src={entry.previewUrl}
                              alt={entry.title}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeQueuedPhoto(entry.id)}
                              disabled={submitting}
                              aria-label={`Remove ${entry.file.name}`}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-primary/90 text-white hover:bg-secondary flex items-center justify-center cursor-pointer transition-colors disabled:opacity-40"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="p-2.5 space-y-1.5">
                            <input
                              type="text"
                              maxLength={140}
                              disabled={submitting}
                              value={entry.title}
                              onChange={(e) => updateQueuedTitle(entry.id, e.target.value)}
                              aria-label={`Title for ${entry.file.name}`}
                              className="w-full bg-primary border border-white/15 rounded px-2.5 py-1.5 text-xs text-white focus:border-accent"
                            />
                            <p className="text-[11px] text-slate-400 truncate tabular-nums">
                              {entry.file.name} · {(entry.file.size / (1024 * 1024)).toFixed(2)}{' '}
                              MB
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col md:flex-row md:items-center gap-5">
                  <div className="flex-1 space-y-2">
                    <p className="text-sm text-white font-medium flex items-center gap-2">
                      <Upload className="w-4 h-4 text-accent" />
                      {isDragging
                        ? 'Drop video here to select'
                        : 'Drag & drop a video file here, or browse'}
                    </p>
                    <p className="text-xs text-slate-400">
                      MP4, WebM, OGG, or MOV — up to 50 MB
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/ogg,video/quicktime"
                      onChange={(e) => applyVideoFile(e.target.files?.[0] || null)}
                      className="block w-full pt-2 text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-white hover:file:bg-secondary-hover file:cursor-pointer"
                    />
                    {selectedFile && (
                      <div className="flex items-center gap-3 pt-1">
                        <p className="text-xs text-accent tabular-nums truncate">
                          {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)}{' '}
                          MB)
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            updateSelectedFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="text-xs text-slate-400 hover:text-white underline cursor-pointer shrink-0"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {previewUrl && (
                    <div className="w-full md:w-48 aspect-[4/3] rounded-lg overflow-hidden bg-surface-deep border border-white/15 shrink-0">
                      <video
                        src={previewUrl}
                        muted
                        controls
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col md:flex-row gap-4 items-start">
              <div className="flex-1 w-full">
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
              {isSafeMediaUrl(mediaUrl) && (
                <div className="w-40 aspect-[4/3] rounded-lg overflow-hidden bg-surface-deep border border-white/15 shrink-0">
                  {mediaType === 'video' && urlEmbedInfo?.thumbnailUrl ? (
                    <img
                      src={urlEmbedInfo.thumbnailUrl}
                      alt="Video URL preview"
                      className="w-full h-full object-cover"
                    />
                  ) : mediaType === 'image' ? (
                    <MediaImage
                      src={mediaUrl}
                      alt="Image URL preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-white p-2">
                      <img
                        src={CHURCH_LOGO_URL}
                        alt="Church Logo"
                        className="w-12 h-12 object-contain"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {mediaType === 'video' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Custom Thumbnail Image Upload (optional)
                </label>
                <input
                  ref={thumbInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => updateThumbFile(e.target.files?.[0] || null)}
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
              {thumbPreviewUrl && (
                <div className="md:col-span-2 flex items-center gap-3 text-xs text-slate-300">
                  <img
                    src={thumbPreviewUrl}
                    alt="Thumbnail preview"
                    className="w-20 h-14 rounded object-cover border border-white/15"
                  />
                  <span>Custom cover thumbnail ready to upload.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Upload Progress Bar for Bulk Uploads */}
        {submitting && uploadProgress.total > 1 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-accent tabular-nums">
              <span className="truncate pr-3">{uploadStatus}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-primary overflow-hidden border border-white/10">
              <div
                className="h-full bg-accent transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={submitting}>
            <Upload className="w-4 h-4" />
            {submitting
              ? uploadStatus || 'Uploading...'
              : isBulkPhotoMode
              ? photoQueue.length > 1
                ? `Upload ${photoQueue.length} Photos to Gallery`
                : 'Add Photo to Gallery'
              : mediaType === 'video'
              ? 'Add Video to Gallery'
              : 'Add Photo to Gallery'}
          </Button>
          {submitting && uploadProgress.total <= 1 && uploadStatus && (
            <span className="text-xs text-accent">{uploadStatus}</span>
          )}
        </div>
      </form>

      {/* Existing Media List */}
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <h3 className="font-display text-xl font-semibold text-white tabular-nums">
            Published Media ({visibleItems.length})
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or category..."
                className="bg-surface border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:border-accent w-52"
              />
            </div>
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
              const explicitThumb = isVideo
                ? item.thumbnail_url || embed?.thumbnailUrl || null
                : item.media_url;
              const usingLogo = !explicitThumb;
              const isEditing = editingId === item.id;

              return (
                <div
                  key={item.id}
                  className="bg-surface border border-white/10 rounded-xl overflow-hidden flex flex-col"
                >
                  <div
                    className={`relative aspect-[4/3] flex items-center justify-center ${
                      usingLogo ? 'bg-white' : 'bg-surface-deep'
                    }`}
                  >
                    {usingLogo ? (
                      <img
                        src={CHURCH_LOGO_URL}
                        alt={item.title}
                        className="w-24 h-24 object-contain"
                      />
                    ) : (
                      <MediaImage
                        src={explicitThumb}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={item.title}
                      />
                    )}
                    {isVideo && (
                      <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                        <span className="w-10 h-10 rounded-full bg-secondary/95 text-white flex items-center justify-center">
                          <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={editForm.title}
                          onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                          placeholder="Title"
                          className="w-full bg-primary border border-white/15 rounded-md px-3 py-1.5 text-xs text-white focus:border-accent"
                        />
                        <select
                          value={editForm.category}
                          onChange={(e) =>
                            setEditForm({ ...editForm, category: e.target.value })
                          }
                          className="w-full bg-primary border border-white/15 rounded-md px-3 py-1.5 text-xs text-white focus:border-accent"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <textarea
                          rows={2}
                          value={editForm.description}
                          onChange={(e) =>
                            setEditForm({ ...editForm, description: e.target.value })
                          }
                          placeholder="Caption (optional)"
                          className="w-full bg-primary border border-white/15 rounded-md px-3 py-1.5 text-xs text-white focus:border-accent"
                        />
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                          <Button
                            size="sm"
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(item.id)}
                          >
                            <Check className="w-3.5 h-3.5" />
                            {savingEdit ? 'Saving...' : 'Save'}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-xs text-slate-400">
                            {item.category} · {isVideo ? 'Video' : 'Photo'}
                          </p>
                          <h4 className="text-sm font-semibold text-white mt-0.5 truncate">
                            {item.title}
                          </h4>
                          {item.description && (
                            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                              {item.description}
                            </p>
                          )}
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
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-200 hover:text-accent hover:bg-white/5 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-red-300 hover:text-white hover:bg-red-600/80 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </>
                          )}
                        </div>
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

export default GalleryManager;
