import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Clock, CheckCircle2, AlertCircle, X } from 'lucide-react';
import {
  createService,
  updateService,
  deleteService,
  createMinistry,
  updateMinistry,
  deleteMinistry,
} from '../../lib/churchData';
import Button from '../Button';

const EMPTY_SERVICE = {
  group_name: 'Sunday Service',
  name: '',
  day_label: 'Sunday',
  time_label: '',
  description: '',
  sort_order: 10,
};

const EMPTY_MINISTRY = {
  title: '',
  description: '',
  icon_name: 'heart',
  sort_order: 10,
};

const ServicesManager = ({ services, ministries, onChanged }) => {
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [minForm, setMinForm] = useState(EMPTY_MINISTRY);
  const [editingMinId, setEditingMinId] = useState(null);
  const [minSubmitting, setMinSubmitting] = useState(false);
  const [confirmMinDeleteId, setConfirmMinDeleteId] = useState(null);
  const [minFeedback, setMinFeedback] = useState({ type: '', message: '' });

  const ministryFormRef = React.useRef(null);

  const resetForm = () => {
    setForm(EMPTY_SERVICE);
    setEditingId(null);
  };

  const startEdit = (srv) => {
    setEditingId(srv.id);
    setForm({
      group_name: srv.group_name || 'Sunday Service',
      name: srv.name || '',
      day_label: srv.day_label || '',
      time_label: srv.time_label || '',
      description: srv.description || '',
      sort_order: srv.sort_order ?? 0,
    });
    setFeedback({ type: '', message: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!form.group_name.trim() || !form.name.trim() || !form.time_label.trim()) {
      setFeedback({ type: 'error', message: 'Group, service name, and time are required.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateService(editingId, form);
        setFeedback({ type: 'success', message: 'Service time updated.' });
      } else {
        await createService(form);
        setFeedback({ type: 'success', message: 'New service added.' });
      }
      resetForm();
      await onChanged();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save service.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteService = async (id) => {
    setDeletingId(id);
    setFeedback({ type: '', message: '' });
    try {
      await deleteService(id);
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      await onChanged();
      setFeedback({ type: 'success', message: 'Service removed.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete service.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const resetMinistryForm = () => {
    setMinForm(EMPTY_MINISTRY);
    setEditingMinId(null);
  };

  const startEditMinistry = (ministry) => {
    setConfirmMinDeleteId(null);
    setEditingMinId(ministry.id);
    setMinForm({
      title: ministry.title || '',
      description: ministry.description || '',
      icon_name: ministry.icon_name || 'heart',
      sort_order: ministry.sort_order ?? 0,
    });
    setMinFeedback({ type: '', message: '' });
    ministryFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSaveMinistry = async (e) => {
    e.preventDefault();
    if (!minForm.title.trim()) {
      setMinFeedback({ type: 'error', message: 'Ministry name is required.' });
      return;
    }
    setMinSubmitting(true);
    setMinFeedback({ type: '', message: '' });
    try {
      if (editingMinId) {
        await updateMinistry(editingMinId, minForm);
        setMinFeedback({ type: 'success', message: 'Ministry updated.' });
      } else {
        await createMinistry(minForm);
        setMinFeedback({ type: 'success', message: 'Ministry added.' });
      }
      resetMinistryForm();
      await onChanged();
    } catch (err) {
      setMinFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save ministry.',
      });
    } finally {
      setMinSubmitting(false);
    }
  };

  const handleDeleteMinistry = async (id) => {
    setMinFeedback({ type: '', message: '' });
    try {
      await deleteMinistry(id);
      setConfirmMinDeleteId(null);
      if (editingMinId === id) resetMinistryForm();
      await onChanged();
      setMinFeedback({ type: 'success', message: 'Ministry removed.' });
    } catch (err) {
      setMinFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete ministry.',
      });
    }
  };

  return (
    <div className="space-y-12">
      {/* Add / Edit Service */}
      <form
        onSubmit={handleSaveService}
        className="bg-surface border border-white/10 rounded-xl p-6 md:p-8 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              {editingId ? 'Edit Service Time' : 'Add Service'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Changes reflect immediately on the Services, Home, and Contact pages.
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">Group</label>
            <input
              type="text"
              required
              list="service-group-options"
              maxLength={80}
              value={form.group_name}
              onChange={(e) => setForm({ ...form, group_name: e.target.value })}
              placeholder="Sunday Service"
              className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
            <datalist id="service-group-options">
              <option value="Sunday Service" />
              <option value="Midweek" />
              <option value="Prayer Meetings" />
              <option value="Special Gatherings" />
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Service Name
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Morning Worship"
              className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">Day</label>
            <input
              type="text"
              maxLength={60}
              value={form.day_label}
              onChange={(e) => setForm({ ...form, day_label: e.target.value })}
              placeholder="Sunday"
              className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">Time</label>
            <input
              type="text"
              required
              maxLength={60}
              value={form.time_label}
              onChange={(e) => setForm({ ...form, time_label: e.target.value })}
              placeholder="9:00 AM"
              className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-9">
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Description (optional)
            </label>
            <input
              type="text"
              maxLength={300}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short description of this gathering."
              className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Display Order
            </label>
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

        <Button type="submit" disabled={submitting}>
          {editingId ? <Clock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {submitting ? 'Saving...' : editingId ? 'Save Service Changes' : 'Add Service'}
        </Button>
      </form>

      {/* Current Services List */}
      <div className="space-y-4">
        <h3 className="font-display text-xl font-semibold text-white tabular-nums">
          Current Services ({services.length})
        </h3>
        {services.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-surface p-10 text-center text-sm text-slate-300">
            No services listed yet.
          </div>
        ) : (
          <div className="bg-surface border border-white/10 rounded-xl divide-y divide-white/10 overflow-hidden">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-accent font-medium">
                    {srv.group_name}
                    {srv.day_label ? ` · ${srv.day_label}` : ''}
                  </p>
                  <h4 className="text-base font-semibold text-white mt-0.5">{srv.name}</h4>
                  {srv.description && (
                    <p className="text-xs text-slate-400 mt-1">{srv.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-white tabular-nums mr-2">
                    {srv.time_label}
                  </span>
                  {confirmDeleteId === srv.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={deletingId === srv.id}
                        onClick={() => handleDeleteService(srv.id)}
                      >
                        {deletingId === srv.id ? '...' : 'Confirm'}
                      </Button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(srv)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-slate-200 hover:text-accent hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(srv.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-red-300 hover:text-white hover:bg-red-600/80 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ministries Section */}
      <div className="pt-8 border-t border-white/10 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-white">Ministries</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Add, edit, or reorder ministries shown on the Services page.
            </p>
          </div>
          {editingMinId && (
            <button
              type="button"
              onClick={resetMinistryForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
              Cancel Edit
            </button>
          )}
        </div>

        {minFeedback.message && (
          <div
            role="status"
            className={`flex items-start gap-2.5 p-3.5 rounded-lg text-sm border ${
              minFeedback.type === 'success'
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                : 'bg-red-950/50 border-red-500/40 text-red-100'
            }`}
          >
            {minFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            )}
            <span>{minFeedback.message}</span>
          </div>
        )}

        <form
          ref={ministryFormRef}
          onSubmit={handleSaveMinistry}
          className={`bg-surface border rounded-xl p-6 space-y-4 ${
            editingMinId ? 'border-accent/50' : 'border-white/10'
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
            {editingMinId ? 'Editing Ministry' : 'Add New Ministry'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Ministry Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={minForm.title}
                onChange={(e) => setMinForm({ ...minForm, title: e.target.value })}
                placeholder="Choir / Ushers"
                className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Description
              </label>
              <input
                type="text"
                maxLength={300}
                value={minForm.description}
                onChange={(e) => setMinForm({ ...minForm, description: e.target.value })}
                placeholder="Short summary of this ministry."
                className="w-full bg-primary border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-2">Icon</label>
              <select
                value={minForm.icon_name}
                onChange={(e) => setMinForm({ ...minForm, icon_name: e.target.value })}
                className="w-full bg-primary border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white focus:border-accent"
              >
                <option value="heart">Heart</option>
                <option value="users">People</option>
                <option value="music">Music</option>
                <option value="book">Bible</option>
                <option value="globe">Outreach</option>
                <option value="sparkles">Praise</option>
              </select>
            </div>
            <div className="md:col-span-1">
              <label className="block text-xs font-medium text-slate-300 mb-2">Order</label>
              <input
                type="number"
                min={0}
                max={999}
                value={minForm.sort_order}
                onChange={(e) =>
                  setMinForm({ ...minForm, sort_order: Number(e.target.value) })
                }
                className="w-full bg-primary border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white tabular-nums focus:border-accent"
              />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" disabled={minSubmitting} className="w-full">
                {editingMinId ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {minSubmitting ? 'Saving...' : editingMinId ? 'Save' : 'Add'}
              </Button>
            </div>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ministries.map((m) => (
            <div
              key={m.id}
              className={`bg-surface border rounded-xl p-4 flex items-center justify-between gap-4 ${
                editingMinId === m.id ? 'border-accent/60' : 'border-white/10'
              }`}
            >
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-white truncate">{m.title}</h4>
                <p className="text-xs text-slate-400 truncate mt-0.5">{m.description}</p>
              </div>
              {confirmMinDeleteId === m.id ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmMinDeleteId(null)}
                    className="text-xs text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteMinistry(m.id)}
                  >
                    Confirm
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditMinistry(m)}
                    className="inline-flex items-center gap-1 text-xs text-slate-200 hover:text-accent hover:bg-white/5 px-2.5 py-1.5 rounded-md transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmMinDeleteId(m.id)}
                    className="inline-flex items-center gap-1 text-xs text-red-300 hover:text-white hover:bg-red-600/80 px-2.5 py-1.5 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServicesManager;
