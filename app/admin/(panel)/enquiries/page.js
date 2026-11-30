import EnquiriesManager from '@/components/admin/EnquiriesManager';
import { ENQUIRY_STATUSES } from '@/lib/constants';

export const metadata = { title: 'Enquiries' };

export default async function EnquiriesPage({ searchParams }) {
  const sp = await searchParams;
  const status = typeof sp?.status === 'string' && ENQUIRY_STATUSES.some((s) => s.value === sp.status) ? sp.status : '';
  return <EnquiriesManager initialStatus={status} />;
}
