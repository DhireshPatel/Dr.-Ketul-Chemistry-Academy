'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Inbox,
  Users,
  BookOpen,
  Layers,
  Video,
  FileText,
  Quote,
  Settings,
  LogOut,
  Menu,
  X,
  FlaskConical,
  Bell,
  ExternalLink,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import AdminProviders from '@/components/admin/Providers';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/admin/enquiries', label: 'Enquiries', Icon: Inbox, badge: true },
  { href: '/admin/students', label: 'Students', Icon: Users },
  { href: '/admin/courses', label: 'Courses', Icon: BookOpen },
  { href: '/admin/batches', label: 'Batches', Icon: Layers },
  { href: '/admin/classes', label: 'Zoom Classes', Icon: Video },
  { href: '/admin/materials', label: 'Study Material', Icon: FileText },
  { href: '/admin/testimonials', label: 'Testimonials', Icon: Quote },
  { href: '/admin/settings', label: 'Website Settings', Icon: Settings },
];

export default function AdminShell({ children, adminEmail, academyName }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => setOpen(false), [pathname]);

  // Dashboard notification: number of enquiries the admin has not opened yet
  useEffect(() => {
    let active = true;
    const supabase = createClient();
    async function load() {
      const { count } = await supabase
        .from('enquiries')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false);
      if (active) setUnread(count || 0);
    }
    load();
    const timer = setInterval(load, 45000);
    const onChange = () => load();
    window.addEventListener('enquiries-changed', onChange);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('enquiries-changed', onChange);
    };
  }, [pathname]);

  async function logout() {
    await createClient().auth.signOut();
    router.replace('/admin/login');
    router.refresh();
  }

  const current = NAV.find((n) => pathname.startsWith(n.href));

  return (
    <AdminProviders>
      <div className="admin-app">
        <aside className={`admin-sidebar ${open ? 'is-open' : ''}`} aria-label="Admin navigation">
          <div className="admin-brand">
            <span className="brand-mark" aria-hidden="true">
              <FlaskConical size={20} />
            </span>
            <div>
              <strong>{academyName}</strong>
              <span>Admin dashboard</span>
            </div>
          </div>

          <nav className="admin-nav">
            {NAV.map(({ href, label, Icon, badge }) => (
              <Link key={href} href={href} className={pathname.startsWith(href) ? 'active' : ''}>
                <Icon size={18} />
                <span>{label}</span>
                {badge && unread > 0 && <em className="nav-badge">{unread > 99 ? '99+' : unread}</em>}
              </Link>
            ))}
          </nav>

          <div className="admin-sidebar-foot">
            <Link href="/" target="_blank" className="admin-nav-link">
              <ExternalLink size={16} /> View website
            </Link>
            <button type="button" onClick={logout} className="admin-nav-link">
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </aside>

        {open && <div className="admin-overlay" onClick={() => setOpen(false)} aria-hidden="true" />}

        <div className="admin-main">
          <header className="admin-header">
            <button
              type="button"
              className="icon-btn admin-menu-btn"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
            <h2 className="admin-title">{current?.label || 'Admin'}</h2>
            <div className="admin-header-right">
              <Link href="/admin/enquiries?status=new" className="icon-btn bell" aria-label={`${unread} new enquiries`}>
                <Bell size={20} />
                {unread > 0 && <span className="bell-dot">{unread > 99 ? '99+' : unread}</span>}
              </Link>
              <span className="admin-user" title={adminEmail}>
                {adminEmail}
              </span>
            </div>
          </header>
          <div className="admin-content">{children}</div>
        </div>
      </div>
    </AdminProviders>
  );
}
