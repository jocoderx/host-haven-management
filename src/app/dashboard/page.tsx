import Link from "next/link";
import { getDashboardMetrics } from "@/app/actions/dashboard";
export const dynamic = "force-dynamic";

export default async function Dashboard() {
    const data = await getDashboardMetrics();

    interface Metric {
        label: string;
        value: string;
        trend: string;
        icon: string;
        color: string;
        link?: string;
    }

    const metrics: Metric[] = [
        {
            label: "Total Customers",
            value: data.totalCustomers.toString(),
            trend: "+12% this month", // Placeholder trend
            icon: "👥",
            color: "var(--accent)",
            link: "/dashboard/customers"
        },
        {
            label: "Room Availability",
            value: `${data.availableRooms}/${data.totalRooms}`,
            trend: `${data.availableRooms} rooms open`,
            icon: "🛏️",
            color: "var(--secondary)",
            link: "/dashboard/rooms"
        },
        {
            label: "Pending Invoices",
            value: data.pendingInvoices.toString(),
            trend: `${data.pendingInvoices} waiting payment`,
            icon: "📄",
            color: "#f43f5e",
            link: "/dashboard/invoices"
        },
        {
            label: "Total Revenue",
            value: `₹${data.totalRevenue.toLocaleString()}`,
            trend: "Paid total",
            icon: "💰",
            color: "var(--primary)",
            link: "/dashboard/invoices"
        },
        {
            label: "Service Requests",
            value: data.pendingServiceRequests.toString(),
            trend: `${data.pendingServiceRequests} pending requests`,
            icon: "🔧",
            color: "#fb923c",
            link: "/dashboard/service-requests"
        }
    ];

    return (
        <div className="min-h-screen" style={{ padding: '2rem' }}>
            {/* Dashboard Header */}
            <header className="container" style={{
                marginBottom: '4rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Dashboard</h1>
                    <p style={{ color: 'var(--foreground-muted)' }}>Welcome back, Manager.</p>
                </div>
                <Link href="/" className="btn btn-outline">
                    Log Out
                </Link>
            </header>

            {/* Main Content - Centered Grid */}
            <main className="container flex-center" style={{ minHeight: '50vh', flexDirection: 'column' }}>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '2rem',
                    width: '100%'
                }}>
                    {metrics.map((metric, index) => {
                        const isTotalCustomers = metric.label === "Total Customers";

                        const CardContent = (
                            <div
                                className="glass-panel animate-fade-in"
                                style={{
                                    padding: '2rem',
                                    animationDelay: `${index * 100}ms`,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '1rem',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    cursor: metric.link ? 'pointer' : 'default',
                                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                    height: '100%'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'start'
                                }}>
                                    <span style={{
                                        backgroundColor: 'rgba(255,255,255,0.05)',
                                        padding: '0.75rem',
                                        borderRadius: '12px',
                                        fontSize: '1.5rem',
                                        lineHeight: 1
                                    }}>
                                        {metric.icon}
                                    </span>
                                    {metric.label === "Total Revenue" && (
                                        <span style={{
                                            fontSize: '0.75rem',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '20px',
                                            backgroundColor: 'rgba(16, 185, 129, 0.2)',
                                            color: '#34d399'
                                        }}>
                                            Trending Up
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <p style={{ color: 'var(--foreground-muted)', fontSize: '0.9rem', fontWeight: 500 }}>
                                            {metric.label}
                                        </p>
                                        {isTotalCustomers && (
                                            <Link
                                                href="/dashboard/customers/new"
                                                style={{
                                                    fontSize: '0.7rem',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '6px',
                                                    backgroundColor: 'rgba(251, 191, 36, 0.1)',
                                                    border: '1px solid var(--primary)',
                                                    color: 'var(--primary)',
                                                    fontWeight: 600,
                                                    textDecoration: 'none',
                                                    position: 'relative',
                                                    zIndex: 20
                                                }}
                                            >
                                                + Register
                                            </Link>
                                        )}
                                    </div>
                                    <h2 style={{
                                        fontSize: '2.5rem',
                                        color: 'var(--foreground)',
                                        margin: '0.5rem 0'
                                    }}>
                                        {metric.value}
                                    </h2>
                                    <p style={{
                                        fontSize: '0.875rem',
                                        color: metric.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}>
                                        <span style={{ fontWeight: 600 }}>↗</span> {metric.trend}
                                    </p>
                                </div>

                                {/* Decorative Glow */}
                                <div style={{
                                    position: 'absolute',
                                    top: '-50%',
                                    right: '-50%',
                                    width: '100%',
                                    height: '100%',
                                    background: `radial-gradient(circle, ${metric.color} 0%, transparent 70%)`,
                                    opacity: 0.1,
                                    pointerEvents: 'none',
                                    filter: 'blur(40px)'
                                }} />

                                {/* Overlay Link for the whole card EXCEPT internal links */}
                                {metric.link && (
                                    <Link
                                        href={metric.link}
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            zIndex: 10,
                                            textDecoration: 'none'
                                        }}
                                        aria-label={`View ${metric.label}`}
                                    />
                                )}
                            </div>
                        );

                        return <div key={index}>{CardContent}</div>;
                    })}
                </div>
            </main>
        </div>
    );
}
