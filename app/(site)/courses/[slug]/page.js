import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Clock, CalendarDays, Video, GraduationCap, BadgeCheck, Layers } from 'lucide-react';
import FacultyCard from '@/components/FacultyCard';
import DualTime from '@/components/DualTime';
import { getCourseBySlug, getSettings, getActiveBatches, siteUrl } from '@/lib/data';
import { formatPrice, lines, paragraphs, formatDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: 'Course not found' };
  const description =
    course.short_description || `Live online ${course.title} classes on Zoom with expert guidance and doubt-solving.`;
  return {
    title: `${course.title} – Live Online Classes`,
    description,
    alternates: { canonical: `/courses/${course.slug}` },
    openGraph: {
      title: course.title,
      description,
      type: 'website',
      ...(course.image_url ? { images: [{ url: course.image_url }] } : {}),
    },
  };
}

export default async function CourseDetailPage({ params }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const [settings, batches] = await Promise.all([getSettings(), getActiveBatches(course.id)]);
  const price = formatPrice(course.price, course.currency);
  const topics = lines(course.topics);
  const syllabus = lines(course.syllabus);
  const faqs = Array.isArray(course.faqs) ? course.faqs.filter((f) => f?.q && f?.a) : [];
  const comingSoon = course.status === 'coming_soon';
  const enquireHref = `/contact?course=${course.slug}#enquiry`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.short_description || course.description || undefined,
    url: `${siteUrl()}/courses/${course.slug}`,
    provider: { '@type': 'Organization', name: settings.academy_name, url: siteUrl() },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="page-hero page-hero-left">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/courses">Courses</Link> / <span>{course.title}</span>
          </nav>
          <div className="course-hero-tags">
            {course.target_exam && (
              <span className="tag tag-light">
                <GraduationCap size={14} /> {course.target_exam}
              </span>
            )}
            {course.category && <span className="tag tag-light">{course.category}</span>}
            <span className={`status-pill inline ${comingSoon ? 'soon' : 'avail'}`}>
              {comingSoon ? 'Coming Soon' : 'Available'}
            </span>
          </div>
          <h1>{course.title}</h1>
          {course.short_description && <p>{course.short_description}</p>}
        </div>
      </section>

      <section className="section">
        <div className="container detail-layout">
          <div className="detail-main">
            {course.image_url && (
              <div className="detail-image">
                <Image
                  src={course.image_url}
                  alt={course.title}
                  fill
                  priority
                  sizes="(max-width: 1000px) 100vw, 760px"
                  style={{ objectFit: 'cover' }}
                />
              </div>
            )}

            {course.description && (
              <div className="detail-block">
                <h2>Course overview</h2>
                {paragraphs(course.description).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            )}

            {course.who_should_join && (
              <div className="detail-block">
                <h2>Who should join</h2>
                {paragraphs(course.who_should_join).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            )}

            {topics.length > 0 && (
              <div className="detail-block">
                <h2>Topics covered</h2>
                <ul className="check-grid">
                  {topics.map((t) => (
                    <li key={t}>
                      <BadgeCheck size={18} /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {syllabus.length > 0 && (
              <div className="detail-block">
                <h2>Syllabus</h2>
                {course.board_or_syllabus && <p className="muted">Board / syllabus: {course.board_or_syllabus}</p>}
                <ol className="syllabus-list">
                  {syllabus.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ol>
              </div>
            )}

            {(course.schedule || batches.length > 0) && (
              <div className="detail-block">
                <h2>Class schedule</h2>
                {course.schedule && <p>{course.schedule}</p>}
                {batches.length > 0 && (
                  <div className="batch-list">
                    {batches.map((b) => (
                      <div key={b.id} className="batch-item">
                        <strong>{b.name}</strong>
                        <span className="muted">
                          {[b.class_days, b.start_date ? `Starts ${formatDate(b.start_date)}` : null]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                        {b.start_time && (
                          <DualTime date={b.start_date} start={b.start_time} end={b.end_time} timeZone={b.timezone} />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {faqs.length > 0 && (
              <div className="detail-block">
                <h2>Frequently asked questions</h2>
                <div className="faq-list">
                  {faqs.map((f, i) => (
                    <details key={i} className="faq-item">
                      <summary>{f.q}</summary>
                      <p>{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="detail-side">
            <div className="side-card">
              <div className="side-price">
                <span>Course fee</span>
                <strong>{price || 'Contact us for fee'}</strong>
              </div>
              <ul className="side-facts">
                {course.duration && (
                  <li>
                    <Clock size={18} /> <span>Duration</span> <strong>{course.duration}</strong>
                  </li>
                )}
                {course.teaching_format && (
                  <li>
                    <Video size={18} /> <span>Format</span> <strong>{course.teaching_format}</strong>
                  </li>
                )}
                {course.target_exam && (
                  <li>
                    <Layers size={18} /> <span>Level</span> <strong>{course.target_exam}</strong>
                  </li>
                )}
                {course.schedule && (
                  <li>
                    <CalendarDays size={18} /> <span>Schedule</span> <strong>{course.schedule}</strong>
                  </li>
                )}
              </ul>
              <Link href={enquireHref} className="btn btn-primary btn-lg btn-block">
                Enquire Now
              </Link>
              <p className="form-note">No online payment – our team will contact you personally.</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2 className="center-title">Your faculty</h2>
          <FacultyCard settings={settings} />
        </div>
      </section>
    </>
  );
}
