'use client';

import { useEffect, useRef, useState } from 'react';
import { CircleCheck, CircleAlert, Loader2, Send } from 'lucide-react';
import { COUNTRIES } from '@/lib/countries';
import { validateEnquiry } from '@/lib/validation';

const EMPTY = {
  full_name: '',
  email: '',
  country: '',
  whatsapp: '',
  course_id: '',
  grade: '',
  preferred_timing: '',
  message: '',
  website: '', // honeypot – must stay empty
};

export default function EnquiryForm({ courses = [], defaultCourseSlug = '' }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [serverMessage, setServerMessage] = useState('');
  const [result, setResult] = useState(null);
  const submitting = useRef(false);

  // Preselect the course when arriving from a course page (?course=slug)
  useEffect(() => {
    if (!defaultCourseSlug) return;
    const match = courses.find((c) => c.slug === defaultCourseSlug);
    if (match) setValues((v) => (v.course_id ? v : { ...v, course_id: match.id }));
  }, [defaultCourseSlug, courses]);

  function setField(name, value) {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  }

  function onCountryChange(name) {
    const country = COUNTRIES.find((c) => c.name === name);
    setValues((v) => {
      const next = { ...v, country: name };
      // Pre-fill the dialling code if the phone box is empty (or only holds a code)
      if (country?.dial && (!v.whatsapp || /^\+\d{0,4}$/.test(v.whatsapp))) {
        next.whatsapp = `${country.dial} `;
      }
      return next;
    });
    if (errors.country) setErrors((e) => ({ ...e, country: undefined }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (submitting.current) return; // blocks double clicks / double submits

    const check = validateEnquiry(values);
    if (!check.valid) {
      setErrors(check.errors);
      setStatus('idle');
      const first = document.querySelector('[data-invalid="true"]');
      first?.focus?.();
      return;
    }

    submitting.current = true;
    setStatus('submitting');
    setServerMessage('');

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setResult({ code: data.code, duplicate: data.duplicate });
        setStatus('success');
        setValues(EMPTY);
        setErrors({});
      } else {
        if (data.errors) setErrors(data.errors);
        setServerMessage(data.error || 'Something went wrong. Please try again.');
        setStatus('error');
      }
    } catch {
      setServerMessage('Network error. Please check your connection and try again.');
      setStatus('error');
    } finally {
      submitting.current = false;
    }
  }

  if (status === 'success') {
    return (
      <div className="enquiry-card enquiry-success" role="status">
        <CircleCheck size={48} />
        <h3>Thank you for your interest! Our team will contact you shortly.</h3>
        {result?.code && (
          <p>
            Your enquiry ID: <strong>{result.code}</strong>
            {result.duplicate && ' (we had already received this enquiry)'}
          </p>
        )}
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            setStatus('idle');
            setResult(null);
          }}
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  const busy = status === 'submitting';
  const fieldProps = (name) => ({
    id: `enq-${name}`,
    name,
    value: values[name],
    'aria-invalid': errors[name] ? 'true' : 'false',
    'data-invalid': errors[name] ? 'true' : 'false',
    'aria-describedby': errors[name] ? `enq-${name}-err` : undefined,
    disabled: busy,
    onChange: (e) => setField(name, e.target.value),
  });
  const err = (name) =>
    errors[name] ? (
      <span className="field-error" id={`enq-${name}-err`}>
        {errors[name]}
      </span>
    ) : null;

  return (
    <form className="enquiry-card" onSubmit={onSubmit} noValidate>
      {status === 'error' && serverMessage && (
        <div className="alert alert-error" role="alert">
          <CircleAlert size={18} /> {serverMessage}
        </div>
      )}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="enq-full_name">
            Full Name <span className="req">*</span>
          </label>
          <input type="text" autoComplete="name" maxLength={120} {...fieldProps('full_name')} />
          {err('full_name')}
        </div>

        <div className="field">
          <label htmlFor="enq-email">
            Email Address <span className="req">*</span>
          </label>
          <input type="email" autoComplete="email" maxLength={200} {...fieldProps('email')} />
          {err('email')}
        </div>

        <div className="field">
          <label htmlFor="enq-country">
            Country <span className="req">*</span>
          </label>
          <select
            {...fieldProps('country')}
            onChange={(e) => onCountryChange(e.target.value)}
            autoComplete="country-name"
          >
            <option value="">Select your country</option>
            {COUNTRIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          {err('country')}
        </div>

        <div className="field">
          <label htmlFor="enq-whatsapp">
            WhatsApp Number (with country code) <span className="req">*</span>
          </label>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Enter Your Contact Number"
            maxLength={30}
            {...fieldProps('whatsapp')}
          />
          {err('whatsapp')}
        </div>

        <div className="field field-wide">
          <label htmlFor="enq-course_id">
            Course Interested In <span className="req">*</span>
          </label>
          <select {...fieldProps('course_id')}>
            <option value="">Select a course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
                {c.status === 'coming_soon' ? ' (Coming Soon)' : ''}
              </option>
            ))}
            <option value="general">Not sure yet / General enquiry</option>
          </select>
          {err('course_id')}
        </div>

        <div className="field">
          <label htmlFor="enq-grade">Current Grade / Qualification</label>
          <input type="text" placeholder="e.g. Grade 11, CBSE" maxLength={120} {...fieldProps('grade')} />
        </div>

        <div className="field">
          <label htmlFor="enq-preferred_timing">Preferred Class Timing</label>
          <input
            type="text"
            placeholder="e.g. Evenings, Dubai time"
            maxLength={160}
            {...fieldProps('preferred_timing')}
          />
        </div>

        <div className="field field-wide">
          <label htmlFor="enq-message">Message</label>
          <textarea rows={4} maxLength={2000} {...fieldProps('message')} />
        </div>

        {/* Honeypot field: hidden from people, visible to bots */}
        <div className="hp-field" aria-hidden="true">
          <label htmlFor="enq-website">Website</label>
          <input
            id="enq-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(e) => setField('website', e.target.value)}
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
        {busy ? (
          <>
            <Loader2 size={18} className="spin" /> Sending…
          </>
        ) : (
          <>
            <Send size={18} /> Submit Enquiry
          </>
        )}
      </button>
      <p className="form-note">
        There is no online payment. Our team will contact you personally on WhatsApp or email.
      </p>
    </form>
  );
}
