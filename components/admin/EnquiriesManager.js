'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Eye, Mail, Trash2, UserPlus } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import { createClient } from '@/lib/supabase/client';
import {
  PageHeader,
  Modal,
  Field,
  Loading,
  EmptyState,
  ErrorBox,
  Pagination,
  EnquiryBadge,
} from '@/components/admin/ui';
import { useToast, useConfirm } from '@/components/admin/Providers';
import { ENQUIRY_STATUSES, ENQUIRY_STATUS_LABEL } from '@/lib/constants';
import { COUNTRIES } from '@/lib/countries';
import { formatDate, safeSearch, whatsappLink } from '@/lib/format';
import { normalizePhone } from '@/lib/validation';

const PAGE_SIZE = 15;

function notifyChange() {
  window.dispatchEvent(new Event('enquiries-changed'));
}

export default function EnquiriesManager({ initialStatus = '' }) {
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [course, setCourse] = useState('');
  const [country, setCountry] = useState('');

  const [courses, setCourses] = useState([]);
  const [countries, setCountries] = useState([]);
  const [selected, setSelected] = useState(null);

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  // Options for the filter dropdowns
  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const [c, e] = await Promise.all([
        supabase.from('courses').select('id, title').order('title'),
        supabase.from('enquiries').select('country').limit(2000),
      ]);
      setCourses(c.data || []);
      const fromData = [...new Set((e.data || []).map((r) => r.country).filter(Boolean))];
      setCountries(fromData.sort((a, b) => a.localeCompare(b)));
    })();
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const from = (page - 1) * PAGE_SIZE;
      let q = supabase
        .from('enquiries')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, from + PAGE_SIZE - 1);

      if (status) q = q.eq('status', status);
      if (course === 'general') q = q.is('course_id', null);
      else if (course) q = q.eq('course_id', course);
      if (country) q = q.eq('country', country);
      const term = safeSearch(debounced);
      if (term) {
        q = q.or(
          `full_name.ilike.%${term}%,email.ilike.%${term}%,whatsapp.ilike.%${term}%,enquiry_code.ilike.%${term}%`
        );
      }

      const { data, count, error: err } = await q;
      if (err) throw err;
      setRows(data || []);
      setTotal(count || 0);
    } catch (e) {
      setError(e.message || 'Could not load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [page, status, course, country, debounced]);

  useEffect(() => {
    load();
  }, [load]);

  function resetFilters() {
    setSearch('');
    setStatus('');
    setCourse('');
    setCountry('');
    setPage(1);
  }

  async function changeStatus(row, next) {
    const prev = row.status;
    setRows((all) => all.map((r) => (r.id === row.id ? { ...r, status: next, is_read: true } : r)));
    const { error: err } = await createClient()
      .from('enquiries')
      .update({ status: next, is_read: true })
      .eq('id', row.id);
    if (err) {
      setRows((all) => all.map((r) => (r.id === row.id ? { ...r, status: prev } : r)));
      toast(err.message, 'error');
    } else {
      toast(`Status updated to "${ENQUIRY_STATUS_LABEL[next]}".`);
      notifyChange();
    }
  }

  async function openDetails(row) {
    setSelected(row);
    if (!row.is_read) {
      await createClient().from('enquiries').update({ is_read: true }).eq('id', row.id);
      setRows((all) => all.map((r) => (r.id === row.id ? { ...r, is_read: true } : r)));
      notifyChange();
    }
  }

  async function remove(row) {
    const ok = await confirm({
      title: 'Delete this enquiry?',
      message: `The enquiry from ${row.full_name} (${row.enquiry_code}) will be permanently deleted. This cannot be undone.`,
    });
    if (!ok) return;
    const { error: err } = await createClient().from('enquiries').delete().eq('id', row.id);
    if (err) return toast(err.message, 'error');
    toast('Enquiry deleted.');
    setSelected(null);
    notifyChange();
    load();
  }

  const waText = (r) =>
    `Hello ${r.full_name}, thank you for your interest in ${r.course_name || 'our Chemistry classes'}. This is the academy team replying to your enquiry (${r.enquiry_code}).`;

  const hasFilters = search || status || course || country;

  return (
    <>
      <PageHeader title="Enquiries" subtitle="Everyone who submitted the enquiry form on your website." />

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search name, email, phone or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search enquiries"
          />
        </div>
        <select
          className="input"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={course}
          onChange={(e) => {
            setCourse(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by course"
        >
          <option value="">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
          <option value="general">General enquiry</option>
        </select>
        <select
          className="input"
          value={country}
          onChange={(e) => {
            setCountry(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by country"
        >
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button type="button" className="btn btn-sm btn-ghost" onClick={resetFilters}>
            Clear filters
          </button>
        )}
      </div>

      <ErrorBox message={error} onRetry={load} />

      <div className="panel panel-flush">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <EmptyState
            title={hasFilters ? 'No enquiries match your filters' : 'No enquiries yet'}
            text={hasFilters ? 'Try clearing a filter.' : 'Enquiries submitted on the website will show up here.'}
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Country</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={r.is_read ? '' : 'row-unread'}>
                    <td data-label="Student">
                      <button type="button" className="link-btn" onClick={() => openDetails(r)}>
                        {!r.is_read && <i className="unread-dot" title="New – not opened yet" />}
                        {r.full_name}
                      </button>
                      <small>{r.email}</small>
                      <small className="mono">{r.enquiry_code}</small>
                    </td>
                    <td data-label="Course">{r.course_name || 'General enquiry'}</td>
                    <td data-label="Country">{r.country}</td>
                    <td data-label="Status">
                      <select
                        className={`status-select st-${r.status}`}
                        value={r.status}
                        onChange={(e) => changeStatus(r, e.target.value)}
                        aria-label={`Status for ${r.full_name}`}
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td data-label="Received">{formatDate(r.created_at, true)}</td>
                    <td data-label="Actions" className="col-actions">
                      <div className="row-actions">
                        <a
                          className="icon-btn"
                          href={whatsappLink(r.whatsapp, waText(r)) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open WhatsApp chat"
                          aria-label={`WhatsApp ${r.full_name}`}
                        >
                          <FaWhatsapp size={18} />
                        </a>
                        <a
                          className="icon-btn"
                          href={`mailto:${r.email}?subject=${encodeURIComponent('Your Chemistry class enquiry')}`}
                          title="Send email"
                          aria-label={`Email ${r.full_name}`}
                        >
                          <Mail size={18} />
                        </a>
                        <button type="button" className="icon-btn" title="View details" onClick={() => openDetails(r)}>
                          <Eye size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete"
                          aria-label={`Delete enquiry from ${r.full_name}`}
                          onClick={() => remove(r)}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onChange={setPage} />
      </div>

      {selected && (
        <EnquiryDetail
          enquiry={selected}
          courses={courses}
          waText={waText(selected)}
          onClose={() => setSelected(null)}
          onSaved={(updated) => {
            setSelected(updated);
            setRows((all) => all.map((r) => (r.id === updated.id ? updated : r)));
            notifyChange();
          }}
          onDelete={() => remove(selected)}
          onCreateStudent={() => router.push(`/admin/students?from=${selected.id}`)}
        />
      )}
    </>
  );
}

function EnquiryDetail({ enquiry, courses, waText, onClose, onSaved, onDelete, onCreateStudent }) {
  const toast = useToast();
  const [form, setForm] = useState({
    full_name: enquiry.full_name,
    email: enquiry.email,
    country: enquiry.country,
    whatsapp: enquiry.whatsapp,
    course_id: enquiry.course_id || '',
    grade: enquiry.grade || '',
    preferred_timing: enquiry.preferred_timing || '',
    message: enquiry.message || '',
    status: enquiry.status,
    admin_notes: enquiry.admin_notes || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function save(e) {
    e.preventDefault();
    const errs = {};
    if (form.full_name.trim().length < 2) errs.full_name = 'Enter the name.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) errs.email = 'Enter a valid email.';
    if (form.country.trim().length < 2) errs.country = 'Enter the country.';
    const phone = normalizePhone(form.whatsapp);
    if (!/^\+[0-9]{7,15}$/.test(phone)) errs.whatsapp = 'Use international format, e.g. +971501234567.';
    if (Object.keys(errs).length) return setErrors(errs);

    setSaving(true);
    const courseTitle = courses.find((c) => c.id === form.course_id)?.title;
    const payload = {
      full_name: form.full_name.trim(),
      email: form.email.trim().toLowerCase(),
      country: form.country.trim(),
      whatsapp: phone,
      course_id: form.course_id || null,
      course_name: form.course_id ? courseTitle || enquiry.course_name : 'General enquiry',
      grade: form.grade.trim() || null,
      preferred_timing: form.preferred_timing.trim() || null,
      message: form.message.trim() || null,
      status: form.status,
      admin_notes: form.admin_notes.trim() || null,
      is_read: true,
    };
    const { data, error } = await createClient()
      .from('enquiries')
      .update(payload)
      .eq('id', enquiry.id)
      .select('*')
      .single();
    setSaving(false);
    if (error) return toast(error.message, 'error');
    toast('Enquiry saved.');
    onSaved(data);
  }

  const wa = whatsappLink(form.whatsapp, waText);

  return (
    <Modal
      title={`Enquiry ${enquiry.enquiry_code}`}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-danger btn-sm push-left" onClick={onDelete}>
            <Trash2 size={15} /> Delete
          </button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="submit" form="enquiry-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </>
      }
    >
      <div className="quick-actions">
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-whatsapp">
            <FaWhatsapp size={16} /> WhatsApp
          </a>
        )}
        <a
          href={`mailto:${form.email}?subject=${encodeURIComponent('Your Chemistry class enquiry')}`}
          className="btn btn-sm btn-outline"
        >
          <Mail size={15} /> Send email
        </a>
        <button type="button" className="btn btn-sm btn-gold" onClick={onCreateStudent}>
          <UserPlus size={15} /> Create student record
        </button>
        <span className="muted">Received {formatDate(enquiry.created_at, true)}</span>
      </div>

      <form id="enquiry-form" onSubmit={save} noValidate>
        <div className="form-grid">
          <Field label="Full name" required error={errors.full_name}>
            <input className="input" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
          </Field>
          <Field label="Email" required error={errors.email}>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
            />
          </Field>
          <Field label="Country" required error={errors.country}>
            <input
              className="input"
              list="country-options"
              value={form.country}
              onChange={(e) => set('country', e.target.value)}
            />
            <datalist id="country-options">
              {COUNTRIES.filter((c) => c.name !== 'Other').map((c) => (
                <option key={c.name} value={c.name} />
              ))}
            </datalist>
          </Field>
          <Field label="WhatsApp number" required error={errors.whatsapp}>
            <input className="input" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
          </Field>
          <Field label="Course interested in">
            <select className="input" value={form.course_id} onChange={(e) => set('course_id', e.target.value)}>
              <option value="">General enquiry</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Current grade / qualification">
            <input className="input" value={form.grade} onChange={(e) => set('grade', e.target.value)} />
          </Field>
          <Field label="Preferred class timing">
            <input
              className="input"
              value={form.preferred_timing}
              onChange={(e) => set('preferred_timing', e.target.value)}
            />
          </Field>
          <Field label="Student's message" wide>
            <textarea className="input" rows={3} value={form.message} onChange={(e) => set('message', e.target.value)} />
          </Field>
          <Field label="Internal notes (never shown to students)" wide>
            <textarea
              className="input"
              rows={3}
              value={form.admin_notes}
              onChange={(e) => set('admin_notes', e.target.value)}
              placeholder="e.g. Called on Monday, parent will confirm payment on Friday"
            />
          </Field>
        </div>
        <p className="muted">
          Current status: <EnquiryBadge status={enquiry.status} label={ENQUIRY_STATUS_LABEL[enquiry.status]} />
        </p>
      </form>
    </Modal>
  );
}
