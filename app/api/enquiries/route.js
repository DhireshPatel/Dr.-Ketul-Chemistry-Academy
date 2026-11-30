import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/public';
import { validateEnquiry } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Very small in-memory rate limiter (per server instance) as a first line of defence.
// The database also blocks duplicates and spam, so this is just an extra layer.
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 8;

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_HITS;
}

export async function POST(request) {
  try {
    const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
    if (rateLimited(ip)) {
      return NextResponse.json(
        { ok: false, error: 'Too many requests. Please try again in a few minutes.' },
        { status: 429 }
      );
    }

    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 415 });
    }

    const raw = await request.text();
    if (raw.length > 10000) {
      return NextResponse.json({ ok: false, error: 'Request too large.' }, { status: 413 });
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
    }

    // Honeypot: real people never fill this hidden field. Pretend success for bots.
    if (body.website) {
      return NextResponse.json({ ok: true, code: 'ENQ-RECEIVED', duplicate: false });
    }

    const { errors, values, valid } = validateEnquiry(body);
    if (!valid) {
      return NextResponse.json({ ok: false, errors, error: 'Please check the highlighted fields.' }, { status: 400 });
    }

    const supabase = createPublicClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: 'The enquiry service is not configured yet. Please contact us directly.' },
        { status: 500 }
      );
    }

    const { data, error } = await supabase.rpc('submit_enquiry', {
      p_full_name: values.full_name,
      p_email: values.email,
      p_country: values.country,
      p_whatsapp: values.whatsapp,
      p_course_id: values.course_id === 'general' ? null : values.course_id,
      p_grade: values.grade || null,
      p_timing: values.preferred_timing || null,
      p_message: values.message || null,
    });

    if (error) {
      const msg = error.message || '';
      if (msg.includes('rate_limited')) {
        return NextResponse.json(
          { ok: false, error: 'You have submitted several enquiries recently. Our team will contact you shortly.' },
          { status: 429 }
        );
      }
      if (msg.includes('invalid_course')) {
        return NextResponse.json(
          { ok: false, errors: { course_id: 'This course is no longer available. Please choose another.' }, error: 'Please check the highlighted fields.' },
          { status: 400 }
        );
      }
      if (msg.startsWith('invalid_') || msg.includes('invalid_')) {
        return NextResponse.json({ ok: false, error: 'Please check your details and try again.' }, { status: 400 });
      }
      console.error('submit_enquiry failed:', error);
      return NextResponse.json({ ok: false, error: 'Something went wrong. Please try again.' }, { status: 500 });
    }

    const row = Array.isArray(data) ? data[0] : data;
    return NextResponse.json({ ok: true, code: row?.out_code || null, duplicate: Boolean(row?.is_duplicate) });
  } catch (err) {
    console.error('Enquiry API error:', err);
    return NextResponse.json({ ok: false, error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
