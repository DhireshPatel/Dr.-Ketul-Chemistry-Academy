// Enquiry validation – used in the browser (for fast feedback) AND in the API route (the real check).

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function normalizePhone(raw = '') {
  let p = String(raw).trim().replace(/[\s\-().]/g, '');
  if (p.startsWith('00')) p = `+${p.slice(2)}`;
  return p;
}

function clean(value, max) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);
}

export function validateEnquiry(input = {}) {
  const errors = {};
  const values = {
    full_name: clean(input.full_name, 120),
    email: clean(input.email, 200).toLowerCase(),
    country: clean(input.country, 100),
    whatsapp: normalizePhone(clean(input.whatsapp, 30)),
    course_id: clean(input.course_id, 40),
    grade: clean(input.grade, 120),
    preferred_timing: clean(input.preferred_timing, 160),
    message: clean(input.message, 2000),
  };

  if (values.full_name.length < 2) errors.full_name = 'Please enter your full name.';
  if (!EMAIL_RE.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (values.country.length < 2) errors.country = 'Please select your country.';

  if (!values.whatsapp) {
    errors.whatsapp = 'Please enter your WhatsApp number with country code.';
  } else if (!/^\+[0-9]{7,15}$/.test(values.whatsapp)) {
    errors.whatsapp = 'Use international format with country code, e.g. +971501234567.';
  }

  if (!values.course_id) {
    errors.course_id = 'Please choose a course.';
  } else if (values.course_id !== 'general' && !UUID_RE.test(values.course_id)) {
    errors.course_id = 'Please choose a valid course.';
  }

  return { errors, values, valid: Object.keys(errors).length === 0 };
}
