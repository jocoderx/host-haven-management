import LoginForm from "@/components/LoginForm";
import Link from "next/link";

export default function LoginPage() {
    return (
        <div className="min-h-screen flex-center" style={{ flexDirection: "column", padding: "2rem" }}>
            {/* Brand Header */}
            <Link href="/" style={{ position: "absolute", top: "2rem", left: "2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ fontSize: "1.25rem", fontWeight: 700 }}>
                    Host<span style={{ color: "var(--primary)" }}>Haven</span>
                </div>
            </Link>

            <div className="animate-fade-in" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                <LoginForm />
            </div>

            <div style={{ marginTop: "2rem", color: "var(--foreground-muted)", fontSize: "0.875rem" }}>
                © 2026 HostHaven Management. All rights reserved.
            </div>
        </div>
    );
}
