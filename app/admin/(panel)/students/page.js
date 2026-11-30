import StudentsManager from '@/components/admin/StudentsManager';
import { UUID_RE } from '@/lib/validation';

export const metadata = { title: 'Students' };

export default async function StudentsPage({ searchParams }) {
  const sp = await searchParams;
  const from = typeof sp?.from === 'string' && UUID_RE.test(sp.from) ? sp.from : '';
  return <StudentsManager fromEnquiry={from} />;
}
