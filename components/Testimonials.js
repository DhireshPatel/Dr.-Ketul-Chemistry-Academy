import { Quote, Star } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';

// Renders only testimonials the admin has published. Hidden completely when there are none.
export default function Testimonials({ testimonials }) {
  if (!testimonials || testimonials.length === 0) return null;
  return (
    <section className="section section-alt" aria-labelledby="testimonials-title">
      <div className="container">
        <SectionHeading
          eyebrow="Testimonials"
          title="What students and parents say"
          subtitle="Feedback shared with us by our students and their families."
        />
        <div className="testimonial-grid">
          {testimonials.map((t) => (
            <figure key={t.id} className="testimonial-card">
              <Quote size={28} className="quote-icon" aria-hidden="true" />
              {t.rating ? (
                <div className="stars" aria-label={`${t.rating} out of 5`}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>
              ) : null}
              <blockquote>{t.content}</blockquote>
              <figcaption>
                <strong>{t.name}</strong>
                <span>{[t.role_or_grade, t.country].filter(Boolean).join(' · ')}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
