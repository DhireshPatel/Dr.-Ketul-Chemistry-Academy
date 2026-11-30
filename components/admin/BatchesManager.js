'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Users, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PageHeader, Modal, Field, Loading, EmptyState, ErrorBox, Badge, Switch, Select } from '@/components/admin/ui';
import DualTime from '@/components/DualTime';
import { useToast, useConfirm } from '@/components/admin/Providers';
import { TIMEZONES } from '@/lib/constants';
import { formatDate, trimTime } from '@/lib/format';

const EMPTY = {
  name: '',
  course_id: '',
  class_days: '',
  start_time: '',
  end_time: '',
  timezone: 'Asia/Dubai',
  start_date: '',
  end_date: '',
  is_active: true,
};

export default function BatchesManager() {
  const toast = useToast();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [managing, setManaging] = useState(null); // batch row whose students are being managed

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const supabase = createClient();
    const [b, c] = await Promise.all([
      supabase
        .from('batches')
        .select('*, courses(title), batch_students(id)')
        .order('is_active', { ascending: false })
        .order('start_date', { ascending: false, nullsFirst: false }),
      supabase.from('courses').select('id, title').order('title'),
    ]);
    if (b.error) setError(b.error.message);
    else setRows(b.data || []);
    setCourses(c.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditingId(null);
    setEditing({ ...EMPTY });
  }

  function openEdit(r) {
    setEditingId(r.id);
    setEditing({
      name: r.name,
      course_id: r.course_id || '',
      class_days: r.class_days || '',
      start_time: trimTime(r.start_time),
      end_time: trimTime(r.end_time),
      timezone: r.timezone || 'Asia/Dubai',
      start_date: r.start_date || '',
      end_date: r.end_date || '',
      is_active: r.is_active,
    });
  }

  async function toggleActive(r) {
    const { error: err } = await createClient().from('batches').update({ is_active: !r.is_active }).eq('id', r.id);
    if (err) return toast(err.message, 'error');
    toast(r.is_active ? 'Batch deactivated.' : 'Batch activated.');
    load();
  }

  async function remove(r) {
    const ok = await confirm({
      title: 'Delete this batch?',
      message: `"${r.name}" and its student assignments will be deleted. Student records themselves are kept.`,
    });
    if (!ok) return;
    const { error: err } = await createClient().from('batches').delete().eq('id', r.id);
    if (err) return toast(err.message, 'error');
    toast('Batch deleted.');
    load();
  }

  return (
    <>
      <PageHeader title="Batches" subtitle="Group students by course and class timing. Times are shown in Dubai and India time.">
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={18} /> Add batch
        </button>
      </PageHeader>

      <ErrorBox message={error} onRetry={load} />

      <div className="panel panel-flush">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <EmptyState title="No batches yet" text="Create a batch to organise students and class timings.">
            <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
              <Plus size={16} /> Add batch
            </button>
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Batch</th>
                  <th>Course</th>
                  <th>Timing</th>
                  <th>Dates</th>
                  <th>Students</th>
                  <th>Status</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Batch">
                      <strong>{r.name}</strong>
                      <small>{r.class_days}</small>
                    </td>
                    <td data-label="Course">{r.courses?.title || '—'}</td>
                    <td data-label="Timing">
                      {r.start_time ? (
                        <DualTime date={r.start_date} start={r.start_time} end={r.end_time} timeZone={r.timezone} />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td data-label="Dates">
                      {r.start_date ? formatDate(r.start_date) : '—'}
                      {r.end_date && <small>to {formatDate(r.end_date)}</small>}
                    </td>
                    <td data-label="Students">
                      <button type="button" className="link-btn" onClick={() => setManaging(r)}>
                        <Users size={15} /> {r.batch_students?.length || 0}
                      </button>
                    </td>
                    <td data-label="Status">
                      <Switch checked={r.is_active} onChange={() => toggleActive(r)} label={r.is_active ? 'Active' : 'Inactive'} />
                    </td>
                    <td data-label="Actions" className="col-actions">
                      <div className="row-actions">
                        <button type="button" className="icon-btn" title="Manage students" onClick={() => setManaging(r)}>
                          <Users size={18} />
                        </button>
                        <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(r)}>
                          <Pencil size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete"
                          aria-label={`Delete ${r.name}`}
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
      </div>

      {editing && (
        <BatchForm
          initial={editing}
          editingId={editingId}
          courses={courses}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
      {managing && (
        <BatchStudents
          batch={managing}
          onClose={() => {
            setManaging(null);
            load();
          }}
        />
      )}
    </>
  );
}

function BatchForm({ initial, editingId, courses, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function save(e) {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Enter the batch name.';
    if (form.start_time && form.end_time && form.end_time <= form.start_time)
      errs.end_time = 'End time must be after the start time.';
    if (form.start_date && form.end_date && form.end_date < form.start_date)
      errs.end_date = 'End date cannot be before the start date.';
    if (Object.keys(errs).length) return setErrors(errs);

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      course_id: form.course_id || null,
      class_days: form.class_days.trim() || null,
      start_time: form.start_time || null,
      end_time: form.end_time || null,
      timezone: form.timezone,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      is_active: form.is_active,
    };
    const supabase = createClient();
    const { error } = editingId
      ? await supabase.from('batches').update(payload).eq('id', editingId)
      : await supabase.from('batches').insert(payload);
    setSaving(false);
    if (error) return toast(error.message, 'error');
    toast(editingId ? 'Batch updated.' : 'Batch created.');
    onSaved();
  }

  return (
    <Modal
      title={editingId ? 'Edit batch' : 'Add batch'}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="batch-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save batch'}
          </button>
        </>
      }
    >
      <form id="batch-form" onSubmit={save} noValidate>
        <div className="form-grid">
          <Field label="Batch name" required error={errors.name}>
            <input
              className="input"
              placeholder="e.g. Grade 12 – Evening Batch A"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </Field>
          <Field label="Course">
            <select className="input" value={form.course_id} onChange={(e) => set('course_id', e.target.value)}>
              <option value="">— No course —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Class days" hint="e.g. Mon, Wed, Fri">
            <input className="input" value={form.class_days} onChange={(e) => set('class_days', e.target.value)} />
          </Field>
          <Field label="Time zone of the timings below">
            <Select value={form.timezone} onChange={(v) => set('timezone', v)} options={TIMEZONES} />
          </Field>
          <Field label="Start time">
            <input className="input" type="time" value={form.start_time} onChange={(e) => set('start_time', e.target.value)} />
          </Field>
          <Field label="End time" error={errors.end_time}>
            <input className="input" type="time" value={form.end_time} onChange={(e) => set('end_time', e.target.value)} />
          </Field>
          <Field label="Batch start date">
            <input className="input" type="date" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} />
          </Field>
          <Field label="Batch end date" error={errors.end_date}>
            <input className="input" type="date" value={form.end_date} onChange={(e) => set('end_date', e.target.value)} />
          </Field>
          {form.start_time && (
            <div className="field field-wide">
              <span className="field-hint">Preview</span>
              <DualTime date={form.start_date} start={form.start_time} end={form.end_time} timeZone={form.timezone} />
            </div>
          )}
          <div className="field field-wide">
            <Switch checked={form.is_active} onChange={(v) => set('is_active', v)} label="Active batch (shown on the Live Classes page)" />
          </div>
        </div>
      </form>
    </Modal>
  );
}

function BatchStudents({ batch, onClose }) {
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [pick, setPick] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = createClient();
    const [m, s] = await Promise.all([
      supabase
        .from('batch_students')
        .select('id, student_id, students(full_name, email, status)')
        .eq('batch_id', batch.id),
      supabase.from('students').select('id, full_name, status, course_id').neq('status', 'suspended').order('full_name'),
    ]);
    const memberRows = m.data || [];
    const memberIds = new Set(memberRows.map((x) => x.student_id));
    setMembers(memberRows);
    setCandidates((s.data || []).filter((x) => !memberIds.has(x.id)));
    setLoading(false);
  }, [batch.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    if (!pick) return;
    const { error } = await createClient().from('batch_students').insert({ batch_id: batch.id, student_id: pick });
    if (error) return toast(error.message, 'error');
    toast('Student added to the batch.');
    setPick('');
    load();
  }

  async function removeMember(id) {
    const { error } = await createClient().from('batch_students').delete().eq('id', id);
    if (error) return toast(error.message, 'error');
    toast('Student removed from the batch.');
    load();
  }

  return (
    <Modal title={`Students in ${batch.name}`} onClose={onClose} size="md">
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="inline-add">
            <select className="input" value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Choose student">
              <option value="">Choose a student to add…</option>
              {candidates.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-primary" onClick={add} disabled={!pick}>
              <Plus size={16} /> Add
            </button>
          </div>
          {candidates.length === 0 && <p className="muted">Every student is already in this batch, or no students exist yet.</p>}

          {members.length === 0 ? (
            <EmptyState title="No students in this batch" text="Add enrolled students using the list above." />
          ) : (
            <ul className="member-list">
              {members.map((m) => (
                <li key={m.id}>
                  <div>
                    <strong>{m.students?.full_name}</strong>
                    <small>{m.students?.email}</small>
                  </div>
                  <Badge tone={m.students?.status === 'active' ? 'green' : 'gray'}>{m.students?.status}</Badge>
                  <button
                    type="button"
                    className="icon-btn danger"
                    aria-label={`Remove ${m.students?.full_name}`}
                    onClick={() => removeMember(m.id)}
                  >
                    <X size={17} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Modal>
  );
}
