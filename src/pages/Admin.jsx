import React, { useState, useEffect } from 'react';
import {
  LogOut,
  Image as ImageIcon,
  Calendar,
  Clock,
  Mail,
  Radio,
  Users,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { supabaseConfigError } from '../lib/supabase';
import { CHURCH_INFO, fetchContactMessages } from '../lib/churchData';
import ChurchLogo from '../components/ChurchLogo';
import GalleryManager from '../components/admin/GalleryManager';
import EventsManager from '../components/admin/EventsManager';
import ServicesManager from '../components/admin/ServicesManager';
import MessagesManager from '../components/admin/MessagesManager';
import BannersManager from '../components/admin/BannersManager';
import LeadersManager from '../components/admin/LeadersManager';
import Button from '../components/Button';

const TABS = [
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'services', label: 'Services', icon: Clock },
  { id: 'leaders', label: 'Leadership', icon: Users },
  { id: 'banners', label: 'Banners & Live', icon: Radio },
  { id: 'messages', label: 'Messages', icon: Mail },
];

const Admin = () => {
  const {
    services,
    ministries,
    events,
    gallery,
    siteSettings,
    setSiteSettings,
    siteSettingsTableMissing,
    setSiteSettingsTableMissing,
    leaders,
    leadersTableMissing,
    setLeadersTableMissing,
    refreshAll,
    session,
    isAdmin,
    authLoading,
    isSupabaseConfigured,
    signIn,
    signOut,
  } = useChurchData();

  const [activeTab, setActiveTab] = useState('gallery');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!session || !isAdmin || !isSupabaseConfigured) return undefined;
    let active = true;
    fetchContactMessages()
      .then((msgs) => {
        if (!active) return;
        const unread = msgs.filter((m) => m.status === 'unread').length;
        setUnreadCount(unread);
      })
      .catch(() => {
        // Keep silent; MessagesManager surfaces any load error when opened.
      });
    return () => {
      active = false;
    };
  }, [session, isAdmin, isSupabaseConfigured]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSigningIn(true);
    try {
      await signIn(email, password);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSigningIn(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-3 bg-primary">
        <ChurchLogo className="w-12 h-12" />
        <p className="text-sm text-slate-300">Checking session...</p>
      </div>
    );
  }

  // Unauthenticated or unconfigured view
  if (!session || !isAdmin) {
    return (
      <div className="bg-primary min-h-[75vh] py-16 md:py-24">
        <div className="max-w-lg mx-auto px-5">
          <div className="bg-surface border border-white/10 rounded-xl p-7 md:p-9 shadow-xl">
            <div className="flex items-center gap-3.5 mb-6">
              <ChurchLogo className="w-14 h-14" />
              <div>
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-accent">
                  Upper Room Ashalaja
                </p>
                <h1 className="font-display text-3xl font-semibold text-white">
                  Admin Portal
                </h1>
              </div>
            </div>

            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              Sign in with your Supabase administrator account to upload gallery photos and
              videos, manage events, update service times, and read messages.
            </p>

            {!isSupabaseConfigured && (
              <div className="mb-6 p-4 rounded-lg bg-primary border border-accent/40 text-xs text-slate-200 space-y-2 leading-relaxed">
                <p className="font-semibold text-accent">Supabase Setup Required</p>
                {supabaseConfigError && supabaseConfigError !== 'missing' ? (
                  <p className="text-red-200">{supabaseConfigError}</p>
                ) : (
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                    <li>
                      Add <code className="text-white">VITE_SUPABASE_URL</code> and{' '}
                      <code className="text-white">VITE_SUPABASE_ANON_KEY</code> (your public
                      publishable or anon key) in environment variables / Vercel settings, then
                      redeploy.
                    </li>
                    <li>
                      Run <code className="text-white">supabase/schema.sql</code> in your
                      Supabase SQL Editor if you have not already.
                    </li>
                    <li>
                      Ensure <code className="text-white">{CHURCH_INFO.email}</code> exists in
                      Supabase Authentication &rarr; Users and in{' '}
                      <code className="text-white">public.admin_users</code>.
                    </li>
                  </ol>
                )}
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 p-3.5 rounded-lg text-sm bg-red-950/50 border border-red-500/40 text-red-100"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={CHURCH_INFO.email}
                  className="w-full bg-primary border border-white/15 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-accent"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-primary border border-white/15 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-accent"
                />
              </div>
              <Button
                type="submit"
                disabled={signingIn || !isSupabaseConfigured}
                className="w-full mt-2"
              >
                {signingIn ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-primary min-h-[80vh]">
      {/* Admin Header */}
      <section className="py-10 bg-surface-deep border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <ChurchLogo className="w-14 h-14 hidden sm:inline-flex" />
            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-1">
                Content Management
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-semibold text-white">
                Admin Dashboard
              </h1>
              <p className="text-xs text-slate-400 mt-1">Signed in as {session.user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={refreshAll}>
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </Button>
            <Button variant="danger" size="sm" onClick={signOut}>
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </Button>
          </div>
        </div>

        {/* Summary Counts */}
        <div className="max-w-7xl mx-auto px-5 md:px-8 mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Gallery Photos', value: gallery.filter((g) => g.media_type === 'image').length },
            { label: 'Gallery Videos', value: gallery.filter((g) => g.media_type === 'video').length },
            { label: 'Events', value: events.length },
            { label: 'Unread Messages', value: unreadCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-primary border border-white/10 rounded-lg px-4 py-3.5"
            >
              <p className="text-xs text-slate-400">{stat.label}</p>
              <p
                className={`font-display text-2xl font-semibold tabular-nums mt-0.5 ${
                  stat.label === 'Unread Messages' && stat.value > 0
                    ? 'text-accent'
                    : 'text-white'
                }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Tabs */}
      <div className="border-b border-white/10 bg-surface-deep/60">
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex items-center gap-2 overflow-x-auto py-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const showUnread = tab.id === 'messages' && unreadCount > 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-secondary text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {showUnread && (
                  <span className={active ? 'text-white/90 text-xs' : 'text-accent text-xs'}>
                    ({unreadCount} unread)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <section className="py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          {activeTab === 'gallery' && (
            <GalleryManager items={gallery} onChanged={refreshAll} />
          )}
          {activeTab === 'events' && (
            <EventsManager events={events} onChanged={refreshAll} />
          )}
          {activeTab === 'services' && (
            <ServicesManager
              services={services}
              ministries={ministries}
              onChanged={refreshAll}
            />
          )}
          {activeTab === 'leaders' && (
            <LeadersManager
              leaders={leaders}
              tableMissing={leadersTableMissing}
              onChanged={refreshAll}
              onTableCreated={() => setLeadersTableMissing(false)}
            />
          )}
          {activeTab === 'banners' && (
            <BannersManager
              settings={siteSettings}
              tableMissing={siteSettingsTableMissing}
              onSaved={(saved) => setSiteSettings(saved)}
              onTableCreated={() => setSiteSettingsTableMissing(false)}
            />
          )}
          {activeTab === 'messages' && (
            <MessagesManager onUnreadCountChange={setUnreadCount} />
          )}
        </div>
      </section>
    </div>
  );
};

export default Admin;
