import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow center-text">
        <span className="eyebrow">404</span>
        <h1>Page not found</h1>
        <p className="lead-text">The page you are looking for does not exist or has moved.</p>
        <div className="center-row">
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/courses" className="btn btn-outline">
            View courses
          </Link>
        </div>
      </div>
    </section>
  );
}
