'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, ArrowUp, ArrowDown } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PageHeader, Modal, Field, Loading, EmptyState, ErrorBox, Badge, Switch } from '@/components/admin/ui';
import ImageUpload from '@/components/admin/ImageUpload';
import { useToast, useConfirm } from '@/components/admin/Providers';
import { COURSE_STATUSES, CURRENCIES } from '@/lib/constants';
import { formatPrice, slugify } from '@/lib/format';

const EMPTY = {
  title: '',
  slug: '',
  category: '',
  target_exam: '',
  board_or_syllabus: '',
  short_description: '',
  description: '',
  who_should_join: '',
  topics: '',
  syllabus: '',
  duration: '',
  schedule: '',
  teaching_format: 'Live online classes on Zoom',
  price: '',
  currency: 'AED',
  status: 'available',
  is_published: false,
  is_featured: false,
  image_url: '',
  faqs: [],
  sort_order: 0,
};

export default function CoursesManager() {
  const toast = useToast();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: err } = await createClient()
      .from('courses')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (err) setError(err.message);
    else setRows(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditingId(null);
    setEditing({ ...EMPTY, sort_order: rows.length ? Math.max(...rows.map((r) => r.sort_order || 0)) + 1 : 1 });
  }

  function openEdit(row) {
    setEditingId(row.id);
    setEditing({
      ...EMPTY,
      ...Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v ?? EMPTY[k] ?? ''])),
      price: row.price ?? '',
      faqs: Array.isArray(row.faqs) ? row.faqs : [],
    });
  }

  async function togglePublish(row) {
    const next = !row.is_published;
    const { error: err } = await createClient().from('courses').update({ is_published: next }).eq('id', row.id);
    if (err) return toast(err.message, 'error');
    toast(next ? 'Course published on the website.' : 'Course hidden from the website.');
    load();
  }

  async function move(row, dir) {
    const idx = rows.findIndex((r) => r.id === row.id);
    const other = rows[idx + dir];
    if (!other) return;
    const supabase = createClient();
    const a = supabase.from('courses').update({ sort_order: other.sort_order === row.sort_order ? other.sort_order + dir : other.sort_order }).eq('id', row.id);
    const b = supabase.from('courses').update({ sort_order: row.sort_order }).eq('id', other.id);
    const [ra, rb] = await Promise.all([a, b]);
    if (ra.error || rb.error) return toast((ra.error || rb.error).message, 'error');
    load();
  }

  async function remove(row) {
    const ok = await confirm({
      title: 'Delete this course?',
      message: `"${row.title}" will be removed from the website. Existing enquiries and students keep their records but lose the link to this course. Consider unpublishing instead.`,
    });
    if (!ok) return;
    const { error: err } = await createClient().from('courses').delete().eq('id', row.id);
    if (err) return toast(err.message, 'error');
    toast('Course deleted.');
    load();
  }

  return (
    <>
      <PageHeader title="Courses" subtitle="Courses you publish here appear on the public website immediately.">
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={18} /> Add course
        </button>
      </PageHeader>

      <ErrorBox message={error} onRetry={load} />

      <div className="panel panel-flush">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <EmptyState title="No courses yet" text="Add your first course to show it on the website.">
            <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
              <Plus size={16} /> Add course
            </button>
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Level</th>
                  <th>Fee</th>
                  <th>Availability</th>
                  <th>Website</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id}>
                    <td data-label="Course">
                      <strong>{r.title}</strong>
                      <small className="mono">/courses/{r.slug}</small>
                    </td>
                    <td data-label="Level">{r.target_exam || '—'}</td>
                    <td data-label="Fee">{formatPrice(r.price, r.currency) || '—'}</td>
                    <td data-label="Availability">
                      <Badge tone={r.status === 'available' ? 'green' : 'amber'}>
                        {r.status === 'available' ? 'Available' : 'Coming Soon'}
                      </Badge>
                    </td>
                    <td data-label="Website">
                      <Badge tone={r.is_published ? 'green' : 'gray'}>{r.is_published ? 'Published' : 'Draft'}</Badge>
                      {r.is_featured && <Badge tone="purple">Featured</Badge>}
                    </td>
                    <td data-label="Actions" className="col-actions">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          disabled={i === 0}
                          title="Move up"
                          aria-label="Move up"
                          onClick={() => move(r, -1)}
                        >
                          <ArrowUp size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          disabled={i === rows.length - 1}
                          title="Move down"
                          aria-label="Move down"
                          onClick={() => move(r, 1)}
                        >
                          <ArrowDown size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title={r.is_published ? 'Unpublish' : 'Publish'}
                          aria-label={r.is_published ? 'Unpublish' : 'Publish'}
                          onClick={() => togglePublish(r)}
                        >
                          {r.is_published ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                        <button type="button" className="icon-btn" title="Edit" aria-label="Edit" onClick={() => openEdit(r)}>
                          <Pencil size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete"
                          aria-label={`Delete ${r.title}`}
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
        <CourseForm
          initial={editing}
          editingId={editingId}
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

function CourseForm({ initial, editingId, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(editingId));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function onTitle(v) {
    setForm((f) => ({ ...f, title: v, slug: slugTouched ? f.slug : slugify(v) }));
    setErrors((e) => ({ ...e, title: undefined }));
  }

  const setFaq = (i, key, v) =>
    setForm((f) => ({ ...f, faqs: f.faqs.map((x, idx) => (idx === i ? { ...x, [key]: v } : x)) }));

  async function save(e) {
    e.preventDefault();
    const errs = {};
    if (form.title.trim().length < 2) errs.title = 'Enter the course title.';
    const slug = slugify(form.slug || form.title);
    if (!slug) errs.slug = 'Enter a URL slug.';
    const price = form.price === '' || form.price === null ? null : Number(form.price);
    if (price !== null && (Number.isNaN(price) || price < 0)) errs.price = 'Enter a valid price or leave it empty.';
    if (Object.keys(errs).length) return setErrors(errs);

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      slug,
      category: form.category.trim() || null,
      target_exam: form.target_exam.trim() || null,
      board_or_syllabus: form.board_or_syllabus.trim() || null,
      short_description: form.short_description.trim() || null,
      description: form.description.trim() || null,
      who_should_join: form.who_should_join.trim() || null,
      topics: form.topics.trim() || null,
      syllabus: form.syllabus.trim() || null,
      duration: form.duration.trim() || null,
      schedule: form.schedule.trim() || null,
      teaching_format: form.teaching_format.trim() || null,
      price,
      currency: form.currency,
      status: form.status,
      is_published: form.is_published,
      is_featured: form.is_featured,
      image_url: form.image_url || null,
      faqs: form.faqs.filter((f) => f.q?.trim() && f.a?.trim()).map((f) => ({ q: f.q.trim(), a: f.a.trim() })),
      sort_order: Number(form.sort_order) || 0,
    };

    const supabase = createClient();
    const { error } = editingId
      ? await supabase.from('courses').update(payload).eq('id', editingId)
      : await supabase.from('courses').insert(payload);
    setSaving(false);

    if (error) {
      if (error.code === '23505') return setErrors({ slug: 'This URL slug is already used by another course.' });
      return toast(error.message, 'error');
    }
    toast(editingId ? 'Course updated.' : 'Course created.');
    onSaved();
  }

  return (
    <Modal
      title={editingId ? 'Edit course' : 'Add course'}
      onClose={onClose}
      size="xl"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="course-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save course'}
          </button>
        </>
      }
    >
      <form id="course-form" onSubmit={save} noValidate>
        <div className="form-section">Basics</div>
        <div className="form-grid">
          <Field label="Course title" required error={errors.title}>
            <input className="input" value={form.title} onChange={(e) => onTitle(e.target.value)} />
          </Field>
          <Field label="URL slug" required error={errors.slug} hint={`Page address: /courses/${slugify(form.slug) || '…'}`}>
            <input
              className="input"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set('slug', e.target.value);
              }}
            />
          </Field>
          <Field label="Category" hint="e.g. School, Entrance Exam">
            <input className="input" value={form.category} onChange={(e) => set('category', e.target.value)} />
          </Field>
          <Field label="Target grade / exam" hint="e.g. Grade 11, JEE, NEET">
            <input className="input" value={form.target_exam} onChange={(e) => set('target_exam', e.target.value)} />
          </Field>
          <Field label="Board / syllabus" hint="e.g. CBSE, IB, Cambridge – optional">
            <input
              className="input"
              value={form.board_or_syllabus}
              onChange={(e) => set('board_or_syllabus', e.target.value)}
            />
          </Field>
          <Field label="Duration" hint="e.g. 1 academic year">
            <input className="input" value={form.duration} onChange={(e) => set('duration', e.target.value)} />
          </Field>
          <Field label="Short description" wide hint="Shown on course cards">
            <textarea
              className="input"
              rows={2}
              value={form.short_description}
              onChange={(e) => set('short_description', e.target.value)}
            />
          </Field>
        </div>

        <div className="form-section">Fee</div>
        <div className="form-grid">
          <Field label="Price" error={errors.price} hint="Leave empty to show “Contact us for fee”">
            <input
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
            />
          </Field>
          <Field label="Currency">
            <select className="input" value={form.currency} onChange={(e) => set('currency', e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="form-section">Course content</div>
        <div className="form-grid">
          <Field label="Course overview" wide>
            <textarea className="input" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
          </Field>
          <Field label="Who should join" wide>
            <textarea
              className="input"
              rows={2}
              value={form.who_should_join}
              onChange={(e) => set('who_should_join', e.target.value)}
            />
          </Field>
          <Field label="Topics covered" hint="One topic per line">
            <textarea className="input" rows={6} value={form.topics} onChange={(e) => set('topics', e.target.value)} />
          </Field>
          <Field label="Syllabus" hint="One item per line">
            <textarea className="input" rows={6} value={form.syllabus} onChange={(e) => set('syllabus', e.target.value)} />
          </Field>
          <Field label="Class schedule" hint="General description, e.g. 3 classes per week">
            <textarea className="input" rows={2} value={form.schedule} onChange={(e) => set('schedule', e.target.value)} />
          </Field>
          <Field label="Teaching format">
            <textarea
              className="input"
              rows={2}
              value={form.teaching_format}
              onChange={(e) => set('teaching_format', e.target.value)}
            />
          </Field>
        </div>

        <div className="form-section">Frequently asked questions</div>
        <div className="faq-editor">
          {form.faqs.map((f, i) => (
            <div key={i} className="faq-edit-row">
              <input
                className="input"
                placeholder="Question"
                value={f.q || ''}
                onChange={(e) => setFaq(i, 'q', e.target.value)}
              />
              <textarea
                className="input"
                rows={2}
                placeholder="Answer"
                value={f.a || ''}
                onChange={(e) => setFaq(i, 'a', e.target.value)}
              />
              <button
                type="button"
                className="icon-btn danger"
                aria-label="Remove question"
                onClick={() => setForm((x) => ({ ...x, faqs: x.faqs.filter((_, idx) => idx !== i) }))}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setForm((x) => ({ ...x, faqs: [...x.faqs, { q: '', a: '' }] }))}
          >
            <Plus size={15} /> Add question
          </button>
        </div>

        <div className="form-section">Image & visibility</div>
        <div className="form-grid">
          <Field label="Course image" wide>
            <ImageUpload value={form.image_url} onChange={(v) => set('image_url', v)} folder="courses" label="image" />
          </Field>
          <Field label="Availability">
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              {COURSE_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Display order" hint="Lower numbers appear first">
            <input
              className="input"
              type="number"
              value={form.sort_order}
              onChange={(e) => set('sort_order', e.target.value)}
            />
          </Field>
          <div className="field field-wide switch-row">
            <Switch
              checked={form.is_published}
              onChange={(v) => set('is_published', v)}
              label="Published – visible on the website"
            />
            <Switch
              checked={form.is_featured}
              onChange={(v) => set('is_featured', v)}
              label="Featured – show first on the home page"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
