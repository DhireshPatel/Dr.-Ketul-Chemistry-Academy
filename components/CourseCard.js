import Link from 'next/link';
import Image from 'next/image';
import { Clock, GraduationCap, ArrowRight, FlaskConical } from 'lucide-react';
import { formatPrice, lines } from '@/lib/format';

export default function CourseCard({ course }) {
  const price = formatPrice(course.price, course.currency);
  const topics = lines(course.topics).slice(0, 3);
  const comingSoon = course.status === 'coming_soon';

  return (
    <article className="course-card">
      <div className="course-media">
        {course.image_url ? (
          <Image
            src={course.image_url}
            alt=""
            fill
            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div className="course-media-fallback" aria-hidden="true">
            <FlaskConical size={42} />
          </div>
        )}
        <span className={`status-pill ${comingSoon ? 'soon' : 'avail'}`}>
          {comingSoon ? 'Coming Soon' : 'Available'}
        </span>
      </div>

      <div className="course-body">
        <div className="course-tags">
          {course.target_exam && (
            <span className="tag">
              <GraduationCap size={14} /> {course.target_exam}
            </span>
          )}
          {course.category && <span className="tag tag-muted">{course.category}</span>}
        </div>

        <h3>
          <Link href={`/courses/${course.slug}`}>{course.title}</Link>
        </h3>
        {course.short_description && <p className="course-desc">{course.short_description}</p>}

        {topics.length > 0 && (
          <ul className="course-topics">
            {topics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}

        <div className="course-meta">
          {course.duration && (
            <span>
              <Clock size={15} /> {course.duration}
            </span>
          )}
          <span className="course-price">{price || 'Contact us for fee'}</span>
        </div>

        <div className="course-actions">
          <Link href={`/courses/${course.slug}`} className="btn btn-outline btn-sm">
            View details <ArrowRight size={15} />
          </Link>
          <Link href={`/contact?course=${course.slug}#enquiry`} className="btn btn-primary btn-sm">
            Enquire Now
          </Link>
        </div>
      </div>
    </article>
  );
}
