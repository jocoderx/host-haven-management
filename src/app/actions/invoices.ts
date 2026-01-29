'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getInvoices() {
    try {
        const invoices = await prisma.invoice.findMany({
            include: {
                booking: {
                    include: {
                        customer: true
                    }
                }
            },
            orderBy: {
                issuedAt: 'desc'
            }
        });

        return invoices;
    } catch (error) {
        console.error('Error fetching invoices:', error);
        return [];
    }
}

export async function markInvoiceAsPaid(invoiceId: string) {
    try {
        await prisma.invoice.update({
            where: { id: invoiceId },
            data: {
                status: 'paid',
                paidAt: new Date()
            }
        });

        revalidatePath('/dashboard');
        revalidatePath('/dashboard/invoices');
        return { success: true };
    } catch (error) {
        console.error('Error marking invoice as paid:', error);
        return { success: false, error: 'Failed to update invoice' };
    }
}

export async function exportInvoicesToCSV() {
    try {
        const invoices = await prisma.invoice.findMany({
            include: {
                booking: {
                    include: {
                        customer: true
                    }
                }
            }
        });

        const headers = ["Invoice ID", "Guest Name", "Room", "Amount", "Status", "Issued At", "Paid At"];
        const rows = invoices.map(inv => [
            inv.id,
            inv.booking.customer.name,
            inv.booking.roomNo,
            inv.totalAmount.toString(),
            inv.status,
            inv.issuedAt.toISOString(),
            inv.paidAt ? inv.paidAt.toISOString() : "N/A"
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        return { success: true, data: csvContent };
    } catch (error) {
        console.error('Error exporting invoices:', error);
        return { success: false, error: 'Failed to export data' };
    }
}
