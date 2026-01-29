"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getInvoices, markInvoiceAsPaid, exportInvoicesToCSV } from "@/app/actions/invoices";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function InvoicesPage() {
    const [invoices, setInvoices] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadInvoices();
    }, []);

    const loadInvoices = async () => {
        setIsLoading(true);
        const data = await getInvoices();
        setInvoices(data);
        setIsLoading(false);
    };

    const handleMarkAsPaid = async (id: string) => {
        const result = await markInvoiceAsPaid(id);
        if (result.success) {
            loadInvoices();
        }
    };

    const handleExport = async () => {
        const result = await exportInvoicesToCSV();
        if (result.success && result.data) {
            const blob = new Blob([result.data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.setAttribute('hidden', '');
            a.setAttribute('href', url);
            a.setAttribute('download', `invoices_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    };

    const handlePrint = (id: string) => {
        window.print();
    };

    const handleDownloadPDF = async (invoice: any) => {
        const doc = new jsPDF();

        // Load Logo as base64
        const addLogo = () => {
            return new Promise((resolve) => {
                const img = new Image();
                img.src = '/logo.png';
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0);
                    const dataURL = canvas.toDataURL('image/png');
                    resolve(dataURL);
                };
                img.onerror = () => resolve(null);
            });
        };

        const logoData = await addLogo();

        // Header with Logo
        if (logoData) {
            doc.addImage(logoData as string, 'PNG', 85, 10, 40, 40);
        } else {
            // Fallback text logo
            doc.setFontSize(22);
            doc.setTextColor(191, 155, 48); // Gold color
            doc.text("HOST HAVEN", 105, 20, { align: "center" });
        }

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("Premium Stay Management Service", 105, 55, { align: "center" });

        // Invoice Info
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.text(`INVOICE: #${invoice.id.slice(0, 8).toUpperCase()}`, 20, 75);

        doc.setFontSize(10);
        doc.text(`Date: ${new Date(invoice.issuedAt).toLocaleDateString()}`, 150, 75);
        doc.text(`Status: ${invoice.status.toUpperCase()}`, 150, 80);

        // Guest Details
        doc.setFontSize(12);
        doc.text("Billed To:", 20, 95);
        doc.setFontSize(10);
        doc.text(`Name: ${invoice.booking.customer.name}`, 20, 103);
        doc.text(`Room: ${invoice.booking.roomNo}`, 20, 109);
        doc.text(`Days of Stay: ${invoice.booking.daysOfStay}`, 20, 115);

        // Table
        autoTable(doc, {
            startY: 125,
            head: [['Description', 'Base Price', 'Days/Qty', 'Total']],
            body: [
                ['Room Stay Charges', `INR ${invoice.booking.basePrice.toFixed(2)}`, invoice.booking.daysOfStay.toString(), `INR ${(invoice.booking.basePrice * invoice.booking.daysOfStay).toFixed(2)}`],
                ['Additional Services & Taxes', "-", "-", `INR ${(invoice.totalAmount - (invoice.booking.basePrice * invoice.booking.daysOfStay)).toFixed(2)}`]
            ],
            headStyles: { fillColor: [191, 155, 48] },
        });

        // Summary
        const finalY = (doc as any).lastAutoTable.finalY + 10;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(`TOTAL AMOUNT: INR ${invoice.totalAmount.toFixed(2)}`, 190, finalY, { align: "right" });

        // Footer
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(150);
        doc.text("Thank you for choosing Host Haven.", 105, 280, { align: "center" });

        doc.save(`invoice_${invoice.id.slice(0, 8)}.pdf`);
    };

    return (
        <div className="min-h-screen" style={{ padding: '2rem' }}>
            <header className="container" style={{
                marginBottom: '4rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Billing & Invoices</h1>
                    <p style={{ color: 'var(--foreground-muted)' }}>Manage guest bills and payments.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={handleExport} className="btn btn-outline">
                        Export CSV
                    </button>
                    <Link href="/dashboard" className="btn btn-outline">
                        Back to Dashboard
                    </Link>
                </div>
            </header>

            <main className="container">
                {isLoading ? (
                    <div className="flex-center" style={{ minHeight: '300px' }}>
                        <p>Loading invoices...</p>
                    </div>
                ) : invoices.length === 0 ? (
                    <div className="glass-panel flex-center" style={{ padding: '4rem', flexDirection: 'column', gap: '1rem' }}>
                        <span style={{ fontSize: '3rem' }}>📄</span>
                        <p style={{ color: 'var(--foreground-muted)' }}>No invoices found.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                        {invoices.map((invoice) => (
                            <div key={invoice.id} className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '1rem' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                            <h3 style={{ fontSize: '1.25rem' }}>Invoice #{invoice.id.slice(0, 8)}</h3>
                                            <span style={{
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                backgroundColor: invoice.status === 'paid' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(251, 146, 60, 0.2)',
                                                color: invoice.status === 'paid' ? '#34d399' : '#fb923c',
                                                textTransform: 'uppercase'
                                            }}>
                                                {invoice.status}
                                            </span>
                                        </div>
                                        <p style={{ color: 'var(--foreground-muted)', fontSize: '0.9rem' }}>
                                            Guest: <span style={{ color: 'var(--foreground)' }}>{invoice.booking.customer.name}</span>
                                        </p>
                                        <p style={{ color: 'var(--foreground-muted)', fontSize: '0.9rem' }}>
                                            Room: <span style={{ color: 'var(--foreground)' }}>{invoice.booking.roomNo}</span>
                                        </p>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        <h2 style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                                            ₹{invoice.totalAmount.toFixed(2)}
                                        </h2>
                                        <p style={{ color: 'var(--foreground-muted)', fontSize: '0.8rem' }}>
                                            Issued: {new Date(invoice.issuedAt).toLocaleDateString()}
                                        </p>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                            <button
                                                onClick={() => handleDownloadPDF(invoice)}
                                                className="btn btn-outline"
                                                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                                            >
                                                Download PDF
                                            </button>
                                            {invoice.status === 'pending' && (
                                                <button
                                                    onClick={() => handleMarkAsPaid(invoice.id)}
                                                    className="btn btn-primary"
                                                    style={{ padding: '0.5rem 1.5rem', fontSize: '0.8rem' }}
                                                >
                                                    Mark as Paid
                                                </button>
                                            )}
                                        </div>
                                        {invoice.paidAt && (
                                            <p style={{ color: '#34d399', fontSize: '0.8rem', marginTop: '1rem' }}>
                                                Paid on: {new Date(invoice.paidAt).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
