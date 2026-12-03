// Skeleton (placeholder) building blocks + ready-made page skeletons.
// No hooks / no 'use client' => can be used from loading.js files (server) and client components.
// The skeletons reuse the SAME layout classes as the real pages, so nothing jumps when data arrives.

export function Sk({
  w = "100%",
  h = 14,
  r,
  dark = false,
  className = "",
  style,
}) {
  return (
    <span
      className={`sk ${dark ? "sk-dark" : ""} ${className}`}
      style={{ width: w, height: h, borderRadius: r, ...style }}
      aria-hidden="true"
    />
  );
}

function Lines({ n = 3, dark = false, last = "62%", gap = 10 }) {
  return (
    <div style={{ display: "grid", gap }}>
      {Array.from({ length: n }).map((_, i) => (
        <Sk key={i} dark={dark} w={i === n - 1 && n > 1 ? last : "100%"} />
      ))}
    </div>
  );
}

export function SkeletonShell({ children, label = "Loading…" }) {
  return (
    <div className="sk-shell" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/* ---------- Public site pieces ---------- */

// Placeholder for the navbar, used only on the very first load (before the real navbar exists)
export function SiteHeaderSkeleton() {
  return (
    <header className="site-header" aria-hidden="true">
      <div className="container nav-inner">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Sk w={40} h={40} r={12} />
          <Sk w={150} h={18} />
        </div>
        <div
          className="sk-hide-sm"
          style={{ display: "flex", gap: 14, alignItems: "center" }}
        >
          {[48, 52, 62, 82, 96, 62].map((w, i) => (
            <Sk key={i} w={w} h={14} />
          ))}
          <Sk w={116} h={40} r={999} />
        </div>
      </div>
    </header>
  );
}

function PageHeroSkeleton({ left = false }) {
  const mx = left ? "0" : "0 auto";
  return (
    <section className={`page-hero ${left ? "page-hero-left" : ""}`}>
      <div className="container">
        <Sk
          dark
          w={96}
          h={12}
          style={{ margin: `0 0 16px`, marginInline: left ? 0 : "auto" }}
        />
        <Sk
          dark
          w="min(520px, 85%)"
          h={42}
          style={{
            margin: `0 ${left ? 0 : "auto"} 14px`,
            marginInline: left ? 0 : "auto",
          }}
        />
        <Sk dark w="min(420px, 70%)" h={16} style={{ margin: mx }} />
      </div>
    </section>
  );
}

function SectionHeadSkeleton() {
  return (
    <div className="section-head">
      <Sk w={110} h={12} style={{ margin: "0 auto 16px" }} />
      <Sk w="min(480px, 90%)" h={34} style={{ margin: "0 auto 14px" }} />
      <Sk w="min(380px, 75%)" h={16} style={{ margin: "0 auto" }} />
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="course-card" aria-hidden="true">
      <Sk h="auto" r={0} style={{ aspectRatio: "16 / 9" }} />
      <div className="course-body">
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <Sk w={84} h={22} r={999} />
          <Sk w={64} h={22} r={999} />
        </div>
        <Sk w="75%" h={24} style={{ marginBottom: 14 }} />
        <Lines n={2} />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            margin: "22px 0 16px",
          }}
        >
          <Sk w={90} h={16} />
          <Sk w={80} h={20} />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Sk h={40} r={999} />
          <Sk h={40} r={999} />
        </div>
      </div>
    </div>
  );
}

