'use client';

import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

// Uploads an image to the public "site-assets" bucket and returns its public URL via onChange.
export default function ImageUpload({ value, onChange, folder = 'misc', label = 'Image' }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    if (!TYPES.includes(file.type)) return setError('Please choose a PNG, JPG, WEBP or GIF image.');
    if (file.size > MAX_BYTES) return setError('Image must be smaller than 5 MB.');

    setBusy(true);
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('site-assets')
        .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('site-assets').getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="image-upload">
      <div className="image-preview">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={`${label} preview`} />
        ) : (
          <span>No image</span>
        )}
      </div>
      <div className="image-actions">
        <input ref={input} type="file" accept={TYPES.join(',')} hidden onChange={onFile} />
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? <Loader2 size={15} className="spin" /> : <Upload size={15} />} {value ? 'Replace' : 'Upload'} {label}
        </button>
        {value && (
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => onChange('')} disabled={busy}>
            <X size={15} /> Remove
          </button>
        )}
        {error && <span className="field-error">{error}</span>}
      </div>
    </div>
  );
}
