import { Mail, Phone, MapPin, Globe } from 'lucide-react';
import { FaWhatsapp, FaFacebookF, FaInstagram, FaYoutube, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import EnquiryForm from '@/components/EnquiryForm';
import { getSettings, getCourses } from '@/lib/data';
import { whatsappLink } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact & Enquiry – Online Chemistry Classes',
  description:
    'Contact the academy or send an enquiry about live online Chemistry classes for Grade 11, Grade 12, JEE and NEET. Our team will reach you on WhatsApp or email.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage({ searchParams }) {
  const sp = await searchParams;
  const [s, courses] = await Promise.all([getSettings(), getCourses()]);
  const wa = whatsappLink(s.whatsapp_number, `Hello! I would like to know more about your Chemistry classes.`);
  const course = typeof sp?.course === 'string' ? sp.course : '';

  const socials = [
    { href: s.social_facebook, label: 'Facebook', Icon: FaFacebookF },
    { href: s.social_instagram, label: 'Instagram', Icon: FaInstagram },
    { href: s.social_youtube, label: 'YouTube', Icon: FaYoutube },
    { href: s.social_linkedin, label: 'LinkedIn', Icon: FaLinkedinIn },
    { href: s.social_x, label: 'X (Twitter)', Icon: FaXTwitter },
  ].filter((x) => x.href);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow eyebrow-light">Contact</span>
          <h1>Get in touch</h1>
          <p>Send an enquiry and our team will contact you personally.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-layout">
          <div className="contact-info">
            <h2>Academy contact details</h2>
            <ul className="contact-list">
              {s.contact_email && (
                <li>
                  <span className="icon-bubble">
                    <Mail size={18} />
                  </span>
                  <div>
                    <strong>Email</strong>
                    <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>
                  </div>
                </li>
              )}
              {wa && (
                <li>
                  <span className="icon-bubble">
                    <FaWhatsapp size={18} />
                  </span>
                  <div>
                    <strong>WhatsApp</strong>
                    <a href={wa} target="_blank" rel="noopener noreferrer">
                      {s.whatsapp_number}
                    </a>
                  </div>
                </li>
              )}
              {s.phone_number && (
                <li>
                  <span className="icon-bubble">
                    <Phone size={18} />
                  </span>
                  <div>
                    <strong>Phone</strong>
                    <a href={`tel:${s.phone_number}`}>{s.phone_number}</a>
                  </div>
                </li>
              )}
              {s.country_info && (
                <li>
                  <span className="icon-bubble">
                    <Globe size={18} />
                  </span>
                  <div>
                    <strong>Countries served</strong>
                    <span>{s.country_info}</span>
                  </div>
                </li>
              )}
              {s.address && (
                <li>
                  <span className="icon-bubble">
                    <MapPin size={18} />
                  </span>
                  <div>
                    <strong>Address</strong>
                    <span>{s.address}</span>
                  </div>
                </li>
              )}
            </ul>

            {socials.length > 0 && (
              <div className="social-row social-row-dark">
                {socials.map(({ href, label, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}

            {!s.contact_email && !wa && !s.phone_number && (
              <p className="muted">Please use the enquiry form and we will get back to you.</p>
            )}
          </div>

          <div id="enquiry" className="enquiry-wrap">
            <h2>Send us an enquiry</h2>
            <p className="muted">Fill in the form and we will contact you shortly on WhatsApp or email.</p>
            <EnquiryForm courses={courses} defaultCourseSlug={course} />
          </div>
        </div>
      </section>
    </>
  );
}
