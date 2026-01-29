import Link from "next/link";
import { getCustomers, CustomerWithBookings } from "@/app/actions/customers";
export const dynamic = "force-dynamic";

export default async function Customers() {
    const customers: CustomerWithBookings[] = await getCustomers();

    return (
        <div className="min-h-screen" style={{ padding: '2rem' }}>
            <header className="container" style={{
                marginBottom: '4rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <Link href="/dashboard" style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '2rem',
                            height: '2rem',
                            borderRadius: '50%',
                            backgroundColor: 'var(--surface)',
                            color: 'var(--foreground-muted)'
                        }}>
                            ←
                        </Link>
                        <h1 style={{ fontSize: '2rem' }}>Customers</h1>
                    </div>
                    <p style={{ color: 'var(--foreground-muted)' }}>Manage your guest house guests.</p>
                </div>
                <Link href="/dashboard/customers/new" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                    <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>+</span> Add New Customer
                </Link>
            </header>

            <main className="container">
                {customers.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                        <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>👥</span>
                        <p style={{ color: 'var(--foreground-muted)', fontSize: '1.1rem' }}>No customers registered yet.</p>
                        <Link href="/dashboard/customers/new" className="text-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
                            Register your first guest
                        </Link>
                    </div>
                ) : (
                    <div className="glass-panel" style={{ overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: 'rgba(255,255,255,0.03)', textAlign: 'left' }}>
                                        <th style={{ padding: '1.25rem 1.5rem', color: 'var(--foreground-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Guest Info</th>
                                        <th style={{ padding: '1.25rem 1.5rem', color: 'var(--foreground-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact</th>
                                        <th style={{ padding: '1.25rem 1.5rem', color: 'var(--foreground-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Address / ID Proof</th>
                                        <th style={{ padding: '1.25rem 1.5rem', color: 'var(--foreground-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Latest Stay</th>
                                        <th style={{ padding: '1.25rem 1.5rem', color: 'var(--foreground-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Joined</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {customers.map((customer) => (
                                        <tr key={customer.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                                            <td style={{ padding: '1.25rem 1.5rem' }}>
                                                <div style={{ fontWeight: 600, color: 'var(--foreground)', marginBottom: '0.25rem' }}>{customer.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--foreground-muted)' }}>{customer.email || 'No email provided'}</div>
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.9rem' }}>
                                                {customer.phone}
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', color: 'var(--foreground-muted)', maxWidth: '250px' }}>
                                                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={customer.address}>
                                                    {customer.address}
                                                </div>
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem' }}>
                                                {customer.bookings && customer.bookings.length > 0 ? (
                                                    <span style={{
                                                        backgroundColor: 'rgba(251, 191, 36, 0.1)',
                                                        color: 'var(--primary)',
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '1rem',
                                                        fontSize: '0.8rem',
                                                        fontWeight: 600
                                                    }}>
                                                        Room {customer.bookings[0].roomNo}
                                                    </span>
                                                ) : (
                                                    <span style={{ color: 'var(--foreground-muted)', fontSize: '0.8rem' }}>No bookings</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', color: 'var(--foreground-muted)' }}>
                                                {new Date(customer.createdAt).toLocaleDateString(undefined, {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
