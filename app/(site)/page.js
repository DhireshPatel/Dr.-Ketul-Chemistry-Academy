import Link from 'next/link';
import {
  Atom,
  Video,
  Lightbulb,
  Target,
  MessageCircle,
  BookOpen,
  GraduationCap,
  Users,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import Hero from '@/components/Hero';
import SectionHeading from '@/components/SectionHeading';
import CourseCard from '@/components/CourseCard';
import FacultyCard from '@/components/FacultyCard';
import Testimonials from '@/components/Testimonials';
import { getSettings, getCourses, getTestimonials } from '@/lib/data';
import { paragraphs } from '@/lib/format';

export const dynamic = 'force-dynamic';

const highlights = [
  { Icon: Lightbulb, title: 'Concept-based learning', text: 'We start from the idea behind each topic so that students understand, not memorise.' },
  { Icon: Video, title: 'Structured live classes', text: 'Planned, syllabus-aligned live sessions on Zoom with clear learning goals.' },
  { Icon: Users, title: 'Personal academic guidance', text: 'Individual attention and guidance to help every student progress.' },
  { Icon: MessageCircle, title: 'Doubt-solving support', text: 'Dedicated sessions and in-class discussion to clear questions quickly.' },
  { Icon: Target, title: 'Exam-focused preparation', text: 'Regular practice and revision matched to your examination.' },
];

const why = [
  { Icon: GraduationCap, title: 'Expert Faculty', text: 'Learn directly from Dr. Ketul Kumawat, who leads every programme.' },
  { Icon: Video, title: 'Live Interactive Classes', text: 'Real-time teaching with screen sharing, digital writing and questions.' },
  { Icon: Atom, title: 'Concept Clarity', text: 'Step-by-step explanations that build a strong foundation in Chemistry.' },
  { Icon: Target, title: 'Exam-Oriented Learning', text: 'Practice and revision aligned to school boards, JEE and NEET.' },
  { Icon: MessageCircle, title: 'Doubt Resolution', text: 'Get your questions answered in class and in doubt-solving sessions.' },
  { Icon: BookOpen, title: 'Study Resources', text: 'Notes, practice questions and revision material for enrolled students.' },
];

const steps = [
  { title: 'Explore Courses', text: 'Browse our programmes and find the right fit.' },
  { title: 'Submit an Enquiry', text: 'Fill in the short enquiry form.' },
  { title: 'Connect with Our Team', text: 'We contact you on WhatsApp or email.' },
  { title: 'Complete Payment', text: 'Pay as agreed with our team – no online checkout.' },
  { title: 'Join Your Live Classes', text: 'Receive joining details in your batch WhatsApp group.' },
];

export default async function HomePage() {
  const [settings, courses, testimonials] = await Promise.all([getSettings(), getCourses(), getTestimonials()]);
  const featured = [...courses].sort((a, b) => Number(b.is_featured) - Number(a.is_featured)).slice(0, 6);

  return (
    <>
      <Hero settings={settings} />

      <section className="section" aria-labelledby="about-title">
        <div className="container about-split">
          <div>
            <span className="eyebrow">About the Academy</span>
            <h2 id="about-title">Chemistry taught with clarity, structure and care</h2>
            {paragraphs(settings.about_text).slice(0, 2).map((p) => (
              <p key={p} className="lead-text">
                {p}
              </p>
            ))}
            <Link href="/about" className="btn btn-outline">
              Learn more about us <ArrowRight size={16} />
            </Link>
          </div>
          <ul className="highlight-list">
            {highlights.map(({ Icon, title, text }) => (
              <li key={title}>
                <span className="icon-bubble">
                  <Icon size={20} />
                </span>
                <div>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="featured-title">
        <div className="container">
          <SectionHeading
            eyebrow="Featured Courses"
            title="Programmes for Grade 11, Grade 12, JEE & NEET"
            subtitle="Live online Chemistry courses designed around your curriculum and examination."
          />
          {featured.length === 0 ? (
            <div className="empty-state">
              <h3>Courses are coming soon</h3>
              <p>Our course catalogue is being prepared. Send an enquiry and we will guide you personally.</p>
              <Link href="/contact#enquiry" className="btn btn-primary">
                Enquire Now
              </Link>
            </div>
          ) : (
            <>
              <div className="course-grid">
                {featured.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
              </div>
              <div className="center-row">
                <Link href="/courses" className="btn btn-outline">
                  View all courses <ArrowRight size={16} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="container">
          <SectionHeading
            eyebrow="Why Choose Us"
            title="A learning experience built around the student"
            subtitle="Everything you need to learn Chemistry confidently, online."
          />
          <div className="feature-grid">
            {why.map(({ Icon, title, text }) => (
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

      <section className="section section-navy" aria-labelledby="faculty-title">
        <div className="container">
          <SectionHeading eyebrow="Our Faculty" title={`Meet ${settings.faculty_name}`} />
          <FacultyCard settings={settings} />
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="container">
          <SectionHeading
            eyebrow="How It Works"
            title="From enquiry to your first live class"
            subtitle="A simple, personal process – no online checkout."
          />
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Testimonials testimonials={testimonials} />

      <section className="cta-band">
        <div className="container cta-inner">
          <div>
            <h2>Start Your Chemistry Learning Journey Today.</h2>
            <p>
              <ShieldCheck size={16} /> Personal guidance from our team – we reply on WhatsApp or email.
            </p>
          </div>
          <Link href="/contact#enquiry" className="btn btn-gold btn-lg">
            Enquire Now
          </Link>
        </div>
      </section>
    </>
  );
}
