import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="hero-section">
        <div className="container hero-left">
          <span className="data-mono muted">404 · Page not found</span>
          <h1 style={{ marginTop: "0.75rem" }}>
            That Catena page does not exist.
          </h1>
          <p className="hero-subcopy">
            Return to the main overview, inspect a completed sample demand
            package, or book a 15-minute walkthrough.
          </p>
          <div
            style={{
              marginTop: "1.75rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "1rem 1.5rem",
              alignItems: "center",
            }}
          >
            <Link href="/" className="btn-primary">
              Back to Catena Home
            </Link>
            <Link href="/records-to-demand" className="text-link-quiet">
              Inspect a simulated demand package
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
