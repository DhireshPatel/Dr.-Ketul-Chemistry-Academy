import { getSettings } from '@/lib/data';
import { paragraphs } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Privacy Policy',
  description: 'How we collect and use the information you share when you enquire about our Chemistry classes.',
  alternates: { canonical: '/privacy-policy' },
};

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Privacy Policy</h1>
        </div>
      </section>
      <section className="section">
        <div className="container narrow prose">
          {paragraphs(s.privacy_policy).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>
    </>
  );
}
