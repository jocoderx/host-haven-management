"use client";

import Link from "next/link";
import { createCustomer } from "@/app/actions/customers";
import { useState, useEffect } from "react";
import { getDashboardMetrics } from "@/app/actions/dashboard";

export default function NewCustomer() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [availableRooms, setAvailableRooms] = useState<string[]>([]);

    const [defaultDate, setDefaultDate] = useState("");
    const [checkoutDate, setCheckoutDate] = useState("");
    const [defaultTime, setDefaultTime] = useState("");
    const [daysOfStay, setDaysOfStay] = useState(1);

    useEffect(() => {
        async function fetchRooms() {
            const data = await getDashboardMetrics();
            const available = data.rooms
                .filter((r: any) => r.isAvailable)
                .map((r: any) => r.roomNo);
            setAvailableRooms(available);
        }
        fetchRooms();

        // Set client-side defaults to avoid hydration mismatch
        const today = new Date().toISOString().split("T")[0];
        setDefaultDate(today);

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split("T")[0];
        setCheckoutDate(tomorrowStr);

        setDefaultTime(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }));
    }, []);

    useEffect(() => {
        if (defaultDate && checkoutDate) {
            const start = new Date(defaultDate);
            const end = new Date(checkoutDate);
            const diffTime = end.getTime() - start.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            setDaysOfStay(diffDays > 0 ? diffDays : 1);
        }
    }, [defaultDate, checkoutDate]);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        try {
            const result = await createCustomer(formData);
            if (result && !result.success) {
                setError(result.error || "Registration failed. Please try again.");
                setIsSubmitting(false);
            }
            // If success, the server action will handle the redirect
        } catch (err: any) {
            // Next.js redirect throws an error, we should NOT catch it and show as error
            if (err.message === 'NEXT_REDIRECT') {
                throw err;
            }
            console.error(err);
            setError("An unexpected error occurred.");
            setIsSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen" style={{ padding: "2rem" }}>
            <header className="container" style={{ marginBottom: "3rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <Link
                        href="/dashboard/customers"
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
                    <h1 style={{ fontSize: "2rem" }}>New Guest Registration</h1>
                </div>
            </header>

            <main className="container" style={{ maxWidth: "800px", margin: "0 auto" }}>
                {error && (
                    <div style={{
                        padding: '1rem',
                        backgroundColor: 'rgba(244, 63, 94, 0.1)',
                        border: '1px solid #f43f5e',
                        borderRadius: '0.5rem',
                        color: '#f43f5e',
                        marginBottom: '2rem',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="glass-panel animate-fade-in"
                    style={{ padding: "2.5rem", display: "grid", gap: "2rem" }}
                >
                    {/* Section 1: Personal Details */}
                    <div>
                        <h3 style={{ marginBottom: "1.5rem", color: "var(--primary)", fontSize: "1.25rem" }}>
                            Personal Details
                        </h3>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Registration Date
                                </label>
                                <input
                                    type="date"
                                    name="date"
                                    value={defaultDate}
                                    onChange={(e) => setDefaultDate(e.target.value)}
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Full Name of Guest(s)
                                </label>
                                <input
                                    type="text"
                                    name="fullName"
                                    placeholder="Enter full names"
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Contact Number
                                </label>
                                <input
                                    type="text"
                                    name="contactNumber"
                                    placeholder="e.g. +91 9876543210"
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Email Address (Optional)
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="guest@example.com"
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                />
                            </div>

                            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Full Address / Aadhaar Card Details
                                </label>
                                <textarea
                                    name="addressproof"
                                    rows={3}
                                    placeholder="Enter permanent address or Aadhaar ID"
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                        fontFamily: "inherit",
                                        resize: "none"
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    <div style={{ height: "1px", background: "var(--border)" }}></div>

                    {/* Section 2: Stay Details */}
                    <div>
                        <h3 style={{ marginBottom: "1.5rem", color: "var(--secondary)", fontSize: "1.25rem" }}>
                            Stay Information
                        </h3>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Room No.
                                </label>
                                <select
                                    name="roomNo"
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                >
                                    <option value="">Select Room</option>
                                    {availableRooms.length > 0 ? (
                                        availableRooms.map(room => (
                                            <option key={room} value={room}>Room {room}</option>
                                        ))
                                    ) : (
                                        <option disabled>No rooms available</option>
                                    )}
                                </select>
                            </div>

                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Planned Check-out Date
                                </label>
                                <input
                                    type="date"
                                    name="checkoutDate"
                                    value={checkoutDate}
                                    onChange={(e) => setCheckoutDate(e.target.value)}
                                    required
                                    min={defaultDate}
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    No. of Days
                                </label>
                                <input
                                    type="number"
                                    name="daysOfStay"
                                    min="1"
                                    value={daysOfStay}
                                    onChange={(e) => setDaysOfStay(parseInt(e.target.value) || 1)}
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Check-in Time
                                </label>
                                <input
                                    type="time"
                                    name="checkInTime"
                                    value={defaultTime}
                                    onChange={(e) => setDefaultTime(e.target.value)}
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
                                    Check-out Time (Est. - Optional)
                                </label>
                                <input
                                    type="time"
                                    name="checkOutTime"
                                    style={{
                                        width: "100%",
                                        padding: "0.75rem",
                                        borderRadius: "0.5rem",
                                        border: "1px solid var(--border)",
                                        backgroundColor: "var(--background)",
                                        color: "var(--foreground)",
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    <div style={{ height: "1px", background: "var(--border)" }}></div>

                    <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                        <button
                            type="submit"
                            disabled={isSubmitting || availableRooms.length === 0}
                            className="btn btn-primary"
                            style={{ flex: 1, padding: "1rem" }}
                        >
                            {isSubmitting ? "Registering..." : (availableRooms.length === 0 ? "No Rooms Available" : "Register Guest")}
                        </button>
                        <Link
                            href="/dashboard/customers"
                            className="btn btn-outline flex-center"
                            style={{ padding: "0 2rem", textDecoration: 'none' }}
                        >
                            Cancel
                        </Link>
                    </div>

                </form>
            </main>
        </div>
    );
}
