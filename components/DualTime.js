import { dualTime } from '@/lib/time';

// Shows a class time in both Dubai/UAE time and India time.
export default function DualTime({ date, start, end, timeZone, showDate = false }) {
  const t = dualTime({ date, start, end, timeZone });
  if (!t) return null;
  return (
    <span className="dual-time">
      <span className="dual-chip">
        <strong>Dubai / UAE</strong> {t.dubai}
        {showDate && <em> · {t.dubaiDate}</em>}
      </span>
      <span className="dual-chip">
        <strong>India</strong> {t.india}
        {showDate && <em> · {t.indiaDate}</em>}
      </span>
    </span>
  );
}
