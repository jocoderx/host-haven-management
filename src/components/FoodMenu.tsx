"use client";

import { useState } from "react";

export interface MenuItem {
    id: string;
    name: string;
    price: number;
    description: string;
    icon: string;
}

export const MENU_DATA: { category: string; items: MenuItem[] }[] = [
    {
        category: "Breakfast",
        items: [
            { id: "b1", name: "Masala Omelette", price: 180, description: "Spicy 3-egg omelette with toast", icon: "🍳" },
            { id: "b2", name: "Fluffy Pancakes", price: 220, description: "With maple syrup and berries", icon: "🥞" },
            { id: "b3", name: "Poha", price: 120, description: "Traditional flattened rice with nuts", icon: "🥣" },
        ]
    },
    {
        category: "Main Course",
        items: [
            { id: "m1", name: "Paneer Butter Masala", price: 350, description: "Cottage cheese in rich gravy", icon: "🍲" },
            { id: "m2", name: "Grilled Chicken Steak", price: 450, description: "With mashed potatoes and veg", icon: "🍗" },
            { id: "m3", name: "Veg Hakka Noodles", price: 280, description: "Stir-fried noodles with veggies", icon: "🍜" },
        ]
    },
    {
        category: "Beverages",
        items: [
            { id: "v1", name: "Fresh Watermelon Juice", price: 120, description: "Chilled and refreshing", icon: "🍉" },
            { id: "v2", name: "Premium Cappuccino", price: 150, description: "Freshly brewed coffee", icon: "☕" },
            { id: "v3", name: "Masala Tea", price: 80, description: "Aromatic Indian chai", icon: "☕" },
        ]
    }
];

interface FoodMenuProps {
    onOrderChange: (orderSummary: string, total: number) => void;
}

export default function FoodMenu({ onOrderChange }: FoodMenuProps) {
    const [cart, setCart] = useState<{ [key: string]: number }>({});

    const updateQuantity = (id: string, delta: number) => {
        const newCart = { ...cart };
        const currentQty = newCart[id] || 0;
        const newQty = Math.max(0, currentQty + delta);

        if (newQty === 0) {
            delete newCart[id];
        } else {
            newCart[id] = newQty;
        }

        setCart(newCart);

        // Generate summary
        let summaryParts: string[] = [];
        let total = 0;

        MENU_DATA.forEach(cat => {
            cat.items.forEach(item => {
                if (newCart[item.id]) {
                    summaryParts.push(`${item.name} x ${newCart[item.id]}`);
                    total += item.price * newCart[item.id];
                }
            });
        });

        onOrderChange(summaryParts.join(", "), total);
    };

    const totalAmount = MENU_DATA.reduce((acc, cat) => {
        return acc + cat.items.reduce((itemAcc, item) => {
            return itemAcc + (cart[item.id] || 0) * item.price;
        }, 0);
    }, 0);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {MENU_DATA.map((section) => (
                <div key={section.category}>
                    <h3 style={{
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        color: 'var(--primary)',
                        marginBottom: '1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                    }}>
                        {section.category}
                    </h3>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {section.items.map((item) => (
                            <div
                                key={item.id}
                                style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                    borderRadius: '1rem',
                                    padding: '1rem',
                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '1rem'
                                }}
                            >
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <span style={{ fontSize: '2rem' }}>{item.icon}</span>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{item.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--foreground-muted)' }}>{item.description}</div>
                                        <div style={{ fontWeight: 700, color: 'var(--primary)', marginTop: '0.25rem' }}>₹{item.price}</div>
                                    </div>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    backgroundColor: 'rgba(15, 23, 42, 0.4)',
                                    padding: '0.25rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid var(--border)'
                                }}>
                                    <button
                                        type="button"
                                        onClick={() => updateQuantity(item.id, -1)}
                                        style={{
                                            width: '28px',
                                            height: '28px',
                                            borderRadius: '4px',
                                            border: 'none',
                                            backgroundColor: 'rgba(255,255,255,0.05)',
                                            color: 'var(--foreground)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 700
                                        }}
                                    >
                                        -
                                    </button>
                                    <span style={{ fontWeight: 700, minWidth: '1.5rem', textAlign: 'center' }}>
                                        {cart[item.id] || 0}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => updateQuantity(item.id, 1)}
                                        style={{
                                            width: '28px',
                                            height: '28px',
                                            borderRadius: '4px',
                                            border: 'none',
                                            backgroundColor: 'var(--primary)',
                                            color: 'black',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 700
                                        }}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            {totalAmount > 0 && (
                <div className="glass-panel" style={{
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    border: '1px solid var(--primary)',
                    backgroundColor: 'rgba(251, 191, 36, 0.05)',
                    position: 'sticky',
                    bottom: '0',
                    zIndex: 10
                }}>
                    <span style={{ fontWeight: 600 }}>Order Total</span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>₹{totalAmount}</span>
                </div>
            )}
        </div>
    );
}
