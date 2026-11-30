import Image from 'next/image';
import { GraduationCap, Award } from 'lucide-react';
import { lines, paragraphs } from '@/lib/format';

export default function FacultyCard({ settings, id }) {
  const s = settings;
  const expertise = lines(s.faculty_expertise);
  const initials = (s.faculty_name || 'KK')
    .replace(/^(dr\.?|prof\.?)\s+/i, '')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="faculty" id={id}>
      <div className="faculty-photo">
        {s.faculty_photo_url ? (
          <Image
            src={s.faculty_photo_url}
            alt={s.faculty_name}
            fill
            sizes="(max-width: 800px) 80vw, 380px"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div className="faculty-initials" aria-label={`${s.faculty_name} photo placeholder`}>
            {initials}
          </div>
        )}
      </div>
      <div className="faculty-info">
        <h3>{s.faculty_name}</h3>
        <p className="faculty-title">{s.faculty_title}</p>
        {paragraphs(s.faculty_bio).map((p) => (
          <p key={p}>{p}</p>
        ))}
        {s.faculty_background && (
          <div className="faculty-block">
            <h4>
              <GraduationCap size={18} /> Academic background
            </h4>
            {paragraphs(s.faculty_background).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        )}
        {expertise.length > 0 && (
          <div className="faculty-block">
            <h4>
              <Award size={18} /> Teaching expertise
            </h4>
            <ul className="chip-list">
              {expertise.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
