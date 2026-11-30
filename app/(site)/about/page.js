import Link from 'next/link';
import { Eye, Flag, Compass, Atom } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import FacultyCard from '@/components/FacultyCard';
import { getSettings } from '@/lib/data';
import { lines, paragraphs } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  return {
    title: `About ${s.faculty_name} & the Academy`,
    description: `Meet ${s.faculty_name} and learn about our vision, mission and teaching methodology for online Chemistry classes (Grade 11, Grade 12, JEE, NEET).`,
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const s = await getSettings();
  const methodology = lines(s.methodology);
  const expertise = lines(s.expertise_areas);
  const reasons = lines(s.why_choose_text);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow eyebrow-light">About us</span>
          <h1>About {s.academy_name}</h1>
          <p>{s.tagline}</p>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          {paragraphs(s.about_text).map((p) => (
            <p key={p} className="lead-text">
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeading eyebrow="Our Faculty" title={`Meet ${s.faculty_name}`} />
          <FacultyCard settings={s} id="faculty" />
        </div>
      </section>

      <section className="section">
        <div className="container two-col-cards">
          <div className="info-card">
            <span className="icon-bubble icon-bubble-lg">
              <Eye size={24} />
            </span>
            <h3>Our Vision</h3>
            <p>{s.vision}</p>
          </div>
          <div className="info-card">
            <span className="icon-bubble icon-bubble-lg">
              <Flag size={24} />
            </span>
            <h3>Our Mission</h3>
            <p>{s.mission}</p>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeading eyebrow="Teaching Methodology" title="How we teach Chemistry" />
          <ol className="method-list">
            {methodology.map((m, i) => (
              <li key={m}>
                <span className="step-num">{i + 1}</span>
                <p>{m}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {expertise.length > 0 && (
        <section className="section">
          <div className="container narrow">
            <SectionHeading eyebrow="Academic Expertise" title="Areas we teach" />
            <ul className="chip-list chip-list-center">
              {expertise.map((x) => (
                <li key={x}>
                  <Atom size={14} /> {x}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section section-navy">
        <div className="container narrow">
          <SectionHeading eyebrow="Why Choose Us" title="Why students choose the academy" />
          <ul className="check-list">
            {(reasons.length
              ? reasons
              : [
                  'Live, interactive classes taught by the founder',
                  'Concept-first teaching with regular practice',
                  'Syllabus and board details tailored to each student',
                  'Doubt-solving support and study resources',
                  'Personal guidance from enquiry to enrolment',
                ]
            ).map((r) => (
              <li key={r}>
                <Compass size={18} /> {r}
              </li>
            ))}
          </ul>
          <div className="center-row">
            <Link href="/contact#enquiry" className="btn btn-gold btn-lg">
              Enquire Now
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
