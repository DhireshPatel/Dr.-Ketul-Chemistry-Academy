import { cache } from 'react';
import { createPublicClient } from '@/lib/supabase/public';
import { DEFAULT_SETTINGS } from '@/lib/defaults';

// Server-side data loaders for PUBLIC pages. They only ever return what RLS lets visitors see,
// and every one of them degrades gracefully (empty list) if Supabase is not configured yet.

export const getSettings = cache(async () => {
  const sb = createPublicClient();
  if (!sb) return DEFAULT_SETTINGS;
  const { data } = await sb.from('website_settings').select('*').eq('id', 1).maybeSingle();
  const merged = { ...DEFAULT_SETTINGS };
  if (data) {
    for (const [key, value] of Object.entries(data)) {
      if (value !== null && value !== '') merged[key] = value;
    }
  }
  return merged;
});

export const getCourses = cache(async () => {
  const sb = createPublicClient();
  if (!sb) return [];
  const { data } = await sb
    .from('courses')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  return data || [];
});

export const getCourseBySlug = cache(async (slug) => {
  const sb = createPublicClient();
  if (!sb) return null;
  const { data } = await sb
    .from('courses')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  return data || null;
});

export const getTestimonials = cache(async () => {
  const sb = createPublicClient();
  if (!sb) return [];
  const { data } = await sb
    .from('testimonials')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });
  return data || [];
});

export const getActiveBatches = cache(async (courseId) => {
  const sb = createPublicClient();
  if (!sb) return [];
  let query = sb
    .from('batches')
    .select('id, name, course_id, class_days, start_time, end_time, timezone, start_date, end_date, courses(title, slug)')
    .eq('is_active', true)
    .order('start_date', { ascending: true, nullsFirst: false });
  if (courseId) query = query.eq('course_id', courseId);
  const { data } = await query;
  return data || [];
});

// Public study materials. The files live in a PRIVATE bucket, so we create short-lived signed links.
export const getPublicMaterials = cache(async () => {
  const sb = createPublicClient();
  if (!sb) return [];
  const { data } = await sb
    .from('study_materials')
    .select('id, title, description, file_path, file_name, file_size, created_at, courses(title)')
    .eq('is_published', true)
    .eq('visibility', 'public')
    .order('created_at', { ascending: false });

  const items = data || [];
  const withUrls = await Promise.all(
    items.map(async (m) => {
      const { data: signed } = await sb.storage
        .from('study-materials')
        .createSignedUrl(m.file_path, 60 * 60, { download: m.file_name || true });
      return { ...m, url: signed?.signedUrl || null };
    })
  );
  return withUrls.filter((m) => m.url);
});

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}
