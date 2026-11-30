// Time-zone helpers. Classes are stored with a date, a start time and the time zone the
// teacher entered. We always show Dubai/UAE time and India time side by side.

const DUBAI = 'Asia/Dubai';
const INDIA = 'Asia/Kolkata';

function tzOffsetMs(utcMs, timeZone) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = Object.fromEntries(dtf.formatToParts(new Date(utcMs)).map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );
  return asUtc - utcMs;
}

// "2026-03-05" + "18:00" in Asia/Kolkata  ->  UTC milliseconds
export function zonedToUtc(dateStr, timeStr, timeZone) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let utc = guess - tzOffsetMs(guess, timeZone);
  utc = guess - tzOffsetMs(utc, timeZone);
  return utc;
}

function fmtTime(utcMs, timeZone) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(utcMs));
}

function fmtDate(utcMs, timeZone) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(utcMs));
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

// Returns Dubai + India time strings for a given start time (and optional end time).
export function dualTime({ date, start, end, timeZone = DUBAI }) {
  if (!start) return null;
  const day = date || todayIso();
  const s = String(start).slice(0, 5);
  const startUtc = zonedToUtc(day, s, timeZone);
  const result = {
    dubai: fmtTime(startUtc, DUBAI),
    india: fmtTime(startUtc, INDIA),
    dubaiDate: fmtDate(startUtc, DUBAI),
    indiaDate: fmtDate(startUtc, INDIA),
    startUtc,
  };
  if (end) {
    const endUtc = zonedToUtc(day, String(end).slice(0, 5), timeZone);
    result.dubai = `${result.dubai} – ${fmtTime(endUtc, DUBAI)}`;
    result.india = `${result.india} – ${fmtTime(endUtc, INDIA)}`;
  }
  return result;
}

export function classEndTime(startTime, durationMinutes) {
  const [h, m] = String(startTime).slice(0, 5).split(':').map(Number);
  const total = h * 60 + m + Number(durationMinutes || 0);
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
