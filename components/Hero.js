import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Video, BookOpen, Users } from 'lucide-react';

function MoleculeArt() {
  return (
    <svg className="molecule" viewBox="0 0 400 400" role="img" aria-label="Decorative molecular structure">
      <defs>
        <linearGradient id="mol-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e3c476" />
          <stop offset="1" stopColor="#b8913a" />
        </linearGradient>
      </defs>
      <g stroke="rgba(255,255,255,0.35)" strokeWidth="3" fill="none" strokeLinecap="round">
        <polygon points="200,70 286,120 286,220 200,270 114,220 114,120" />
        <line x1="200" y1="70" x2="200" y2="20" />
        <line x1="286" y1="220" x2="340" y2="250" />
        <line x1="114" y1="220" x2="60" y2="250" />
        <line x1="286" y1="120" x2="350" y2="95" />
        <line x1="200" y1="270" x2="200" y2="340" />
      </g>
      <g>
        <circle cx="200" cy="70" r="14" fill="url(#mol-gold)" />
        <circle cx="286" cy="120" r="12" fill="#1fb5c9" />
        <circle cx="286" cy="220" r="14" fill="url(#mol-gold)" />
        <circle cx="200" cy="270" r="12" fill="#1fb5c9" />
        <circle cx="114" cy="220" r="14" fill="url(#mol-gold)" />
        <circle cx="114" cy="120" r="12" fill="#1fb5c9" />
        <circle cx="200" cy="20" r="9" fill="#fff" opacity="0.9" />
        <circle cx="340" cy="250" r="9" fill="#fff" opacity="0.9" />
        <circle cx="60" cy="250" r="9" fill="#fff" opacity="0.9" />
        <circle cx="350" cy="95" r="9" fill="#fff" opacity="0.9" />
        <circle cx="200" cy="340" r="9" fill="#fff" opacity="0.9" />
      </g>
    </svg>
  );
}

export default function Hero({ settings }) {
  const s = settings;
  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow eyebrow-light">Live online Chemistry · Zoom classes</span>
          <h1>{s.hero_title}</h1>
          <p className="hero-sub">{s.hero_subtitle}</p>
          <div className="hero-actions">
            <Link href="/courses" className="btn btn-gold btn-lg">
              Explore Courses <ArrowRight size={18} />
            </Link>
            <Link href="/contact#enquiry" className="btn btn-ghost-light btn-lg">
              Enquire Now
            </Link>
          </div>
          <ul className="hero-points">
            <li>
              <Video size={18} /> Live interactive classes
            </li>
            <li>
              <Users size={18} /> Personal guidance
            </li>
            <li>
              <BookOpen size={18} /> Study resources
            </li>
          </ul>
        </div>

        <div className="hero-visual">
          <div className="hero-card">
            {s.hero_image_url ? (
              <Image
                src={s.hero_image_url}
                alt={`${s.faculty_name} teaching Chemistry`}
                fill
                priority
                sizes="(max-width: 900px) 90vw, 480px"
                style={{ objectFit: 'cover' }}
              />
            ) : (
              <MoleculeArt />
            )}
            <div className="hero-badge">
              <strong>{s.faculty_name}</strong>
              <span>{s.faculty_title}</span>
            </div>
          </div>
          <div className="hero-chip chip-a">Grade 11 · Grade 12</div>
          <div className="hero-chip chip-b">JEE · NEET</div>
        </div>
      </div>
    </section>
  );
}
