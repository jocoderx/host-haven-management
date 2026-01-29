import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="container" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href="/">
          <img
            src="/logo-transparent-svg.svg"
            alt="Host Haven Logo"
            style={{
              height: '60px',
              width: 'auto',
              display: 'block'
            }}
          />
        </Link>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/login" className="btn btn-outline" style={{ border: 'none' }}>Log In</Link>
          <Link href="/signup" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="container flex-center" style={{ minHeight: '80vh', flexDirection: 'column', textAlign: 'center', gap: '2rem' }}>
          <div className="animate-fade-in" style={{ padding: '0 1rem' }}>
            <h1 style={{ marginBottom: '1.5rem' }}>
              Effortless Management <br />
              <span className="text-gradient">Unforgettable Stays</span>
            </h1>
            <p style={{ color: 'var(--foreground-muted)', fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
              Streamline your guest house operations with a platform designed for elegance, efficiency, and exceptional hospitality.
            </p>
            <div className="flex-center" style={{ gap: '1rem' }}>
              <Link href="/dashboard" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}>
                Launch Dashboard
              </Link>
              <button className="btn btn-outline" style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}>
                View Demo
              </button>
            </div>
          </div>
        </section>

        {/* Features Preview */}
        <section className="container" style={{ paddingBottom: '6rem' }}>
          <div className="grid-cols-3">
            <div className="glass-panel animate-fade-in delay-100" style={{ padding: '2rem' }}>
              <div style={{ color: 'var(--primary)', marginBottom: '1rem', fontSize: '2rem' }}>✦</div>
              <h3 style={{ marginBottom: '0.5rem' }}>Smart Booking</h3>
              <p style={{ color: 'var(--foreground-muted)' }}>
                Seamless reservation management with real-time availability and smart scheduling.
              </p>
            </div>
            <div className="glass-panel animate-fade-in delay-200" style={{ padding: '2rem' }}>
              <div style={{ color: 'var(--secondary)', marginBottom: '1rem', fontSize: '2rem' }}>★</div>
              <h3 style={{ marginBottom: '0.5rem' }}>Guest Experience</h3>
              <p style={{ color: 'var(--foreground-muted)' }}>
                Personalized guest profiles and automated communication to elevate every stay.
              </p>
            </div>
            <div className="glass-panel animate-fade-in delay-300" style={{ padding: '2rem' }}>
              <div style={{ color: 'var(--accent)', marginBottom: '1rem', fontSize: '2rem' }}>⚡</div>
              <h3 style={{ marginBottom: '0.5rem' }}>Insightful Analytics</h3>
              <p style={{ color: 'var(--foreground-muted)' }}>
                Track occupancy, revenue, and guest satisfaction with beautiful, interactive charts.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
