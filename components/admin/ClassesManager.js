'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Copy, Eye, EyeOff, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PageHeader, Modal, Field, Loading, EmptyState, ErrorBox, Select } from '@/components/admin/ui';
import DualTime from '@/components/DualTime';
import { useToast, useConfirm } from '@/components/admin/Providers';
import { TIMEZONES } from '@/lib/constants';
import { copyText } from '@/lib/clipboard';
import { classEndTime, dualTime } from '@/lib/time';
import { formatDate, trimTime } from '@/lib/format';

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  title: '',
  course_id: '',
  batch_id: '',
  class_date: today(),
  start_time: '18:00',
  duration_minutes: 60,
  timezone: 'Asia/Dubai',
  zoom_link: '',
  zoom_meeting_id: '',
  zoom_passcode: '',
  notes: '',
};

// Builds the invitation text the teacher can paste into the batch WhatsApp group.
function buildInvitation(c, courseTitle, batchName) {
  const t = dualTime({ date: c.class_date, start: c.start_time, timeZone: c.timezone });
  const lines = [
    `*${c.title}*`,
    courseTitle ? `Course: ${courseTitle}` : null,
    batchName ? `Batch: ${batchName}` : null,
    `Date: ${t ? t.dubaiDate : formatDate(c.class_date)}`,
    t ? `Time: ${t.dubai} (Dubai/UAE) | ${t.india} (India)` : null,
    `Duration: ${c.duration_minutes} minutes`,
    '',
    'Join Zoom Meeting',
    c.zoom_link || null,
    c.zoom_meeting_id ? `Meeting ID: ${c.zoom_meeting_id}` : null,
    c.zoom_passcode ? `Passcode: ${c.zoom_passcode}` : null,
    c.notes ? `\nNote: ${c.notes}` : null,
  ];
  return lines.filter((l) => l !== null).join('\n');
}

