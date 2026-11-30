import Link from 'next/link';
import { FileText, NotebookPen, ListChecks, Star, RefreshCw, Download, Lock } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { getPublicMaterials } from '@/lib/data';
import { formatBytes } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Chemistry Study Material – Notes, Practice & Revision',
  description:
    'Chemistry notes, PDF study materials, practice questions, important questions and revision material for Grade 11, Grade 12, JEE and NEET students.',
  alternates: { canonical: '/study-material' },
};

const types = [
  { Icon: NotebookPen, title: 'Chemistry Notes', text: 'Clear, topic-wise notes that follow what is taught in class.' },
  { Icon: FileText, title: 'PDF Study Materials', text: 'Downloadable PDFs for revision at home.' },
  { Icon: ListChecks, title: 'Practice Questions', text: 'Graded questions to build speed and accuracy.' },
  { Icon: Star, title: 'Important Questions', text: 'Frequently tested concepts and questions to focus on.' },
  { Icon: RefreshCw, title: 'Revision Materials', text: 'Quick-revision sheets before tests and examinations.' },
];

export default async function StudyMaterialPage() {
  const materials = await getPublicMaterials();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow eyebrow-light">Study Material</span>
          <h1>Chemistry study resources</h1>
          <p>Notes, practice and revision material to support what students learn in class.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="What we provide" title="Resources for every stage of learning" />
          <div className="feature-grid">
            {types.map(({ Icon, title, text }) => (
              <div key={title} className="feature-card">
                <span className="icon-bubble icon-bubble-lg">
                  <Icon size={24} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container narrow">
          <SectionHeading
            eyebrow="Free downloads"
            title="Public study material"
            subtitle="These files are open to everyone."
          />
          {materials.length === 0 ? (
            <div className="empty-state">
              <h3>No public downloads right now</h3>
              <p>New material is added regularly. Enrolled students receive their notes directly from the teacher.</p>
            </div>
          ) : (
            <ul className="material-list">
              {materials.map((m) => (
                <li key={m.id} className="material-item">
                  <span className="icon-bubble icon-bubble-lg">
                    <FileText size={22} />
                  </span>
                  <div className="material-info">
                    <strong>{m.title}</strong>
                    {m.description && <p>{m.description}</p>}
                    <span className="muted">
                      {[m.courses?.title, m.file_size ? formatBytes(m.file_size) : null].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  <a href={m.url} className="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer">
                    <Download size={15} /> Download
                  </a>
                </li>
              ))}
            </ul>
          )}

          <div className="notice-card">
            <Lock size={20} />
            <div>
              <strong>Material for enrolled students</strong>
              <p>
                Course notes and practice sets are shared privately with enrolled students through their batch group.{' '}
                <Link href="/contact#enquiry">Enquire to join a batch.</Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
