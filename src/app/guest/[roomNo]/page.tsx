import GuestServiceForm from "@/components/GuestServiceForm";

export default async function GuestServicePortal({ params }: { params: Promise<{ roomNo: string }> }) {
    const { roomNo } = await params;

    return (
        <div style={{ position: 'relative', minHeight: '100vh', backgroundColor: 'var(--background)', color: 'var(--foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {/* Premium Background Elements */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', overflow: 'hidden', pointerEvents: 'none' }}>
                <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', backgroundColor: 'rgba(251, 191, 36, 0.05)', borderRadius: '50%', filter: 'blur(120px)' }} />
                <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%', backgroundColor: 'rgba(99, 102, 241, 0.05)', borderRadius: '50%', filter: 'blur(120px)' }} />
            </div>

            <main style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: '440px', margin: '0 auto', padding: '1rem' }} className="animate-fade-in">
                {/* Header Section */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        display: 'inline-block',
                        padding: '0.25rem 1rem',
                        borderRadius: '2rem',
                        backgroundColor: 'rgba(251, 191, 36, 0.1)',
                        border: '1px solid rgba(251, 191, 36, 0.2)',
                        color: 'var(--primary)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.15em',
                        marginBottom: '1.5rem'
                    }}>
                        Guest Services
                    </div>

                    {/* Branded Logo */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <img
                            src="/logo-transparent-svg.svg"
                            alt="Host Haven Logo"
                            style={{
                                width: '240px',
                                height: 'auto',
                                margin: '0 auto',
                                display: 'block',
                                filter: 'drop-shadow(0 0 15px rgba(251, 191, 36, 0.1))'
                            }}
                        />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: 'var(--foreground-muted)', fontSize: '0.9rem', fontWeight: 500 }}>
                        <span style={{ width: '2rem', height: '1px', backgroundColor: 'rgba(255,255,255,0.1)' }} />
                        <span>Room {roomNo}</span>
                        <span style={{ width: '2rem', height: '1px', backgroundColor: 'rgba(255,255,255,0.1)' }} />
                    </div>
                </div>

                {/* Form Container */}
                <div className="glass-panel" style={{ padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', position: 'relative', overflow: 'hidden' }}>
                    {/* Subtle internal glow */}
                    <div style={{ position: 'absolute', top: 0, right: 0, width: '8rem', height: '8rem', backgroundColor: 'rgba(251, 191, 36, 0.03)', borderRadius: '50%', filter: 'blur(40px)', marginRight: '-4rem', marginTop: '-4rem' }} />

                    <GuestServiceForm roomNo={roomNo} />
                </div>

                {/* Footer / Help */}
                <div style={{ marginTop: '3rem', textAlign: 'center', color: 'var(--foreground-muted)', fontSize: '0.85rem' }}>
                    <p style={{ opacity: 0.7 }}>Need immediate assistance?</p>
                    <p style={{ color: 'var(--foreground)', fontWeight: 600, marginTop: '0.25rem' }}>Dial 0 from your room phone</p>
                </div>
            </main>
        </div>
    );
}
