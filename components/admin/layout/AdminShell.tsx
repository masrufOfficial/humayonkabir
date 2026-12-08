'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  UserCircle,
  FileText,
  Target,
  CalendarCheck,
  Images,
  MessageSquareText,
  MapPin,
  PhoneCall,
  FolderOpen,
  Users,
  ShieldCheck,
  Bell,
  ScrollText,
  Settings,
  ChevronRight,
  ChevronLeft,
  Search,
  Sun,
  Moon,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Globe,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/AdminContext';
import { cn } from '@/lib/utils/cn';

interface NavItem {
  href: string;
  labelEn: string;
  labelBn: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: string;
}

interface NavGroup {
  headingEn: string;
  headingBn: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    headingEn: 'MENU',
    headingBn: 'মেনু',
    items: [
      { href: '/admin/dashboard', labelEn: 'Dashboard', labelBn: 'ড্যাশবোর্ড', icon: LayoutDashboard, permission: 'dashboard:view' },
      { href: '/admin/profile', labelEn: 'Candidate Profile', labelBn: 'প্রার্থীর পরিচিতি', icon: UserCircle, permission: 'profile:view' },
      { href: '/admin/content', labelEn: 'Page Content', labelBn: 'পেজ কন্টেন্ট', icon: FileText, permission: 'content:view' },
      { href: '/admin/priorities', labelEn: 'Priorities', labelBn: 'উন্নয়ন অগ্রাধিকার', icon: Target, permission: 'priorities:view' },
    ],
  },
  {
    headingEn: 'CAMPAIGN',
    headingBn: 'প্রচারণা',
    items: [
      { href: '/admin/activities', labelEn: 'Activities', labelBn: 'কার্যক্রম', icon: CalendarCheck, permission: 'activities:view' },
      { href: '/admin/gallery', labelEn: 'Gallery', labelBn: 'গ্যালারি', icon: Images, permission: 'gallery:view' },
      { href: '/admin/feedback', labelEn: 'Civic Feedback', labelBn: 'নাগরিক মতামত', icon: MessageSquareText, permission: 'feedback:view' },
      { href: '/admin/wards', labelEn: 'Wards (01–09)', labelBn: 'ওয়ার্ড (০১–০৯)', icon: MapPin, permission: 'wards:view' },
      { href: '/admin/contact', labelEn: 'Contact & Hotline', labelBn: 'যোগাযোগ ও হটলাইন', icon: PhoneCall, permission: 'contact:view' },
    ],
  },
  {
    headingEn: 'SYSTEM',
    headingBn: 'সিস্টেম',
    items: [
      { href: '/admin/media', labelEn: 'Media Library', labelBn: 'মিডিয়া লাইব্রেরি', icon: FolderOpen, permission: 'media:view' },
      { href: '/admin/users', labelEn: 'Users', labelBn: 'ব্যবহারকারী', icon: Users, permission: 'users:view' },
      { href: '/admin/roles', labelEn: 'Roles & RBAC', labelBn: 'রোল ও অনুমতি', icon: ShieldCheck, permission: 'roles:view' },
      { href: '/admin/notifications', labelEn: 'Notifications', labelBn: 'নোটিফিকেশন', icon: Bell, permission: 'notifications:view' },
      { href: '/admin/audit-logs', labelEn: 'Audit Logs', labelBn: 'অডিট লগ', icon: ScrollText, permission: 'audit:view' },
      { href: '/admin/settings', labelEn: 'Settings', labelBn: 'সেটিংস', icon: Settings, permission: 'settings:view' },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, hasPerm, theme, toggleTheme, lang, setLang, unreadCount, refreshUnreadCount } = useAdmin();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<
    { type: string; title: string; subtitle: string; href: string }[]
  >([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [recentNotifs, setRecentNotifs] = useState<
    { id: string; title: string; message: string; isRead: boolean; linkUrl: string | null; createdAt: string }[]
  >([]);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setMobileSearchOpen(false);
    setNotifOpen(false);
    setProfileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Dismiss popovers on outside click or Escape key
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileMenuOpen(false);
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileMenuOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(searchQuery.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
          setSearchOpen(true);
        }
      } catch {
        // ignore
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const openNotifPopover = async () => {
    const next = !notifOpen;
    setNotifOpen(next);
    setProfileMenuOpen(false);
    if (next && hasPerm('notifications:view')) {
      try {
        const res = await fetch('/api/admin/notifications', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setRecentNotifs((data.items || []).slice(0, 6));
        }
      } catch {
        // ignore
      }
    }
  };

  const handleMarkAllRead = async () => {
    await fetch('/api/admin/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    });
    setRecentNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await refreshUnreadCount();
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const segments = pathname.split('/').filter(Boolean);
  const currentTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => pathname.startsWith(i.href))?.[
      lang === 'bn' ? 'labelBn' : 'labelEn'
    ] || segments[segments.length - 1] || 'Dashboard';

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#0E0C28] text-[#A4A8C6] select-none">
      {/* Sidebar Brand */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        {(!collapsed || isMobile) && (
          <Link href="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#5969FF] text-white font-extrabold text-sm flex items-center justify-center shadow shrink-0">
              HK
            </span>
            <div className="leading-tight min-w-0">
              <span className="block text-sm font-extrabold tracking-wider text-white truncate">
                BONPARA
              </span>
              <span className="block text-[10px] text-[#7A80B4] font-medium truncate">
                Campaign Admin
              </span>
            </div>
          </Link>
        )}
        {collapsed && !isMobile && (
          <Link
            href="/admin/dashboard"
            title="BONPARA Campaign Admin"
            className="mx-auto w-8 h-8 rounded-lg bg-[#5969FF] text-white font-extrabold text-sm flex items-center justify-center"
          >
            HK
          </Link>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-md text-[#A4A8C6] hover:text-white hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={cn(
              'hidden lg:flex p-1.5 rounded-md text-[#7A80B4] hover:text-white hover:bg-white/10 transition-colors',
              collapsed && 'hidden'
            )}
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && !isMobile && (
        <div className="px-3 pt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="w-10 h-8 rounded-md flex items-center justify-center text-[#7A80B4] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5" aria-label="Admin navigation">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) => hasPerm(item.permission));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.headingEn}>
              {(!collapsed || isMobile) && (
                <div className="px-3 mb-2 text-[11px] font-bold tracking-wider uppercase text-[#7A80B4]">
                  {lang === 'bn' ? group.headingBn : group.headingEn}
                </div>
              )}
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed && !isMobile ? item.labelEn : undefined}
                      className={cn(
                        'flex items-center px-3 py-2.5 rounded-md text-[13.5px] font-medium transition-colors',
                        collapsed && !isMobile ? 'justify-center' : 'justify-between',
                        active
                          ? 'bg-[#242849] text-white shadow-sm'
                          : 'text-[#A4A8C6] hover:text-white hover:bg-white/5'
                      )}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={cn(
                            'w-4 h-4 shrink-0',
                            active ? 'text-white' : 'text-[#7A80B4]'
                          )}
                        />
                        {(!collapsed || isMobile) && (
                          <span className="truncate">
                            {lang === 'bn' ? item.labelBn : item.labelEn}
                          </span>
                        )}
                      </span>
                      {(!collapsed || isMobile) && (
                        <ChevronRight
                          className={cn(
                            'w-3.5 h-3.5 shrink-0',
                            active ? 'text-white' : 'text-[#515685]'
                          )}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom User Profile & Logout */}
      <div className="p-3 border-t border-white/10 shrink-0 space-y-2">
        <Link
          href="/"
          target="_blank"
          title="View Public Site"
          className={cn(
            'flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#A4A8C6] hover:text-white hover:bg-white/5 transition-colors',
            collapsed && !isMobile && 'justify-center px-0'
          )}
        >
          <ExternalLink className="w-4 h-4 text-[#25D5F2] shrink-0" />
          {(!collapsed || isMobile) && <span>View Public Site</span>}
        </Link>

        {collapsed && !isMobile ? (
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="w-full flex items-center justify-center py-2 rounded-md text-[#A4A8C6] hover:text-[#FF407B] hover:bg-white/10 transition-colors"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-md bg-white/5">
            <div className="w-8 h-8 rounded-full bg-[#5969FF] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-[#7A80B4] truncate">{user.roles[0] || 'ADMIN'}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-1.5 rounded-md text-[#A4A8C6] hover:text-[#FF407B] hover:bg-white/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex w-full overflow-x-clip">
      {/* Desktop Left Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen z-30',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0E0C28]/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-white dark:bg-[#151332] border-b border-[#E6E6F2] dark:border-[#26244C]">
          <div className="h-16 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
            {/* Left: Mobile Menu + Mobile Title / Desktop Breadcrumb */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-md text-[#3D405C] dark:text-slate-200 hover:bg-[#EFEFF6] dark:hover:bg-[#242849] shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Mobile Current Title */}
              <div className="flex sm:hidden flex-col min-w-0">
                <span className="text-[10px] font-extrabold tracking-wider uppercase text-[#5969FF] leading-none">
                  BONPARA
                </span>
                <span className="text-sm font-bold text-[#3D405C] dark:text-white truncate leading-tight mt-0.5">
                  {currentTitle}
                </span>
              </div>

              {/* Tablet/Desktop Breadcrumb */}
              <div className="hidden sm:flex items-center gap-2 text-xs text-[#71748D] dark:text-slate-400 truncate">
                <Link
                  href="/admin/dashboard"
                  className="font-extrabold tracking-wider uppercase text-[#5969FF] hover:underline"
                >
                  BONPARA
                </Link>
                <span>/</span>
                <span className="font-semibold text-[#3D405C] dark:text-slate-200 truncate">
                  {currentTitle}
                </span>
              </div>
            </div>

            {/* Right: Search + Notifications + Language + Theme + Profile */}
            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
              {/* Mobile Search Toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((o) => !o)}
                className="md:hidden p-2 rounded-md text-[#71748D] hover:text-[#3D405C] dark:text-slate-300 hover:bg-[#EFEFF6] dark:hover:bg-[#242849]"
                aria-label="Toggle search"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>

              {/* Desktop Global Search */}
              <div ref={searchRef} className="relative hidden md:block w-52 lg:w-64">
                <Search className="w-4 h-4 text-[#9FA2B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
                  placeholder="Search.."
                  className="w-full pl-9 pr-3 py-1.5 text-sm rounded-md border border-[#E6E6F2] dark:border-[#26244C] bg-[#FAFAFD] dark:bg-[#0E0C28] text-[#3D405C] dark:text-slate-100 placeholder:text-[#9FA2B8] focus:border-[#5969FF] focus:outline-none"
                />
                {searchOpen && searchResults.length > 0 && (
                  <div className="absolute right-0 mt-1.5 w-80 bg-white dark:bg-[#151332] border border-[#E6E6F2] dark:border-[#26244C] rounded-lg shadow-xl py-1.5 z-50">
                    {searchResults.map((r, i) => (
                      <Link
                        key={i}
                        href={r.href}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="block px-3.5 py-2 hover:bg-[#EFEFF6] dark:hover:bg-[#242849]"
                      >
                        <span className="text-[10px] font-bold uppercase text-[#5969FF]">
                          {r.type}
                        </span>
                        <p className="text-xs font-semibold text-[#3D405C] dark:text-slate-100 truncate">
                          {r.title}
                        </p>
                        <p className="text-[11px] text-[#71748D] truncate">{r.subtitle}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="h-5 w-px bg-[#E6E6F2] dark:bg-[#26244C] hidden sm:block" />

              {/* Notification Bell */}
              {hasPerm('notifications:view') && (
                <div ref={notifRef} className="relative">
                  <button
                    type="button"
                    onClick={openNotifPopover}
                    className="relative p-2 rounded-md text-[#71748D] hover:text-[#3D405C] dark:text-slate-300 dark:hover:text-white hover:bg-[#EFEFF6] dark:hover:bg-[#242849] transition-colors"
                    aria-label="Notifications"
                  >
                    <Bell className="w-[18px] h-[18px]" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF407B] ring-2 ring-white dark:ring-[#151332]" />
                    )}
                  </button>
                  {notifOpen && (
                    <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-96 bg-white dark:bg-[#151332] border border-[#E6E6F2] dark:border-[#26244C] rounded-lg shadow-xl z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-[#E6E6F2] dark:border-[#26244C] flex items-center justify-between">
                        <span className="text-xs font-bold text-[#3D405C] dark:text-white">
                          Notifications ({unreadCount} unread)
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-[11px] font-semibold text-[#5969FF] hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
                        {recentNotifs.length === 0 ? (
                          <p className="py-6 text-center text-xs text-[#71748D]">
                            No notifications yet.
                          </p>
                        ) : (
                          recentNotifs.map((n) => (
                            <Link
                              key={n.id}
                              href={n.linkUrl || '/admin/notifications'}
                              onClick={() => setNotifOpen(false)}
                              className={cn(
                                'block px-4 py-3 hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]',
                                !n.isRead && 'bg-[#5969FF]/5'
                              )}
                            >
                              <p className="text-xs font-semibold text-[#3D405C] dark:text-slate-100">
                                {n.title}
                              </p>
                              <p className="text-[11px] text-[#71748D] dark:text-slate-400 mt-0.5 line-clamp-2">
                                {n.message}
                              </p>
                            </Link>
                          ))
                        )}
                      </div>
                      <Link
                        href="/admin/notifications"
                        onClick={() => setNotifOpen(false)}
                        className="block text-center py-2.5 text-xs font-semibold text-[#5969FF] border-t border-[#E6E6F2] dark:border-[#26244C] hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]"
                      >
                        View all notifications
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Language Selector */}
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                title="Switch admin label language"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-semibold text-[#71748D] hover:text-[#3D405C] dark:text-slate-300 hover:bg-[#EFEFF6] dark:hover:bg-[#242849] transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'EN' : 'বাং'}</span>
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                className="p-2 rounded-md text-[#71748D] hover:text-[#3D405C] dark:text-slate-300 dark:hover:text-white hover:bg-[#EFEFF6] dark:hover:bg-[#242849] transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
              </button>

              <div className="h-5 w-px bg-[#E6E6F2] dark:bg-[#26244C] hidden xs:block" />

              {/* Profile Dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((o) => !o);
                    setNotifOpen(false);
                  }}
                  aria-label="Admin profile menu"
                  className="flex items-center gap-2 rounded-full p-0.5 focus:outline-none focus:ring-2 focus:ring-[#5969FF]"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5969FF] to-[#FF407B] text-white text-xs font-bold flex items-center justify-center shadow-sm">
                    {initials}
                  </div>
                </button>
                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#151332] border border-[#E6E6F2] dark:border-[#26244C] rounded-lg shadow-xl py-1.5 z-50">
                    <div className="px-4 py-2.5 border-b border-[#E6E6F2] dark:border-[#26244C]">
                      <p className="text-xs font-bold text-[#3D405C] dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[#71748D] truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#E5E8FF] dark:bg-[#5969FF]/20 text-[#5969FF] text-[10px] font-bold">
                        {user.roles.join(', ')}
                      </span>
                    </div>
                    <Link
                      href="/"
                      target="_blank"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-[#3D405C] dark:text-slate-200 hover:bg-[#EFEFF6] dark:hover:bg-[#242849]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Public Campaign Website
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs text-[#FF407B] hover:bg-rose-50 dark:hover:bg-rose-950/30 text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Expandable Search Bar */}
          {mobileSearchOpen && (
            <div className="md:hidden px-3 pb-3 pt-1 border-t border-[#E6E6F2] dark:border-[#26244C]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9FA2B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search priorities, wards, feedback..."
                  className="w-full pl-9 pr-9 py-2 text-sm rounded-md border border-[#E6E6F2] dark:border-[#26244C] bg-[#FAFAFD] dark:bg-[#0E0C28] text-[#3D405C] dark:text-slate-100 focus:border-[#5969FF] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9FA2B8]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {searchResults.length > 0 && (
                <div className="mt-2 rounded-lg border border-[#E6E6F2] dark:border-[#26244C] bg-white dark:bg-[#151332] divide-y divide-[#E6E6F2] dark:divide-[#26244C] max-h-60 overflow-y-auto">
                  {searchResults.map((r, i) => (
                    <Link
                      key={i}
                      href={r.href}
                      onClick={() => {
                        setMobileSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="block px-3 py-2.5 hover:bg-[#EFEFF6] dark:hover:bg-[#242849]"
                    >
                      <span className="text-[10px] font-bold uppercase text-[#5969FF]">{r.type}</span>
                      <p className="text-xs font-semibold text-[#3D405C] dark:text-slate-100 truncate">
                        {r.title}
                      </p>
                      <p className="text-[11px] text-[#71748D] truncate">{r.subtitle}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
