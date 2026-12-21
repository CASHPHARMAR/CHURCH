import React, { useState, useEffect, useCallback } from 'react';
import { Mail, Trash2, Check, RefreshCw, AlertCircle } from 'lucide-react';
import {
  fetchContactMessages,
  updateContactMessageStatus,
  deleteContactMessage,
} from '../../lib/churchData';
import Button from '../Button';

const MessagesManager = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchContactMessages();
      setMessages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load messages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchContactMessages()
      .then((data) => {
        if (!active) return;
        setMessages(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load messages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleStatus = async (msg) => {
    const next = msg.status === 'read' ? 'unread' : 'read';
    try {
      await updateContactMessageStatus(msg.id, next);
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: next } : m)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteContactMessage(id);
      setConfirmDeleteId(null);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete message.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold text-white tabular-nums">
          Messages ({messages.length})
        </h2>
        <Button variant="outline" size="sm" onClick={loadMessages} disabled={loading}>
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg text-sm bg-red-950/50 border border-red-500/40 text-red-100">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="h-40 rounded-xl bg-surface border border-white/10 animate-pulse" />
      ) : messages.length === 0 ? (
        <div className="bg-surface border border-white/10 rounded-xl p-12 text-center">
          <Mail className="w-8 h-8 text-accent mx-auto mb-3" />
          <p className="text-sm text-slate-300">No messages submitted yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-surface border border-white/10 rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {msg.first_name} {msg.last_name}
                    <span className="ml-2 text-xs font-normal text-accent">
                      {msg.status === 'unread' ? 'Unread' : 'Read'}
                    </span>
                  </p>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {msg.email} · {new Date(msg.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: Message to Upper Room Ashalaja')}`}
                    className="px-3 py-1.5 rounded-md text-xs font-medium text-accent hover:bg-white/5 transition-colors"
                  >
                    Reply
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleStatus(msg)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-slate-200 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {msg.status === 'read' ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  {confirmDeleteId === msg.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-xs text-slate-300 hover:text-white cursor-pointer px-2"
                      >
                        Cancel
                      </button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(msg.id)}
                      >
                        Confirm
                      </Button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(msg.id)}
                      aria-label="Delete message"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-red-300 hover:text-white hover:bg-red-600/80 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap pt-2 border-t border-white/10">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MessagesManager;
