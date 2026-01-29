"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
    getServiceRequests,
    createServiceRequest,
    updateServiceRequestStatus,
    getServiceRequestStats
} from "@/app/actions/service-requests";

interface ServiceRequest {
    id: string;
    roomNo: string;
    requestType: string;
    description: string;
    status: string;
    priority: string;
    createdAt: Date;
}

export default function ServiceRequestsPage() {
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [stats, setStats] = useState({ pending: 0, inProgress: 0, completed: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        loadData();
    }, [filter]);

    async function loadData() {
        setIsLoading(true);
        try {
            const [fetchedRequests, fetchedStats] = await Promise.all([
                getServiceRequests(filter),
                getServiceRequestStats()
            ]);
            setRequests(fetchedRequests as any);
            setStats(fetchedStats);
        } catch (error) {
            console.error("Failed to load service requests", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleStatusUpdate(id: string, newStatus: string) {
        try {
            await updateServiceRequestStatus(id, newStatus);
            await loadData();
        } catch (error) {
            console.error("Failed to update status", error);
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending": return "#fbbf24";
            case "in-progress": return "#6366f1";
            case "completed": return "var(--secondary)";
            default: return "var(--foreground-muted)";
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "high": return "#f43f5e";
            case "normal": return "#fbbf24";
            case "low": return "var(--secondary)";
            default: return "var(--foreground-muted)";
        }
    };

    return (
        <div className="min-h-screen" style={{ padding: "2rem" }}>
            <header className="container" style={{ marginBottom: "3rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <Link
                            href="/dashboard"
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: "2.5rem",
                                height: "2.5rem",
                                borderRadius: "50%",
                                backgroundColor: "var(--surface)",
                                color: "var(--foreground-muted)",
                                transition: "background 0.2s",
                            }}
                        >
                            ←
                        </Link>
                        <div>
                            <h1 style={{ fontSize: "2rem" }}>Service Requests</h1>
                            <p style={{ color: "var(--foreground-muted)", fontSize: "0.9rem" }}>
                                {stats.pending} pending requests requiring attention
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container">
                {/* Stats Bar */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '2rem'
                }}>
                    {[
                        { label: "Pending", count: stats.pending, color: "#fbbf24" },
                        { label: "In Progress", count: stats.inProgress, color: "#6366f1" },
                        { label: "Completed", count: stats.completed, color: "var(--secondary)" }
                    ].map((stat, i) => (
                        <div key={i} className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
                            <p style={{ color: 'var(--foreground-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{stat.label}</p>
                            <h3 style={{ fontSize: '2rem', color: stat.color }}>{stat.count}</h3>
                        </div>
                    ))}
                </div>

                {/* Filters */}
                <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
                    {["all", "pending", "in-progress", "completed"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '20px',
                                fontSize: '0.85rem',
                                backgroundColor: filter === f ? 'var(--primary)' : 'var(--surface)',
                                color: filter === f ? 'var(--primary-foreground)' : 'var(--foreground)',
                                textTransform: 'capitalize',
                                transition: 'all 0.2s'
                            }}
                        >
                            {f.replace("-", " ")}
                        </button>
                    ))}
                </div>

                {/* Requests List */}
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    {isLoading ? (
                        <p style={{ textAlign: 'center', color: 'var(--foreground-muted)' }}>Loading requests...</p>
                    ) : requests.length === 0 ? (
                        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', color: 'var(--foreground-muted)' }}>
                            No service requests found.
                        </div>
                    ) : (
                        requests.map((request) => {
                            const isBilled = request.status === "completed" && (request.requestType === "Dining" || request.description.includes("[ORDER]"));

                            return (
                                <div key={request.id} className="glass-panel animate-fade-in" style={{ padding: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                                <span style={{
                                                    fontSize: '1.25rem',
                                                    fontWeight: 700,
                                                    color: 'var(--primary)'
                                                }}>
                                                    Room {request.roomNo}
                                                </span>
                                                <span style={{
                                                    fontSize: '0.75rem',
                                                    padding: '0.2rem 0.6rem',
                                                    borderRadius: '4px',
                                                    backgroundColor: 'rgba(255,255,255,0.05)',
                                                    color: 'var(--foreground-muted)',
                                                    textTransform: 'uppercase'
                                                }}>
                                                    {request.requestType}
                                                </span>
                                                <span style={{
                                                    fontSize: '0.7rem',
                                                    fontWeight: 600,
                                                    color: getPriorityColor(request.priority),
                                                    textTransform: 'uppercase'
                                                }}>
                                                    {request.priority} Priority
                                                </span>
                                                {isBilled && (
                                                    <span style={{
                                                        fontSize: '0.7rem',
                                                        fontWeight: 700,
                                                        color: '#fcd34d',
                                                        backgroundColor: 'rgba(251, 191, 36, 0.1)',
                                                        padding: '0.2rem 0.6rem',
                                                        borderRadius: '20px',
                                                        border: '1px solid rgba(251, 191, 36, 0.3)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.25rem'
                                                    }}>
                                                        💰 Billed
                                                    </span>
                                                )}
                                            </div>
                                            <p style={{ color: 'var(--foreground)', fontSize: '1rem' }}>{request.description}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{
                                                display: 'inline-block',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                backgroundColor: `${getStatusColor(request.status)}20`,
                                                color: getStatusColor(request.status),
                                                marginBottom: '1rem',
                                                textTransform: 'uppercase'
                                            }}>
                                                {request.status.replace("-", " ")}
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                {request.status === "pending" && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(request.id, "in-progress")}
                                                        className="btn btn-outline"
                                                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                                                    >
                                                        Start Work
                                                    </button>
                                                )}
                                                {request.status === "in-progress" && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(request.id, "completed")}
                                                        className="btn btn-outline"
                                                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                                    >
                                                        Mark Done
                                                    </button>
                                                )}
                                                {isBilled && (
                                                    <Link
                                                        href="/dashboard/invoices"
                                                        className="btn btn-outline"
                                                        style={{
                                                            padding: '0.4rem 0.8rem',
                                                            fontSize: '0.75rem',
                                                            textDecoration: 'none',
                                                            borderColor: 'var(--primary)',
                                                            color: 'var(--primary)'
                                                        }}
                                                    >
                                                        View Invoice
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--foreground-muted)' }}>
                                        Requested on {new Date(request.createdAt).toLocaleString()}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </main>
        </div>
    );
}
