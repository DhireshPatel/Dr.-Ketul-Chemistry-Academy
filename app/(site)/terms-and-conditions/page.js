import { getSettings } from '@/lib/data';
import { paragraphs } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Terms and Conditions',
  description: 'Terms and conditions for enrolling in our live online Chemistry classes.',
  alternates: { canonical: '/terms-and-conditions' },
};

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Terms and Conditions</h1>
        </div>
      </section>
      <section className="section">
        <div className="container narrow prose">
          {paragraphs(s.terms_conditions).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>
    </>
  );
}
