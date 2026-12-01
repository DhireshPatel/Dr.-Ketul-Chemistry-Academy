import Link from 'next/link';
import {
  Video,
  MonitorPlay,
  PenTool,
  MessageCircle,
  CalendarDays,
  Wifi,
  Headphones,
  Monitor,
  ShieldCheck,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import SectionHeading from '@/components/SectionHeading';
import DualTime from '@/components/DualTime';
import { getActiveBatches } from '@/lib/data';
import { formatDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Live Online Chemistry Classes on Zoom',
  description:
    'See how our live online Chemistry classes work: Zoom sessions, digital writing, doubt-solving, class schedule in Dubai and India time, and how students receive joining details.',
  alternates: { canonical: '/live-classes' },
};

const features = [
  { Icon: Video, title: 'Classes on Zoom', text: 'All classes are conducted live through Zoom so students can learn from anywhere in the world.' },
  { Icon: MessageCircle, title: 'Live interactive teaching', text: 'Students can ask questions, answer problems and take part – it is a conversation, not a recording.' },
  { Icon: PenTool, title: 'Screen sharing & digital writing', text: 'Concepts, mechanisms and numericals are explained step by step with a digital writing board.' },
  { Icon: MonitorPlay, title: 'Doubt-solving sessions', text: 'Dedicated sessions help students clear doubts and revise difficult topics.' },
];

const requirements = [
  { Icon: Monitor, text: 'A laptop, desktop or tablet (a phone works in an emergency, but a bigger screen is better)' },
  { Icon: Wifi, text: 'A stable internet connection' },
  { Icon: Headphones, text: 'Headphones with a microphone for clear audio' },
  { Icon: Video, text: 'The free Zoom app installed on the device' },
  { Icon: PenTool, text: 'A notebook, pen and the study material shared by the teacher' },
];

export default async function LiveClassesPage() {
  const batches = await getActiveBatches();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow eyebrow-light">Live Classes</span>
          <h1>How our live online classes work</h1>
          <p>Interactive live Chemistry classes designed to make learning simple, concept-focused, and engaging for every student.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="The classroom" title="A real classroom, online" />
          <div className="feature-grid feature-grid-4">
            {features.map(({ Icon, title, text }) => (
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
        <div className="container">
          <SectionHeading
            eyebrow="Class schedule"
            title="Current batches"
            subtitle="Explore our current Chemistry batches, class schedules, and learning options. Find the right batch to begin your learning journey."
          />
          {batches.length === 0 ? (
            <div className="empty-state">
              <h3>Batch timings will be announced soon</h3>
              <p>Send us an enquiry with your preferred timing and we will suggest the best batch.</p>
              <Link href="/contact#enquiry" className="btn btn-primary">
                Enquire Now
              </Link>
            </div>
          ) : (
            <div className="schedule-table-wrap">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>Course</th>
                    <th>Days</th>
                    <th>Timing</th>
                    <th>Starts</th>
                  </tr>
                </thead>
                <tbody>
                  {batches.map((b) => (
                    <tr key={b.id}>
                      <td data-label="Batch">
                        <strong>{b.name}</strong>
                      </td>
                      <td data-label="Course">{b.courses?.title || '—'}</td>
                      <td data-label="Days">{b.class_days || '—'}</td>
                      <td data-label="Timing">
                        {b.start_time ? (
                          <DualTime date={b.start_date} start={b.start_time} end={b.end_time} timeZone={b.timezone} />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td data-label="Starts">{b.start_date ? formatDate(b.start_date) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div>
            <span className="eyebrow">Technical requirements</span>
            <h2>What students need</h2>
            <ul className="req-list">
              {requirements.map(({ Icon, text }) => (
                <li key={text}>
                  <span className="icon-bubble">
                    <Icon size={18} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="side-card join-card">
            <h3>
              <FaWhatsapp size={22} /> How you receive joining details
            </h3>
            <ol className="join-steps">
              <li>After enrolment, you are added to a private WhatsApp group for your batch.</li>
              <li>Our team shares the Zoom meeting invitation and passcode in that group before each class.</li>
              <li>Open the Zoom link at class time, enter the passcode and join.</li>
            </ol>
            <p className="privacy-note">
              <ShieldCheck size={16} /> For students&apos; safety, Zoom links and passcodes are never published on
              this website. Please do not share them with anyone outside your batch.
            </p>
            <Link href="/contact#enquiry" className="btn btn-primary btn-block">
              <CalendarDays size={16} /> Enquire about a batch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
