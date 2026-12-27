import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Mail, Trash2, Check, RefreshCw, Search, AlertCircle } from 'lucide-react';
import {
  fetchContactMessages,
  updateContactMessageStatus,
  deleteContactMessage,
} from '../../lib/churchData';
import Button from '../Button';

const PRAYER_PREFIX = /^\[Prayer Request\]\s*/i;

const MessagesManager = ({ onUnreadCountChange }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unread' | 'read'
  const [searchQuery, setSearchQuery] = useState('');

  const syncUnread = useCallback(
    (list) => {
      if (onUnreadCountChange) {
        onUnreadCountChange(list.filter((m) => m.status === 'unread').length);
      }
    },
    [onUnreadCountChange]
  );

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchContactMessages();
      setMessages(data);
      syncUnread(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load messages.');
    } finally {
      setLoading(false);
    }
  }, [syncUnread]);

  useEffect(() => {
    let active = true;
    fetchContactMessages()
      .then((data) => {
        if (!active) return;
        setMessages(data);
        setError('');
        syncUnread(data);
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
  }, [syncUnread]);

  const counts = useMemo(() => {
    const unread = messages.filter((m) => m.status === 'unread').length;
    return { all: messages.length, unread, read: messages.length - unread };
  }, [messages]);

  const visibleMessages = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return messages.filter((msg) => {
      const matchesStatus = statusFilter === 'all' || msg.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      const fullName = `${msg.first_name || ''} ${msg.last_name || ''}`.toLowerCase();
      return (
        fullName.includes(query) ||
        msg.email?.toLowerCase().includes(query) ||
        msg.message?.toLowerCase().includes(query)
      );
    });
  }, [messages, statusFilter, searchQuery]);

  const toggleStatus = async (msg) => {
    const next = msg.status === 'read' ? 'unread' : 'read';
    try {
      await updateContactMessageStatus(msg.id, next);
      setMessages((prev) => {
        const updated = prev.map((m) => (m.id === msg.id ? { ...m, status: next } : m));
        syncUnread(updated);
        return updated;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteContactMessage(id);
      setConfirmDeleteId(null);
      setMessages((prev) => {
        const updated = prev.filter((m) => m.id !== id);
        syncUnread(updated);
        return updated;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete message.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold text-white tabular-nums">
          Messages ({visibleMessages.length})
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email, text..."
              className="bg-surface border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:border-accent w-52"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-surface rounded-lg border border-white/10">
            {[
              { id: 'all', label: 'All', count: counts.all },
              { id: 'unread', label: 'Unread', count: counts.unread },
              { id: 'read', label: 'Read', count: counts.read },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors tabular-nums ${
                  statusFilter === tab.id
                    ? 'bg-secondary text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={loadMessages} disabled={loading}>
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg text-sm bg-red-950/50 border border-red-500/40 text-red-100">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="h-40 rounded-xl bg-surface border border-white/10 animate-pulse" />
      ) : visibleMessages.length === 0 ? (
        <div className="bg-surface border border-white/10 rounded-xl p-12 text-center">
          <Mail className="w-8 h-8 text-accent mx-auto mb-3" />
          <p className="text-sm text-slate-300">
            {messages.length === 0
              ? 'No messages submitted yet.'
              : 'No messages match this filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMessages.map((msg) => {
            const isPrayer = PRAYER_PREFIX.test(msg.message || '');
            const displayBody = isPrayer
              ? (msg.message || '').replace(PRAYER_PREFIX, '')
              : msg.message;
            const isUnread = msg.status === 'unread';

            return (
              <div
                key={msg.id}
                className={`bg-surface border rounded-xl p-5 space-y-3 ${
                  isUnread ? 'border-accent/40' : 'border-white/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white flex flex-wrap items-center gap-x-2">
                      <span>
                        {msg.first_name} {msg.last_name}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          isUnread ? 'text-accent' : 'text-slate-400'
                        }`}
                      >
                        {isUnread ? 'Unread' : 'Read'}
                      </span>
                      {isPrayer && (
                        <span className="text-xs font-medium text-emerald-300">
                          · Prayer Request
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-400 tabular-nums">
                      {msg.email} · {new Date(msg.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${msg.email}?subject=${encodeURIComponent(
                        isPrayer
                          ? 'Re: Prayer Request — Upper Room Ashalaja'
                          : 'Re: Message to Upper Room Ashalaja'
                      )}`}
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
                  {displayBody}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MessagesManager;
