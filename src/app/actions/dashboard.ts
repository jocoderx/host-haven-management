'use server';

import { prisma } from '@/lib/prisma';

export async function getDashboardMetrics() {
    const totalCustomers = await prisma.customer.count();

    const allRooms = ["101", "102", "103", "104", "105", "106", "107", "108", "109", "110", "111", "112"];

    // Find active bookings (where checkOutTime is null)
    const activeBookings = await prisma.booking.findMany({
        where: {
            checkOutTime: null
        },
        include: {
            customer: {
                select: {
                    name: true
                }
            }
        }
    });

    const roomStatusMap = new Map(activeBookings.map(b => [b.roomNo, (b.customer as any).name]));

    const rooms = allRooms.map(roomNo => ({
        roomNo,
        isAvailable: !roomStatusMap.has(roomNo),
        guestName: roomStatusMap.get(roomNo) || null
    }));


    const availableRoomsCount = rooms.filter(r => r.isAvailable).length;

    // Get pending service requests count
    const pendingServiceRequests = await prisma.serviceRequest.count({
        where: { status: 'pending' }
    });

    // Get pending invoices count
    const pendingInvoicesCount = await prisma.invoice.count({
        where: { status: 'pending' }
    });

    // Calculate total revenue from paid invoices
    const paidInvoices = await prisma.invoice.findMany({
        where: { status: 'paid' },
        select: { totalAmount: true }
    });
    const totalRevenue = paidInvoices.reduce((sum: number, inv: { totalAmount: number }) => sum + inv.totalAmount, 0);

    return {
        totalCustomers,
        availableRooms: availableRoomsCount,
        totalRooms: allRooms.length,
        rooms,
        pendingInvoices: pendingInvoicesCount,
        totalRevenue: totalRevenue,
        pendingServiceRequests,
    };
}

