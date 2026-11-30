'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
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
  StudentBadge,
  PaymentBadge,
} from '@/components/admin/ui';
import { useToast, useConfirm } from '@/components/admin/Providers';
import { STUDENT_STATUSES, STUDENT_STATUS_LABEL, PAYMENT_STATUSES, PAYMENT_STATUS_LABEL } from '@/lib/constants';
import { COUNTRIES } from '@/lib/countries';
import { formatDate, safeSearch, whatsappLink } from '@/lib/format';
import { normalizePhone } from '@/lib/validation';

const PAGE_SIZE = 15;
const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  full_name: '',
  email: '',
  whatsapp: '',
  country: '',
  course_id: '',
  batch_id: '',
  enrollment_date: today(),
  payment_status: 'pending',
  status: 'active',
  notes: '',
  enquiry_id: null,
};

export default function StudentsManager({ fromEnquiry = '' }) {
  const toast = useToast();
  const confirm = useConfirm();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [status, setStatus] = useState('');
  const [course, setCourse] = useState('');

  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [editing, setEditing] = useState(null); // null | {…form}
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const loadLookups = useCallback(async () => {
    const supabase = createClient();
    const [c, b] = await Promise.all([
      supabase.from('courses').select('id, title').order('title'),
      supabase.from('batches').select('id, name, course_id, is_active').order('name'),
    ]);
    setCourses(c.data || []);
    setBatches(b.data || []);
  }, []);

  useEffect(() => {
    loadLookups();
  }, [loadLookups]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const from = (page - 1) * PAGE_SIZE;
      let q = createClient()
        .from('students')
        .select('*, courses(title), batch_students(batch_id, batches(name))', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, from + PAGE_SIZE - 1);
      if (status) q = q.eq('status', status);
      if (course) q = q.eq('course_id', course);
      const term = safeSearch(debounced);
      if (term) q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,whatsapp.ilike.%${term}%`);
      const { data, count, error: err } = await q;
      if (err) throw err;
      setRows(data || []);
      setTotal(count || 0);
    } catch (e) {
      setError(e.message || 'Could not load students.');
    } finally {
      setLoading(false);
    }
  }, [page, status, course, debounced]);

  useEffect(() => {
    load();
  }, [load]);

  // Arrived from "Create student record" on an enquiry -> prefill the form
  useEffect(() => {
    if (!fromEnquiry) return;
    (async () => {
      const { data } = await createClient().from('enquiries').select('*').eq('id', fromEnquiry).maybeSingle();
      if (data) {
        setEditingId(null);
        setEditing({
          ...EMPTY,
          full_name: data.full_name,
          email: data.email,
          whatsapp: data.whatsapp,
          country: data.country,
          course_id: data.course_id || '',
          enquiry_id: data.id,
          notes: data.message ? `Enquiry message: ${data.message}` : '',
        });
      }
    })();
  }, [fromEnquiry]);

  function openNew() {
    setEditingId(null);
    setEditing({ ...EMPTY, enrollment_date: today() });
  }

  function openEdit(row) {
    setEditingId(row.id);
    setEditing({
      full_name: row.full_name,
      email: row.email || '',
      whatsapp: row.whatsapp || '',
      country: row.country || '',
      course_id: row.course_id || '',
      batch_id: row.batch_students?.[0]?.batch_id || '',
      enrollment_date: row.enrollment_date || today(),
      payment_status: row.payment_status,
      status: row.status,
      notes: row.notes || '',
      enquiry_id: row.enquiry_id,
    });
  }

  async function remove(row) {
    const ok = await confirm({
      title: 'Delete this student?',
      message: `${row.full_name}'s record and batch assignments will be permanently deleted.`,
    });
    if (!ok) return;
    const { error: err } = await createClient().from('students').delete().eq('id', row.id);
    if (err) return toast(err.message, 'error');
    toast('Student deleted.');
    load();
  }

  const hasFilters = search || status || course;

  return (
    <>
      <PageHeader title="Students" subtitle="Administrative records of enrolled students (students do not log in).">
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={18} /> Add student
        </button>
      </PageHeader>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search name, email or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search students"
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
          {STUDENT_STATUSES.map((s) => (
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
        </select>
        {hasFilters && (
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => {
              setSearch('');
              setStatus('');
              setCourse('');
            }}
          >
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
            title={hasFilters ? 'No students match your filters' : 'No students yet'}
            text={hasFilters ? 'Try clearing a filter.' : 'Add a student, or create one from an enrolled enquiry.'}
          >
            {!hasFilters && (
              <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
                <Plus size={16} /> Add student
              </button>
            )}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Batch</th>
                  <th>Enrolled</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Student">
                      <strong>{r.full_name}</strong>
                      <small>{r.email}</small>
                      <small>{r.country}</small>
                    </td>
                    <td data-label="Course">{r.courses?.title || '—'}</td>
                    <td data-label="Batch">
                      {r.batch_students?.length ? r.batch_students.map((b) => b.batches?.name).filter(Boolean).join(', ') : '—'}
                    </td>
                    <td data-label="Enrolled">{formatDate(r.enrollment_date)}</td>
                    <td data-label="Payment">
                      <PaymentBadge status={r.payment_status} label={PAYMENT_STATUS_LABEL[r.payment_status]} />
                    </td>
                    <td data-label="Status">
                      <StudentBadge status={r.status} label={STUDENT_STATUS_LABEL[r.status]} />
                    </td>
                    <td data-label="Actions" className="col-actions">
                      <div className="row-actions">
                        {r.whatsapp && (
                          <a
                            className="icon-btn"
                            href={whatsappLink(r.whatsapp)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open WhatsApp chat"
                            aria-label={`WhatsApp ${r.full_name}`}
                          >
                            <FaWhatsapp size={18} />
                          </a>
                        )}
                        <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(r)}>
                          <Pencil size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete"
                          aria-label={`Delete ${r.full_name}`}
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

      {editing && (
        <StudentForm
          initial={editing}
          editingId={editingId}
          courses={courses}
          batches={batches}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}

function StudentForm({ initial, editingId, courses, batches, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const batchOptions = batches.filter((b) => !form.course_id || b.course_id === form.course_id || b.id === form.batch_id);

  async function save(e) {
    e.preventDefault();
    const errs = {};
    if (form.full_name.trim().length < 2) errs.full_name = 'Enter the student name.';
    if (form.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) errs.email = 'Enter a valid email.';
    const phone = form.whatsapp.trim() ? normalizePhone(form.whatsapp) : '';
    if (phone && !/^\+[0-9]{7,15}$/.test(phone)) errs.whatsapp = 'Use international format, e.g. +971501234567.';
    if (!form.enrollment_date) errs.enrollment_date = 'Choose the enrollment date.';
    if (Object.keys(errs).length) return setErrors(errs);

    setSaving(true);
    const supabase = createClient();
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase() || null,
        whatsapp: phone || null,
        country: form.country.trim() || null,
        course_id: form.course_id || null,
        enrollment_date: form.enrollment_date,
        payment_status: form.payment_status,
        status: form.status,
        notes: form.notes.trim() || null,
        enquiry_id: form.enquiry_id || null,
      };

      let studentId = editingId;
      if (editingId) {
        const { error } = await supabase.from('students').update(payload).eq('id', editingId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('students').insert(payload).select('id').single();
        if (error) throw error;
        studentId = data.id;
        // If this student came from an enquiry, mark the enquiry as enrolled
        if (form.enquiry_id) {
          await supabase.from('enquiries').update({ status: 'enrolled', is_read: true }).eq('id', form.enquiry_id);
          window.dispatchEvent(new Event('enquiries-changed'));
        }
      }

      // Batch assignment: replace the student's batch with the selected one
      await supabase.from('batch_students').delete().eq('student_id', studentId);
      if (form.batch_id) {
        const { error } = await supabase.from('batch_students').insert({ batch_id: form.batch_id, student_id: studentId });
        if (error) throw error;
      }

      toast(editingId ? 'Student updated.' : 'Student created.');
      onSaved();
    } catch (err) {
      toast(err.message || 'Could not save the student.', 'error');
      setSaving(false);
    }
  }

  return (
    <Modal
      title={editingId ? 'Edit student' : 'Add student'}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="student-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save student'}
          </button>
        </>
      }
    >
      {form.enquiry_id && !editingId && (
        <div className="alert alert-info">Details were copied from the enquiry. The enquiry will be marked “Enrolled”.</div>
      )}
      <form id="student-form" onSubmit={save} noValidate>
        <div className="form-grid">
          <Field label="Student name" required error={errors.full_name}>
            <input className="input" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
          </Field>
          <Field label="Email" error={errors.email}>
            <input className="input" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
          <Field label="WhatsApp number" error={errors.whatsapp}>
            <input
              className="input"
              placeholder="+971501234567"
              value={form.whatsapp}
              onChange={(e) => set('whatsapp', e.target.value)}
            />
          </Field>
          <Field label="Country">
            <input
              className="input"
              list="student-countries"
              value={form.country}
              onChange={(e) => set('country', e.target.value)}
            />
            <datalist id="student-countries">
              {COUNTRIES.filter((c) => c.name !== 'Other').map((c) => (
                <option key={c.name} value={c.name} />
              ))}
            </datalist>
          </Field>
          <Field label="Course">
            <select
              className="input"
              value={form.course_id}
              onChange={(e) => {
                set('course_id', e.target.value);
                set('batch_id', '');
              }}
            >
              <option value="">— No course —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Batch" hint={form.course_id ? 'Batches of the selected course' : 'Select a course to narrow the list'}>
            <select className="input" value={form.batch_id} onChange={(e) => set('batch_id', e.target.value)}>
              <option value="">— No batch —</option>
              {batchOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                  {b.is_active ? '' : ' (inactive)'}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Enrollment date" required error={errors.enrollment_date}>
            <input
              className="input"
              type="date"
              value={form.enrollment_date}
              onChange={(e) => set('enrollment_date', e.target.value)}
            />
          </Field>
          <Field label="Payment status">
            <select className="input" value={form.payment_status} onChange={(e) => set('payment_status', e.target.value)}>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Student status">
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              {STUDENT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Notes" wide>
            <textarea className="input" rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
