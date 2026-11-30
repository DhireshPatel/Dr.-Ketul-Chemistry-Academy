import Link from 'next/link';
import Image from 'next/image';
import { FlaskConical, Mail, Phone, MapPin } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaYoutube, FaLinkedinIn, FaXTwitter, FaWhatsapp } from 'react-icons/fa6';
import { NAV_LINKS } from '@/lib/constants';
import { whatsappLink } from '@/lib/format';

export default function Footer({ settings }) {
  const s = settings;
  const wa = whatsappLink(s.whatsapp_number);
  const socials = [
    { href: s.social_facebook, label: 'Facebook', Icon: FaFacebookF },
    { href: s.social_instagram, label: 'Instagram', Icon: FaInstagram },
    { href: s.social_youtube, label: 'YouTube', Icon: FaYoutube },
    { href: s.social_linkedin, label: 'LinkedIn', Icon: FaLinkedinIn },
    { href: s.social_x, label: 'X (Twitter)', Icon: FaXTwitter },
  ].filter((x) => x.href);

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Link href="/" className="brand brand-light">
            {s.logo_url ? (
              <Image src={s.logo_url} alt="" width={40} height={40} className="brand-logo" />
            ) : (
              <span className="brand-mark" aria-hidden="true">
                <FlaskConical size={20} />
              </span>
            )}
            <span className="brand-name">{s.academy_name}</span>
          </Link>
          <p>{s.footer_text}</p>
          {socials.length > 0 && (
            <div className="social-row">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <Icon size={16} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="footer-title">Explore</h3>
          <ul className="footer-list">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="footer-title">Contact</h3>
          <ul className="footer-list footer-contact">
            {s.contact_email && (
              <li>
                <Mail size={16} /> <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>
              </li>
            )}
            {wa && (
              <li>
                <FaWhatsapp size={16} />{' '}
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  {s.whatsapp_number}
                </a>
              </li>
            )}
            {s.phone_number && (
              <li>
                <Phone size={16} /> <a href={`tel:${s.phone_number}`}>{s.phone_number}</a>
              </li>
            )}
            {s.country_info && (
              <li>
                <MapPin size={16} /> <span>{s.country_info}</span>
              </li>
            )}
            <li>
              <Link href="/contact#enquiry" className="footer-enquire">
                Send an enquiry →
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>
            © {new Date().getFullYear()} {s.academy_name}. All rights reserved.
          </span>
          <span className="footer-legal">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms and Conditions</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