function CardGridSkeleton({ count = 3 }) {
  return (
    <div className="course-grid">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

function FeatureCardsSkeleton({ count = 6, cols4 = false }) {
  return (
    <div className={`feature-grid ${cols4 ? "feature-grid-4" : ""}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="feature-card" aria-hidden="true">
          <Sk w={54} h={54} r={16} style={{ marginBottom: 18 }} />
          <Sk w="60%" h={20} style={{ marginBottom: 12 }} />
          <Lines n={2} />
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <SkeletonShell>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <Sk dark w={190} h={12} style={{ marginBottom: 20 }} />
            <Sk dark w="92%" h={46} style={{ marginBottom: 14 }} />
            <Sk dark w="64%" h={46} style={{ marginBottom: 26 }} />
            <div style={{ maxWidth: 520, marginBottom: 32 }}>
              <Lines n={3} dark />
            </div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <Sk dark w={190} h={52} r={999} />
              <Sk dark w={150} h={52} r={999} />
            </div>
          </div>
          <div className="hero-visual">
            <Sk dark h="auto" r={28} style={{ aspectRatio: "1 / 1.05" }} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-split">
          <div>
            <Sk w={130} h={12} style={{ marginBottom: 16 }} />
            <Sk w="85%" h={34} style={{ marginBottom: 22 }} />
            <Lines n={5} />
          </div>
          <div style={{ display: "grid", gap: 18 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="highlight-list"
                style={{ display: "block" }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: 16,
                    padding: "18px 20px",
                    background: "#fff",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                >
                  <Sk w={42} h={42} r={12} />
                  <div style={{ flex: 1 }}>
                    <Sk w="55%" h={16} style={{ marginBottom: 10 }} />
                    <Sk w="90%" h={12} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeadSkeleton />
          <CardGridSkeleton count={3} />
        </div>
      </section>
    </SkeletonShell>
  );
}

export function GenericPageSkeleton() {
  return (
    <SkeletonShell>
      <PageHeroSkeleton />
      <section className="section">
        <div className="container narrow" style={{ display: "grid", gap: 26 }}>
          <Lines n={4} />
          <Lines n={5} />
          <Lines n={3} />
        </div>
      </section>
    </SkeletonShell>
  );
}

export function AboutSkeleton() {
  return (
    <SkeletonShell>
      <PageHeroSkeleton />
      <section className="section">
        <div className="container narrow" style={{ display: "grid", gap: 22 }}>
          <Lines n={4} />
          <Lines n={4} />
        </div>
      </section>
      <section className="section section-alt">
        <div className="container">
          <SectionHeadSkeleton />
          <div className="faculty">
            <Sk h="auto" r={24} style={{ aspectRatio: "4 / 5" }} />
            <div>
              <Sk w="55%" h={30} style={{ marginBottom: 12 }} />
              <Sk w="40%" h={16} style={{ marginBottom: 22 }} />
              <Lines n={5} />
            </div>
          </div>
        </div>
      </section>
    </SkeletonShell>
  );
}

export function CoursesSkeleton() {
  return (
    <SkeletonShell>
      <PageHeroSkeleton />
      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <Sk w={300} h={46} r={999} />
            <div style={{ display: "flex", gap: 8 }}>
              <Sk w={60} h={40} r={999} />
              <Sk w={90} h={40} r={999} />
              <Sk w={120} h={40} r={999} />
            </div>
          </div>
          <CardGridSkeleton count={6} />
        </div>
      </section>
    </SkeletonShell>
  );
}

export function CourseDetailSkeleton() {
  return (
    <SkeletonShell>
      <PageHeroSkeleton left />
      <section className="section">
        <div className="container detail-layout">
          <div className="detail-main">
            <Sk
              h="auto"
              r={14}
              style={{ aspectRatio: "16 / 8", marginBottom: 36 }}
            />
            {[0, 1, 2].map((i) => (
              <div key={i} className="detail-block">
                <Sk w={220} h={28} style={{ marginBottom: 18 }} />
                <Lines n={4} />
              </div>
            ))}
          </div>
          <aside className="detail-side">
            <div className="side-card" aria-hidden="true">
              <Sk w={90} h={12} style={{ marginBottom: 10 }} />
              <Sk w={170} h={34} style={{ marginBottom: 24 }} />
              <div style={{ display: "grid", gap: 16, marginBottom: 24 }}>
                <Sk h={16} />
                <Sk h={16} />
                <Sk h={16} />
              </div>
              <Sk h={52} r={999} />
            </div>
          </aside>
        </div>
      </section>
    </SkeletonShell>
  );
}

export function LiveClassesSkeleton() {
  return (
    <SkeletonShell>
      <PageHeroSkeleton />
      <section className="section">
        <div className="container">
          <SectionHeadSkeleton />
          <FeatureCardsSkeleton count={4} cols4 />
        </div>
      </section>
      <section className="section section-alt">
        <div className="container">
          <SectionHeadSkeleton />
          <div
            className="schedule-table-wrap"
            style={{ padding: 20, display: "grid", gap: 18 }}
          >
            {[0, 1, 2].map((i) => (
              <Sk key={i} h={44} r={10} />
            ))}
          </div>
        </div>
      </section>
    </SkeletonShell>
  );
}

export function StudyMaterialSkeleton() {
  return (
    <SkeletonShell>
      <PageHeroSkeleton />
      <section className="section">
        <div className="container">
          <SectionHeadSkeleton />
          <FeatureCardsSkeleton count={3} />
        </div>
      </section>
      <section className="section section-alt">
        <div className="container narrow">
          <SectionHeadSkeleton />
          <div className="material-list">
            {[0, 1, 2].map((i) => (
              <div key={i} className="material-item" aria-hidden="true">
                <Sk w={54} h={54} r={16} />
                <div className="material-info">
                  <Sk w="50%" h={18} style={{ marginBottom: 10 }} />
                  <Sk w="80%" h={12} />
                </div>
                <Sk w={110} h={40} r={999} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </SkeletonShell>
  );
}

export function ContactSkeleton() {
  return (
    <SkeletonShell>
      <PageHeroSkeleton />
      <section className="section">
        <div className="container contact-layout">
          <div>
            <Sk w="70%" h={30} style={{ marginBottom: 28 }} />
            <div style={{ display: "grid", gap: 22 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ display: "flex", gap: 16 }}>
                  <Sk w={42} h={42} r={12} />
                  <div style={{ flex: 1 }}>
                    <Sk w="30%" h={14} style={{ marginBottom: 10 }} />
                    <Sk w="65%" h={14} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <Sk w="55%" h={30} style={{ marginBottom: 14 }} />
            <div className="enquiry-card" aria-hidden="true">
              <div className="form-grid">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="field">
                    <Sk w="40%" h={12} />
                    <Sk h={46} r={8} />
                  </div>
                ))}
                <div className="field field-wide">
                  <Sk w="25%" h={12} />
                  <Sk h={110} r={8} />
                </div>
              </div>
              <Sk h={54} r={999} />
            </div>
          </div>
        </div>
      </section>
    </SkeletonShell>
  );
}

/* ---------- Admin pieces ---------- */

export function AdminRowsSkeleton({ rows = 5 }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className="sk-rows">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="sk-row" aria-hidden="true">
          <div style={{ flex: "1.4 1 0" }}>
            <Sk w="70%" h={15} style={{ marginBottom: 8 }} />
            <Sk w="45%" h={11} />
          </div>
          <Sk w="14%" h={14} className="sk-hide-sm" />
          <Sk w="12%" h={14} className="sk-hide-sm" />
          <Sk w={88} h={26} r={999} />
        </div>
      ))}
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="stat-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="stat-card" aria-hidden="true">
            <Sk w={50} h={50} r={14} />
            <div style={{ flex: 1 }}>
              <Sk w={50} h={26} style={{ marginBottom: 8 }} />
              <Sk w="70%" h={12} />
            </div>
          </div>
        ))}
      </div>
      <div className="dash-grid">
        <section className="panel">
          <Sk w={190} h={18} style={{ marginBottom: 16 }} />
          <AdminRowsSkeleton rows={5} />
        </section>
        <section className="panel">
          <Sk w={170} h={18} style={{ marginBottom: 16 }} />
          <AdminRowsSkeleton rows={3} />
        </section>
      </div>
    </div>
  );
}

export function AdminFormSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div style={{ display: "flex", gap: 12, marginBottom: 18 }}>
        {[90, 120, 80, 130, 120].map((w, i) => (
          <Sk key={i} w={w} h={34} r={8} />
        ))}
      </div>
      <div className="panel">
        <div className="form-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="field">
              <Sk w="35%" h={12} />
              <Sk h={46} r={8} />
            </div>
          ))}
          <div className="field field-wide">
            <Sk w="25%" h={12} />
            <Sk h={96} r={8} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="page-header">
        <div style={{ flex: 1 }}>
          <Sk w={190} h={28} style={{ marginBottom: 10 }} />
          <Sk w="min(420px, 80%)" h={14} />
        </div>
        <Sk w={130} h={44} r={999} />
      </div>
      <div className="toolbar">
        <Sk w={260} h={46} r={999} />
        <Sk w={150} h={46} r={10} />
        <Sk w={150} h={46} r={10} />
      </div>
      <div className="panel panel-flush">
        <AdminRowsSkeleton rows={6} />
      </div>
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div
      className="admin-app"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading…</span>
      <aside className="admin-sidebar" aria-hidden="true">
        <div className="admin-brand">
          <Sk dark w={40} h={40} r={12} />
          <div style={{ flex: 1 }}>
            <Sk dark w="70%" h={14} style={{ marginBottom: 8 }} />
            <Sk dark w="45%" h={10} />
          </div>
        </div>
        <div className="admin-nav" style={{ gap: 10, padding: "18px 14px" }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <Sk key={i} dark h={38} r={10} />
          ))}
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-header" aria-hidden="true">
          <Sk w={140} h={20} />
        </header>
        <div className="admin-content">
          <AdminPageSkeleton />
        </div>
      </div>
    </div>
  );
}
