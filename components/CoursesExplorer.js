'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import CourseCard from '@/components/CourseCard';

// Search + filter UI for the Courses page. Data is loaded from Supabase on the server.
export default function CoursesExplorer({ courses }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [exam, setExam] = useState('all');
  const [status, setStatus] = useState('all');

  const categories = useMemo(
    () => [...new Set(courses.map((c) => c.category).filter(Boolean))],
    [courses]
  );
  const exams = useMemo(() => [...new Set(courses.map((c) => c.target_exam).filter(Boolean))], [courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (category !== 'all' && c.category !== category) return false;
      if (exam !== 'all' && c.target_exam !== exam) return false;
      if (status !== 'all' && c.status !== status) return false;
      if (!q) return true;
      return [c.title, c.short_description, c.target_exam, c.category, c.topics]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [courses, query, category, exam, status]);

  return (
    <div>
      <div className="filter-bar">
        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search courses…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search courses"
          />
        </div>

        {categories.length > 0 && (
          <div className="chip-filter" role="group" aria-label="Filter by category">
            <button type="button" className={category === 'all' ? 'on' : ''} onClick={() => setCategory('all')}>
              All
            </button>
            {categories.map((c) => (
              <button key={c} type="button" className={category === c ? 'on' : ''} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        )}

        <div className="filter-selects">
          {exams.length > 1 && (
            <select value={exam} onChange={(e) => setExam(e.target.value)} aria-label="Filter by grade or exam">
              <option value="all">All grades / exams</option>
              {exams.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          )}
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by availability">
            <option value="all">All availability</option>
            <option value="available">Available</option>
            <option value="coming_soon">Coming Soon</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No courses match your search</h3>
          <p>Try a different keyword or clear the filters.</p>
        </div>
      ) : (
        <div className="course-grid">
          {filtered.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      )}
    </div>
  );
}
