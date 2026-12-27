import React, { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  DEFAULT_SERVICES,
  DEFAULT_MINISTRIES,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_SITE_SETTINGS,
  fetchServices,
  fetchMinistries,
  fetchEvents,
  fetchGalleryItems,
  fetchSiteSettings,
  fetchLeaders,
  checkIsAdmin,
} from '../lib/churchData';
import { ChurchDataContext } from './useChurchData';

export const ChurchDataProvider = ({ children }) => {
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [ministries, setMinistries] = useState(DEFAULT_MINISTRIES);
  const [events, setEvents] = useState(DEFAULT_EVENTS);
  const [gallery, setGallery] = useState(DEFAULT_GALLERY);
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [siteSettingsTableMissing, setSiteSettingsTableMissing] = useState(false);
  const [leaders, setLeaders] = useState([]);
  const [leadersTableMissing, setLeadersTableMissing] = useState(false);
  const [loadingData, setLoadingData] = useState(isSupabaseConfigured);
  const [dataError, setDataError] = useState('');

  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  const refreshAll = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setServices(DEFAULT_SERVICES);
      setMinistries(DEFAULT_MINISTRIES);
      setEvents(DEFAULT_EVENTS);
      setGallery(DEFAULT_GALLERY);
      setSiteSettings(DEFAULT_SITE_SETTINGS);
      setSiteSettingsTableMissing(false);
      setLeaders([]);
      setLeadersTableMissing(false);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    setDataError('');
    try {
      const [srv, min, evt, gal, cfg, ldr] = await Promise.all([
        fetchServices(),
        fetchMinistries(),
        fetchEvents(),
        fetchGalleryItems(),
        fetchSiteSettings(),
        fetchLeaders(),
      ]);
      setServices(srv);
      setMinistries(min);
      setEvents(evt);
      setGallery(gal);
      setSiteSettings(cfg.settings);
      setSiteSettingsTableMissing(cfg.tableMissing);
      setLeaders(ldr.leaders);
      setLeadersTableMissing(ldr.tableMissing);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load church data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    Promise.all([
      fetchServices(),
      fetchMinistries(),
      fetchEvents(),
      fetchGalleryItems(),
      fetchSiteSettings(),
      fetchLeaders(),
    ])
      .then(([srv, min, evt, gal, cfg, ldr]) => {
        if (!active) return;
        setServices(srv);
        setMinistries(min);
        setEvents(evt);
        setGallery(gal);
        setSiteSettings(cfg.settings);
        setSiteSettingsTableMissing(cfg.tableMissing);
        setLeaders(ldr.leaders);
        setLeadersTableMissing(ldr.tableMissing);
        setDataError('');
      })
      .catch((err) => {
        if (!active) return;
        setDataError(err instanceof Error ? err.message : 'Unable to load church data.');
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const currentSession = data?.session || null;
      setSession(currentSession);
      if (currentSession?.user?.id) {
        const adminStatus = await checkIsAdmin(currentSession.user.id);
        if (active) setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      if (active) setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!active) return;
      setSession(newSession);
      if (newSession?.user?.id) {
        const adminStatus = await checkIsAdmin(newSession.user.id);
        if (active) setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      if (active) setAuthLoading(false);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable admin sign-in.'
      );
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      throw new Error(error.message || 'Sign-in failed.');
    }
    const adminStatus = await checkIsAdmin(data.user?.id);
    setIsAdmin(adminStatus);
    if (!adminStatus) {
      await supabase.auth.signOut();
      throw new Error(
        'Your account is signed in, but is not registered in the admin_users table in Supabase yet.'
      );
    }
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
  };

  return (
    <ChurchDataContext.Provider
      value={{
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
        loadingData,
        dataError,
        refreshAll,
        session,
        isAdmin,
        authLoading,
        isSupabaseConfigured,
        signIn,
        signOut,
      }}
    >
      {children}
    </ChurchDataContext.Provider>
  );
};
