"use client";

import { useState } from "react";
import { createServiceRequest } from "@/app/actions/service-requests";
import FoodMenu from "./FoodMenu";

interface GuestServiceFormProps {
    roomNo: string;
}

const CATEGORIES = [
    { id: "Dining", label: "Dining", icon: "🍽️", description: "Food & Beverages" },
    { id: "Housekeeping", label: "Housekeeping", icon: "🧹", description: "Cleaning, towels, bedsheets" },
    { id: "Maintenance", label: "Maintenance", icon: "🔧", description: "AC, plumbing, electricity" },
    { id: "Amenities", label: "Amenities", icon: "🧻", description: "Toiletries, water, coffee" },
];

export default function GuestServiceForm({ roomNo }: GuestServiceFormProps) {
    const [selectedCategory, setSelectedCategory] = useState("Dining");
    const [priority, setPriority] = useState("normal");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // Food state
    const [foodOrderSummary, setFoodOrderSummary] = useState("");
    const [foodTotalPrice, setFoodTotalPrice] = useState(0);

    const handleFoodOrderChange = (summary: string, total: number) => {
        setFoodOrderSummary(summary);
        setFoodTotalPrice(total);
    };

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (selectedCategory === "Dining" && !foodOrderSummary) {
            alert("Please select at least one item to order.");
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData(e.currentTarget);

        // Custom handling for Dining
        if (selectedCategory === "Dining") {
            const finalDescription = `[ORDER] ${foodOrderSummary} | Total: ₹${foodTotalPrice}`;
            formData.set('description', finalDescription);
            formData.set('priority', 'high'); // Food orders are high priority
        }

        try {
            const result = await createServiceRequest(formData);
            if (result.success) {
                setIsSuccess(true);
            } else {
                alert(result.error || "Something went wrong. Please try again.");
            }
        } catch (error) {
            console.error("Submission failed", error);
        } finally {
            setIsSubmitting(false);
        }
    }

    if (isSuccess) {
        return (
            <div className="text-center space-y-6 animate-fade-in py-10" style={{ textAlign: 'center' }}>
                <div style={{ marginBottom: '1.5rem' }}>
                    <img
                        src="/logo-transparent-svg.svg"
                        alt="Host Haven Logo"
                        style={{
                            width: '160px',
                            height: 'auto',
                            margin: '0 auto',
                            display: 'block',
                            opacity: 0.8
                        }}
                    />
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }} className="text-primary-gradient">
                    {selectedCategory === "Dining" ? "Order Placed!" : "Request Received!"}
                </h2>
                <p style={{ color: 'var(--foreground-muted)', maxWidth: '280px', margin: '0 auto', fontSize: '0.9rem' }}>
                    {selectedCategory === "Dining"
                        ? `Your order for ₹${foodTotalPrice} is being prepared. It will be delivered to Room ${roomNo} shortly.`
                        : `Our team has been notified. We will attend to Room ${roomNo} shortly.`}
                </p>
                <button
                    onClick={() => {
                        setIsSuccess(false);
                        setFoodOrderSummary("");
                        setFoodTotalPrice(0);
                    }}
                    className="btn btn-outline"
                    style={{ marginTop: '2rem' }}
                >
                    Send Another Request
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }} className="animate-fade-in">
            <input type="hidden" name="roomNo" value={roomNo} />
            <input type="hidden" name="requestType" value={selectedCategory} />

            {/* Category Selection */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--foreground-muted)' }}>
                    What can we help you with?
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {CATEGORIES.map((cat) => (
                        <div
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            style={{
                                padding: '1.25rem',
                                borderRadius: '1rem',
                                border: '1px solid',
                                borderColor: selectedCategory === cat.id ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                backgroundColor: selectedCategory === cat.id ? 'rgba(251, 191, 36, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                textAlign: 'center',
                                gap: '0.5rem',
                                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                cursor: 'pointer',
                                boxShadow: selectedCategory === cat.id ? '0 8px 24px -8px rgba(251, 191, 36, 0.3)' : 'none',
                                transform: selectedCategory === cat.id ? 'translateY(-2px)' : 'none'
                            }}
                        >
                            <span style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>{cat.icon}</span>
                            <span style={{
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                color: selectedCategory === cat.id ? 'var(--primary)' : 'var(--foreground)'
                            }}>
                                {cat.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Conditional Content based on category */}
            {selectedCategory === "Dining" ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--foreground-muted)' }}>
                        Select Menu Items
                    </label>
                    <FoodMenu onOrderChange={handleFoodOrderChange} />
                </div>
            ) : (
                <>
                    {/* Description */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--foreground-muted)' }}>
                            Additional Details
                        </label>
                        <textarea
                            name="description"
                            required
                            rows={4}
                            placeholder="Tell us more about your request..."
                            style={{
                                width: '100%',
                                backgroundColor: 'rgba(15, 23, 42, 0.6)',
                                border: '1px solid var(--border)',
                                borderRadius: '0.75rem',
                                padding: '1rem',
                                color: 'var(--foreground)',
                                fontFamily: 'inherit',
                                outline: 'none',
                                transition: 'border-color 0.2s',
                                resize: 'none'
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                        ></textarea>
                    </div>

                    {/* Priority Selector */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--foreground-muted)' }}>
                            Priority Level
                        </label>
                        <div style={{
                            display: 'flex',
                            backgroundColor: 'rgba(15, 23, 42, 0.6)',
                            padding: '4px',
                            borderRadius: '0.75rem',
                            border: '1px solid var(--border)'
                        }}>
                            {['low', 'normal', 'high'].map((p) => (
                                <label key={p} style={{ flex: 1, position: 'relative' }}>
                                    <input
                                        type="radio"
                                        name="priority"
                                        value={p}
                                        checked={priority === p}
                                        onChange={() => setPriority(p)}
                                        style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                                    />
                                    <div style={{
                                        textAlign: 'center',
                                        padding: '0.6rem 0',
                                        borderRadius: '0.5rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        fontSize: '0.85rem',
                                        fontWeight: 700,
                                        textTransform: 'capitalize',
                                        backgroundColor: priority === p ? 'var(--surface-hover)' : 'transparent',
                                        color: priority === p ? 'var(--primary)' : 'var(--foreground-muted)',
                                        boxShadow: priority === p ? 'inset 0 0 0 1px rgba(251,191,36,0.1)' : 'none'
                                    }}>
                                        {p}
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                </>
            )}

            <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary"
                style={{
                    width: '100%',
                    padding: '1.25rem',
                    fontSize: '1.1rem',
                    boxShadow: '0 10px 20px -10px rgba(251, 191, 36, 0.4)'
                }}
            >
                {isSubmitting ? "Processing..." : (selectedCategory === "Dining" ? "Place Order" : "Submit Request")}
            </button>

            <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--foreground-muted)', opacity: 0.5 }}>
                Host Haven Premium Guest Experience
            </p>
        </form>
    );
}