export default function ClassesManager() {
  const toast = useToast();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('upcoming'); // upcoming | past
  const [editing, setEditing] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [revealed, setRevealed] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const supabase = createClient();
    const t = today();
    let q = supabase.from('zoom_classes').select('*, courses(title), batches(name)');
    q =
      view === 'upcoming'
        ? q.gte('class_date', t).order('class_date', { ascending: true }).order('start_time', { ascending: true })
        : q.lt('class_date', t).order('class_date', { ascending: false }).order('start_time', { ascending: false }).limit(60);
    const [c, co, ba] = await Promise.all([
      q,
      supabase.from('courses').select('id, title').order('title'),
      supabase.from('batches').select('id, name, course_id').order('name'),
    ]);
    if (c.error) setError(c.error.message);
    else setRows(c.data || []);
    setCourses(co.data || []);
    setBatches(ba.data || []);
    setLoading(false);
  }, [view]);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditingId(null);
    setEditing({ ...EMPTY, class_date: today() });
  }

  function openEdit(r) {
    setEditingId(r.id);
    setEditing({
      title: r.title,
      course_id: r.course_id || '',
      batch_id: r.batch_id || '',
      class_date: r.class_date,
      start_time: trimTime(r.start_time),
      duration_minutes: r.duration_minutes,
      timezone: r.timezone,
      zoom_link: r.zoom_link || '',
      zoom_meeting_id: r.zoom_meeting_id || '',
      zoom_passcode: r.zoom_passcode || '',
      notes: r.notes || '',
    });
  }

  function duplicate(r) {
    setEditingId(null);
    setEditing({
      title: r.title,
      course_id: r.course_id || '',
      batch_id: r.batch_id || '',
      class_date: today(),
      start_time: trimTime(r.start_time),
      duration_minutes: r.duration_minutes,
      timezone: r.timezone,
      zoom_link: r.zoom_link || '',
      zoom_meeting_id: r.zoom_meeting_id || '',
      zoom_passcode: r.zoom_passcode || '',
      notes: r.notes || '',
    });
  }

  async function copyInvite(r) {
    const ok = await copyText(buildInvitation(r, r.courses?.title, r.batches?.name));
    toast(ok ? 'Invitation copied. Paste it into the batch WhatsApp group.' : 'Could not copy. Please copy it manually.', ok ? 'success' : 'error');
  }

  async function remove(r) {
    const ok = await confirm({
      title: 'Delete this class?',
      message: `"${r.title}" on ${formatDate(r.class_date)} will be deleted, including its Zoom details.`,
    });
    if (!ok) return;
    const { error: err } = await createClient().from('zoom_classes').delete().eq('id', r.id);
    if (err) return toast(err.message, 'error');
    toast('Class deleted.');
    load();
  }

  return (
    <>
      <PageHeader
        title="Zoom Classes"
        subtitle="Zoom links and passcodes are private – visible only here, never on the public website."
      >
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={18} /> Add class
        </button>
      </PageHeader>

      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={view === 'upcoming'} className={view === 'upcoming' ? 'on' : ''} onClick={() => setView('upcoming')}>
          Upcoming
        </button>
        <button type="button" role="tab" aria-selected={view === 'past'} className={view === 'past' ? 'on' : ''} onClick={() => setView('past')}>
          Past
        </button>
      </div>

      <ErrorBox message={error} onRetry={load} />

      <div className="panel panel-flush">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <EmptyState
            title={view === 'upcoming' ? 'No upcoming classes' : 'No past classes'}
            text={view === 'upcoming' ? 'Add a class with its Zoom details.' : undefined}
          >
            {view === 'upcoming' && (
              <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
                <Plus size={16} /> Add class
              </button>
            )}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Date & time</th>
                  <th>Zoom details (private)</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Class">
                      <strong>{r.title}</strong>
                      <small>{[r.courses?.title, r.batches?.name].filter(Boolean).join(' · ') || 'No course / batch'}</small>
                      {r.notes && <small>Note: {r.notes}</small>}
                    </td>
                    <td data-label="Date & time">
                      <DualTime date={r.class_date} start={r.start_time} timeZone={r.timezone} showDate />
                      <small>{r.duration_minutes} min · ends {classEndTime(r.start_time, r.duration_minutes)} ({r.timezone})</small>
                    </td>
                    <td data-label="Zoom details (private)">
                      <div className="secret">
                        <Lock size={13} />
                        {revealed[r.id] ? (
                          <span>
                            {r.zoom_link ? (
                              <a href={r.zoom_link} target="_blank" rel="noopener noreferrer">
                                {r.zoom_link}
                              </a>
                            ) : (
                              'No link'
                            )}
                            <br />
                            ID: {r.zoom_meeting_id || '—'} · Passcode: {r.zoom_passcode || '—'}
                          </span>
                        ) : (
                          <span className="muted">Hidden – click the eye to reveal</span>
                        )}
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={revealed[r.id] ? 'Hide Zoom details' : 'Show Zoom details'}
                          onClick={() => setRevealed((v) => ({ ...v, [r.id]: !v[r.id] }))}
                        >
                          {revealed[r.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </td>
                    <td data-label="Actions" className="col-actions">
                      <div className="row-actions">
                        <button type="button" className="icon-btn" title="Copy invitation for WhatsApp" onClick={() => copyInvite(r)}>
                          <Copy size={18} />
                        </button>
                        <button type="button" className="icon-btn" title="Duplicate to a new date" onClick={() => duplicate(r)}>
                          <Plus size={18} />
                        </button>
                        <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(r)}>
                          <Pencil size={18} />
                        </button>
                        <button type="button" className="icon-btn danger" title="Delete" aria-label={`Delete ${r.title}`} onClick={() => remove(r)}>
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
        <ClassForm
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

function ClassForm({ initial, editingId, courses, batches, onClose, onSaved }) {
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
    if (form.title.trim().length < 2) errs.title = 'Enter a class title.';
    if (!form.class_date) errs.class_date = 'Choose the date.';
    if (!form.start_time) errs.start_time = 'Choose the start time.';
    const dur = Number(form.duration_minutes);
    if (!Number.isInteger(dur) || dur < 5 || dur > 600) errs.duration_minutes = 'Enter minutes between 5 and 600.';
    if (form.zoom_link.trim() && !/^https:\/\//i.test(form.zoom_link.trim())) errs.zoom_link = 'The link must start with https://';
    if (Object.keys(errs).length) return setErrors(errs);

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      course_id: form.course_id || null,
      batch_id: form.batch_id || null,
      class_date: form.class_date,
      start_time: form.start_time,
      duration_minutes: dur,
      timezone: form.timezone,
      zoom_link: form.zoom_link.trim() || null,
      zoom_meeting_id: form.zoom_meeting_id.trim() || null,
      zoom_passcode: form.zoom_passcode.trim() || null,
      notes: form.notes.trim() || null,
    };
    const supabase = createClient();
    const { error } = editingId
      ? await supabase.from('zoom_classes').update(payload).eq('id', editingId)
      : await supabase.from('zoom_classes').insert(payload);
    setSaving(false);
    if (error) return toast(error.message, 'error');
    toast(editingId ? 'Class updated.' : 'Class added.');
    onSaved();
  }

  return (
    <Modal
      title={editingId ? 'Edit class' : 'Add Zoom class'}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="class-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save class'}
          </button>
        </>
      }
    >
      <form id="class-form" onSubmit={save} noValidate>
        <div className="form-grid">
          <Field label="Class title" required error={errors.title} wide>
            <input
              className="input"
              placeholder="e.g. Chemical Bonding – Lecture 3"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
            />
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
          <Field label="Batch">
            <select className="input" value={form.batch_id} onChange={(e) => set('batch_id', e.target.value)}>
              <option value="">— No batch —</option>
              {batchOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date" required error={errors.class_date}>
            <input className="input" type="date" value={form.class_date} onChange={(e) => set('class_date', e.target.value)} />
          </Field>
          <Field label="Start time" required error={errors.start_time}>
            <input className="input" type="time" value={form.start_time} onChange={(e) => set('start_time', e.target.value)} />
          </Field>
          <Field label="Duration (minutes)" required error={errors.duration_minutes}>
            <input
              className="input"
              type="number"
              min="5"
              max="600"
              value={form.duration_minutes}
              onChange={(e) => set('duration_minutes', e.target.value)}
            />
          </Field>
          <Field label="Time zone of the start time">
            <Select value={form.timezone} onChange={(v) => set('timezone', v)} options={TIMEZONES} />
          </Field>
          {form.class_date && form.start_time && (
            <div className="field field-wide">
              <span className="field-hint">Preview</span>
              <DualTime date={form.class_date} start={form.start_time} timeZone={form.timezone} showDate />
            </div>
          )}
        </div>

        <div className="form-section">
          <Lock size={14} /> Private Zoom details – only admins can see these
        </div>
        <div className="form-grid">
          <Field label="Zoom meeting link" error={errors.zoom_link} wide>
            <input
              className="input"
              placeholder="https://zoom.us/j/…"
              value={form.zoom_link}
              onChange={(e) => set('zoom_link', e.target.value)}
            />
          </Field>
          <Field label="Meeting ID">
            <input className="input" value={form.zoom_meeting_id} onChange={(e) => set('zoom_meeting_id', e.target.value)} />
          </Field>
          <Field label="Passcode">
            <input className="input" value={form.zoom_passcode} onChange={(e) => set('zoom_passcode', e.target.value)} />
          </Field>
          <Field label="Class notes" wide hint="Included in the copied invitation">
            <textarea className="input" rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
