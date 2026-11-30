import Link from 'next/link';
import CoursesExplorer from '@/components/CoursesExplorer';
import { getCourses } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Online Chemistry Courses – Grade 11, Grade 12, JEE & NEET',
  description:
    'Explore live online Chemistry courses for Grade 11, Grade 12, JEE and NEET students. Structured classes on Zoom, doubt-solving and study materials.',
  alternates: { canonical: '/courses' },
};

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow eyebrow-light">Courses</span>
          <h1>Online Chemistry Courses</h1>
          <p>Live classes for Grade 11, Grade 12, JEE and NEET – shaped around your curriculum and exam.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {courses.length === 0 ? (
            <div className="empty-state">
              <h3>Courses are coming soon</h3>
              <p>Our course catalogue is being prepared. Send an enquiry and we will guide you personally.</p>
              <Link href="/contact#enquiry" className="btn btn-primary">
                Enquire Now
              </Link>
            </div>
          ) : (
            <CoursesExplorer courses={courses} />
          )}
        </div>
      </section>
    </>
  );
}
