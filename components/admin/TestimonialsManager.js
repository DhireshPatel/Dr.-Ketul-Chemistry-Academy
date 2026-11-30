'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Star } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PageHeader, Modal, Field, Loading, EmptyState, ErrorBox, Badge, Switch } from '@/components/admin/ui';
import { useToast, useConfirm } from '@/components/admin/Providers';

const EMPTY = { name: '', role_or_grade: '', country: '', content: '', rating: '', is_published: false, sort_order: 0 };

export default function TestimonialsManager() {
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
      .from('testimonials')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setRows(data || []);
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
      role_or_grade: r.role_or_grade || '',
      country: r.country || '',
      content: r.content,
      rating: r.rating ?? '',
      is_published: r.is_published,
      sort_order: r.sort_order ?? 0,
    });
  }

  async function togglePublish(r) {
    const { error: err } = await createClient().from('testimonials').update({ is_published: !r.is_published }).eq('id', r.id);
    if (err) return toast(err.message, 'error');
    toast(r.is_published ? 'Testimonial hidden from the website.' : 'Testimonial published on the home page.');
    load();
  }

  async function remove(r) {
    const ok = await confirm({ title: 'Delete this testimonial?', message: `The testimonial from ${r.name} will be permanently deleted.` });
    if (!ok) return;
    const { error: err } = await createClient().from('testimonials').delete().eq('id', r.id);
    if (err) return toast(err.message, 'error');
    toast('Testimonial deleted.');
    load();
  }

  return (
    <>
      <PageHeader title="Testimonials" subtitle="Only add genuine feedback you have received. Published testimonials appear on the home page.">
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={18} /> Add testimonial
        </button>
      </PageHeader>

      <ErrorBox message={error} onRetry={load} />

      <div className="panel panel-flush">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <EmptyState title="No testimonials yet" text="Add real feedback from students or parents when you receive it.">
            <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
              <Plus size={16} /> Add testimonial
            </button>
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Testimonial</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td data-label="From">
                      <strong>{r.name}</strong>
                      <small>{[r.role_or_grade, r.country].filter(Boolean).join(' · ')}</small>
                    </td>
                    <td data-label="Testimonial" className="cell-wrap">
                      {r.content.length > 140 ? `${r.content.slice(0, 140)}…` : r.content}
                    </td>
                    <td data-label="Rating">
                      {r.rating ? (
                        <span className="stars-inline">
                          {r.rating} <Star size={14} fill="currentColor" />
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td data-label="Status">
                      <Badge tone={r.is_published ? 'green' : 'gray'}>{r.is_published ? 'Published' : 'Draft'}</Badge>
                    </td>
                    <td data-label="Actions" className="col-actions">
                      <div className="row-actions">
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
                          aria-label={`Delete testimonial from ${r.name}`}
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
        <TestimonialForm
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

function TestimonialForm({ initial, editingId, onClose, onSaved }) {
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
    if (form.name.trim().length < 2) errs.name = 'Enter the name.';
    if (form.content.trim().length < 5) errs.content = 'Enter the testimonial text.';
    if (form.content.length > 2000) errs.content = 'Keep it under 2000 characters.';
    if (Object.keys(errs).length) return setErrors(errs);

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      role_or_grade: form.role_or_grade.trim() || null,
      country: form.country.trim() || null,
      content: form.content.trim(),
      rating: form.rating === '' ? null : Number(form.rating),
      is_published: form.is_published,
      sort_order: Number(form.sort_order) || 0,
    };
    const supabase = createClient();
    const { error } = editingId
      ? await supabase.from('testimonials').update(payload).eq('id', editingId)
      : await supabase.from('testimonials').insert(payload);
    setSaving(false);
    if (error) return toast(error.message, 'error');
    toast(editingId ? 'Testimonial updated.' : 'Testimonial added.');
    onSaved();
  }

  return (
    <Modal
      title={editingId ? 'Edit testimonial' : 'Add testimonial'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="testimonial-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save testimonial'}
          </button>
        </>
      }
    >
      <form id="testimonial-form" onSubmit={save} noValidate>
        <div className="form-grid">
          <Field label="Name" required error={errors.name}>
            <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Grade / role" hint="e.g. Grade 12 student, Parent">
            <input className="input" value={form.role_or_grade} onChange={(e) => set('role_or_grade', e.target.value)} />
          </Field>
          <Field label="Country">
            <input className="input" value={form.country} onChange={(e) => set('country', e.target.value)} />
          </Field>
          <Field label="Rating (optional)">
            <select className="input" value={form.rating} onChange={(e) => set('rating', e.target.value)}>
              <option value="">No rating</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Testimonial" required error={errors.content} wide>
            <textarea className="input" rows={5} value={form.content} onChange={(e) => set('content', e.target.value)} />
          </Field>
          <Field label="Display order" hint="Lower numbers first">
            <input className="input" type="number" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
          </Field>
          <div className="field switch-row">
            <Switch checked={form.is_published} onChange={(v) => set('is_published', v)} label="Published" />
          </div>
        </div>
      </form>
    </Modal>
  );
}
