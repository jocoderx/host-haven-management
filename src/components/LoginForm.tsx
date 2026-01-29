"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate login
        setTimeout(() => {
            setIsLoading(false);
            router.push("/dashboard");
        }, 1500);
    };

    return (
        <div className="glass-panel" style={{ padding: "2.5rem", width: "100%", maxWidth: "400px", margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <h2 style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }} className="text-primary-gradient">Welcome Back</h2>
                <p style={{ color: "var(--foreground-muted)" }}>Sign in to manage your haven</p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    <label htmlFor="email" style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground-muted)" }}>Email Address</label>
                    <input
                        id="email"
                        type="email"
                        placeholder="hello@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "0.75rem 1rem",
                            borderRadius: "var(--radius)",
                            backgroundColor: "rgba(255, 255, 255, 0.05)",
                            border: "1px solid var(--border)",
                            color: "var(--foreground)",
                            outline: "none",
                            transition: "border-color 0.2s",
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = "var(--primary)"}
                        onBlur={(e) => e.currentTarget.style.borderColor = "var(--border)"}
                    />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <label htmlFor="password" style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground-muted)" }}>Password</label>
                        <Link href="#" style={{ fontSize: "0.75rem", color: "var(--primary)" }}>Forgot password?</Link>
                    </div>
                    <input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "0.75rem 1rem",
                            borderRadius: "var(--radius)",
                            backgroundColor: "rgba(255, 255, 255, 0.05)",
                            border: "1px solid var(--border)",
                            color: "var(--foreground)",
                            outline: "none",
                            transition: "border-color 0.2s",
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = "var(--primary)"}
                        onBlur={(e) => e.currentTarget.style.borderColor = "var(--border)"}
                    />
                </div>

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading}
                    style={{ width: "100%", marginTop: "0.5rem" }}
                >
                    {isLoading ? (
                        <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            Signing In...
                        </span>
                    ) : (
                        "Sign In"
                    )}
                </button>

                <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--foreground-muted)", marginTop: "1rem" }}>
                    Don't have an account?{" "}
                    <Link href="/signup" style={{ color: "var(--primary)", fontWeight: 600 }}>Create one</Link>
                </p>
            </form>
        </div>
    );
}
