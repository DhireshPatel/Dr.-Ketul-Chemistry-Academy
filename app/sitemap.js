import { getCourses, siteUrl } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const base = siteUrl();
  const courses = await getCourses();
  const now = new Date();

  const pages = ['', '/about', '/courses', '/live-classes', '/study-material', '/contact', '/privacy-policy', '/terms-and-conditions'].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: path === '' ? 'weekly' : 'monthly',
      priority: path === '' ? 1 : 0.7,
    })
  );

  const coursePages = courses.map((c) => ({
    url: `${base}/courses/${c.slug}`,
    lastModified: c.updated_at ? new Date(c.updated_at) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...pages, ...coursePages];
}
