import { redirect } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { createClient } from '@/lib/supabase/server';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

// Second line of defence (the middleware is the first): verify the user is a signed-in admin
// on the server before rendering anything from the dashboard.
export default async function PanelLayout({ children }) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    redirect('/admin/login?error=config');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (!profile || profile.role !== 'admin') redirect('/admin/login?error=unauthorized');

  const settings = await getSettings();

  return (
    <AdminShell adminEmail={user.email} academyName={settings.academy_name}>
      {children}
    </AdminShell>
  );
}
