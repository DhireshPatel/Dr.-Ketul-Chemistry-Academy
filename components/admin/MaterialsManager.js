'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Download, FileText, Upload, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PageHeader, Modal, Field, Loading, EmptyState, ErrorBox, Badge, Select } from '@/components/admin/ui';
import { useToast, useConfirm } from '@/components/admin/Providers';
import { MATERIAL_VISIBILITY } from '@/lib/constants';
import { formatBytes, formatDate } from '@/lib/format';

const MAX_BYTES = 50 * 1024 * 1024;

const EMPTY = { title: '', description: '', course_id: '', batch_id: '', visibility: 'enrolled', is_published: false };

export default function MaterialsManager() {
  const toast = useToast();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [editingRow, setEditingRow] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const supabase = createClient();
    const [m, c, b] = await Promise.all([
      supabase
        .from('study_materials')
        .select('*, courses(title), batches(name)')
        .order('created_at', { ascending: false }),
      supabase.from('courses').select('id, title').order('title'),
      supabase.from('batches').select('id, name, course_id').order('name'),
    ]);
    if (m.error) setError(m.error.message);
    else setRows(m.data || []);
    setCourses(c.data || []);
    setBatches(b.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditingRow(null);
    setEditing({ ...EMPTY });
  }

  function openEdit(r) {
    setEditingRow(r);
    setEditing({
      title: r.title,
      description: r.description || '',
      course_id: r.course_id || '',
      batch_id: r.batch_id || '',
      visibility: r.visibility,
      is_published: r.is_published,
    });
  }

  async function togglePublish(r) {
    const { error: err } = await createClient().from('study_materials').update({ is_published: !r.is_published }).eq('id', r.id);
    if (err) return toast(err.message, 'error');
    toast(r.is_published ? 'Material unpublished.' : 'Material published.');
    load();
  }

  // Admins open private files through a short-lived signed link
  async function download(r) {
    const { data, error: err } = await createClient()
      .storage.from('study-materials')
      .createSignedUrl(r.file_path, 120, { download: r.file_name || true });
    if (err || !data?.signedUrl) return toast(err?.message || 'Could not create the download link.', 'error');
    window.open(data.signedUrl, '_blank', 'noopener');
  }

  async function remove(r) {
    const ok = await confirm({
      title: 'Delete this material?',
      message: `"${r.title}" and its PDF file will be permanently deleted.`,
    });
    if (!ok) return;
    const supabase = createClient();
    const { error: fileErr } = await supabase.storage.from('study-materials').remove([r.file_path]);
    if (fileErr) return toast(fileErr.message, 'error');
    const { error: err } = await supabase.from('study_materials').delete().eq('id', r.id);
    if (err) return toast(err.message, 'error');
    toast('Material deleted.');
    load();
  }

  return (
    <>
      <PageHeader
        title="Study Material"
        subtitle="Upload PDFs. “Enrolled Students Only” files are never shown on the public website."
      >
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={18} /> Upload material
        </button>
      </PageHeader>

      <ErrorBox message={error} onRetry={load} />

      <div className="panel panel-flush">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <EmptyState title="No study material yet" text="Upload your first PDF.">
            <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
              <Plus size={16} /> Upload material
            </button>
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Course / batch</th>
                  <th>Visibility</th>
                  <th>Status</th>
                  <th>Added</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Material">
                      <strong>
                        <FileText size={14} /> {r.title}
                      </strong>
                      <small>
                        {[r.file_name, r.file_size ? formatBytes(r.file_size) : null].filter(Boolean).join(' · ')}
                      </small>
                    </td>
                    <td data-label="Course / batch">
                      {r.courses?.title || '—'}
                      {r.batches?.name && <small>{r.batches.name}</small>}
                    </td>
                    <td data-label="Visibility">
                      <Badge tone={r.visibility === 'public' ? 'blue' : 'purple'}>
                        {r.visibility === 'public' ? 'Public' : 'Enrolled only'}
                      </Badge>
                    </td>
                    <td data-label="Status">
                      <Badge tone={r.is_published ? 'green' : 'gray'}>{r.is_published ? 'Published' : 'Draft'}</Badge>
                    </td>
                    <td data-label="Added">{formatDate(r.created_at)}</td>
                    <td data-label="Actions" className="col-actions">
                      <div className="row-actions">
                        <button type="button" className="icon-btn" title="Download" aria-label="Download" onClick={() => download(r)}>
                          <Download size={18} />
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
        <MaterialForm
          initial={editing}
          row={editingRow}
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

function MaterialForm({ initial, row, courses, batches, onClose, onSaved }) {
  const toast = useToast();
  const fileInput = useRef(null);
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const batchOptions = batches.filter((b) => !form.course_id || b.course_id === form.course_id || b.id === form.batch_id);

  function onPick(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      return setErrors((x) => ({ ...x, file: 'Only PDF files are allowed.' }));
    }
    if (f.size > MAX_BYTES) return setErrors((x) => ({ ...x, file: 'The PDF must be smaller than 50 MB.' }));
    setFile(f);
    setErrors((x) => ({ ...x, file: undefined }));
    if (!form.title) set('title', f.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
  }

  async function save(e) {
    e.preventDefault();
    const errs = {};
    if (form.title.trim().length < 2) errs.title = 'Enter a title.';
    if (!row && !file) errs.file = 'Choose a PDF file to upload.';
    if (Object.keys(errs).length) return setErrors(errs);

    setSaving(true);
    const supabase = createClient();
    let uploadedPath = null;
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        course_id: form.course_id || null,
        batch_id: form.batch_id || null,
        visibility: form.visibility,
        is_published: form.is_published,
      };

      if (file) {
        const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '') || 'file.pdf';
        uploadedPath = `${new Date().getFullYear()}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safe}`;
        const { error: upErr } = await supabase.storage
          .from('study-materials')
          .upload(uploadedPath, file, { contentType: 'application/pdf', upsert: false });
        if (upErr) throw upErr;
        payload.file_path = uploadedPath;
        payload.file_name = file.name;
        payload.file_size = file.size;
      }

      if (row) {
        const { error } = await supabase.from('study_materials').update(payload).eq('id', row.id);
        if (error) throw error;
        // A replaced file: remove the old one
        if (file && row.file_path) await supabase.storage.from('study-materials').remove([row.file_path]);
      } else {
        const { error } = await supabase.from('study_materials').insert(payload);
        if (error) throw error;
      }
      toast(row ? 'Material updated.' : 'Material uploaded.');
      onSaved();
    } catch (err) {
      // Do not leave an orphaned file behind if the database save failed
      if (uploadedPath) await supabase.storage.from('study-materials').remove([uploadedPath]);
      toast(err.message || 'Could not save the material.', 'error');
      setSaving(false);
    }
  }

  return (
    <Modal
      title={row ? 'Edit material' : 'Upload study material'}
      onClose={saving ? () => {} : onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="material-form" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <>
                <Loader2 size={16} className="spin" /> Saving…
              </>
            ) : (
              'Save material'
            )}
          </button>
        </>
      }
    >
      <form id="material-form" onSubmit={save} noValidate>
        <div className="form-grid">
          <Field label={row ? 'Replace PDF (optional)' : 'PDF file'} required={!row} error={errors.file} wide>
            <input ref={fileInput} type="file" accept="application/pdf,.pdf" hidden onChange={onPick} />
            <div className="file-pick">
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => fileInput.current?.click()}>
                <Upload size={15} /> Choose PDF
              </button>
              <span className="muted">
                {file ? `${file.name} (${formatBytes(file.size)})` : row ? `Current: ${row.file_name || row.file_path}` : 'No file chosen'}
              </span>
            </div>
          </Field>
          <Field label="Title" required error={errors.title} wide>
            <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} />
          </Field>
          <Field label="Description" wide>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} />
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
              <option value="">— All / none —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Assign to batch">
            <select className="input" value={form.batch_id} onChange={(e) => set('batch_id', e.target.value)}>
              <option value="">— No specific batch —</option>
              {batchOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Visibility"
            hint={form.visibility === 'public' ? 'Anyone can download this from the Study Material page once published.' : 'Hidden from the website. Share it with students yourself.'}
          >
            <Select value={form.visibility} onChange={(v) => set('visibility', v)} options={MATERIAL_VISIBILITY} />
          </Field>
          <div className="field switch-row">
            <label className="switch">
              <input type="checkbox" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} />
              <span className="switch-track" aria-hidden="true" />
              <span className="switch-label">Published</span>
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
}
