'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export interface AdminUserClient {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  roles: string[];
  permissions: string[];
}

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AdminContextValue {
  user: AdminUserClient;
  hasPerm: (code: string) => boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  lang: 'en' | 'bn';
  setLang: (l: 'en' | 'bn') => void;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({
  user,
  children,
}: {
  user: AdminUserClient;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('bonpara_admin_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme);
      const savedLang = localStorage.getItem('bonpara_admin_lang');
      if (savedLang === 'en' || savedLang === 'bn') setLang(savedLang);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem('bonpara_admin_theme', next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleSetLang = useCallback((next: 'en' | 'bn') => {
    setLang(next);
    try {
      localStorage.setItem('bonpara_admin_lang', next);
    } catch {
      // ignore
    }
  }, []);

  const hasPerm = useCallback(
    (code: string) => {
      if (user.roles.includes('SUPER_ADMIN')) return true;
      return user.permissions.includes(code);
    },
    [user]
  );

  const notify = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    if (!hasPerm('notifications:view')) return;
    try {
      const res = await fetch('/api/admin/notifications?unreadOnly=true', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.unreadCount ?? 0);
      }
    } catch {
      // ignore
    }
  }, [hasPerm]);

  useEffect(() => {
    refreshUnreadCount();
    const interval = setInterval(refreshUnreadCount, 60000);
    return () => clearInterval(interval);
  }, [refreshUnreadCount]);

  return (
    <AdminContext.Provider
      value={{
        user,
        hasPerm,
        theme,
        toggleTheme,
        lang,
        setLang: handleSetLang,
        notify,
        unreadCount,
        refreshUnreadCount,
      }}
    >
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="font-admin min-h-screen bg-[#EFEFF6] text-[#3D405C] dark:bg-[#0B0A1F] dark:text-slate-100 transition-colors">
          {children}

          {/* Toast stack */}
          <div
            aria-live="polite"
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-[100] flex flex-col gap-2 pointer-events-none"
          >
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`pointer-events-auto rounded-lg px-4 py-3 text-sm font-medium shadow-lg border flex items-center justify-between gap-3 ${
                  t.type === 'success'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : t.type === 'error'
                      ? 'bg-rose-600 text-white border-rose-500'
                      : 'bg-[#0E0C28] text-white border-[#242849]'
                }`}
              >
                <span>{t.text}</span>
                <button
                  type="button"
                  onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                  className="text-white/80 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
