'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getServiceRequests(statusFilter?: string) {
    try {
        const where = statusFilter && statusFilter !== 'all'
            ? { status: statusFilter }
            : {};

        const requests = await prisma.serviceRequest.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });

        return requests;
    } catch (error) {
        console.error('Error fetching service requests:', error);
        return [];
    }
}

export async function createServiceRequest(formData: FormData) {
    const roomNo = formData.get('roomNo') as string;
    const requestType = formData.get('requestType') as string;
    const description = formData.get('description') as string;
    const priority = formData.get('priority') as string || 'normal';

    if (!roomNo || !requestType || !description) {
        return { success: false, error: 'Missing required fields' };
    }

    try {
        await prisma.serviceRequest.create({
            data: {
                roomNo,
                requestType,
                description,
                priority,
                status: 'pending'
            }
        });

        revalidatePath('/dashboard');
        revalidatePath('/dashboard/service-requests');
        return { success: true };
    } catch (error) {
        console.error('Error creating service request:', error);
        return { success: false, error: 'Failed to create service request' };
    }
}

export async function updateServiceRequestStatus(id: string, newStatus: string) {
    try {
        const request = await prisma.serviceRequest.update({
            where: { id },
            data: { status: newStatus }
        });

        // Automated Billing Logic: If completed and is a Food Order / Dining
        if (newStatus === 'completed' && (request.requestType === 'Dining' || request.description.includes('[ORDER]'))) {
            console.log(`[Billing] Processing billing for Room ${request.roomNo}. Description: ${request.description}`);

            // 1. Extract price from description: "[ORDER] ... | Total: ₹{price}"
            const priceMatch = request.description.match(/Total:\s*₹(\d+)/);
            const price = priceMatch ? parseFloat(priceMatch[1]) : 0;
            console.log(`[Billing] Extracted price: ${price}`);

            if (price > 0) {
                // 2. Find the most recent active booking for this room
                let booking = await prisma.booking.findFirst({
                    where: {
                        roomNo: request.roomNo,
                        checkOutTime: null // Prioritize active guests
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                });

                // 3. If no active booking, find any recent booking as fallback
                if (!booking) {
                    booking = await prisma.booking.findFirst({
                        where: { roomNo: request.roomNo },
                        orderBy: { createdAt: 'desc' }
                    });
                }

                // 4. If STILL no booking (e.g., dining areas/room with no history), create a "Dining Only" Guest/Booking
                if (!booking) {
                    console.log(`[Billing] NO ANY BOOKING FOUND for Room ${request.roomNo}. Creating standalone dining booking.`);
                    const diner = await prisma.customer.create({
                        data: {
                            name: `Dining Guest (Room ${request.roomNo})`,
                            phone: 'N/A',
                            address: 'Walk-in Diner',
                            bookings: {
                                create: {
                                    roomNo: request.roomNo,
                                    daysOfStay: 1,
                                    basePrice: 0, // No room charge
                                    checkOutTime: new Date() // Close it immediately
                                }
                            }
                        },
                        include: { bookings: true }
                    });
                    booking = diner.bookings[0];
                }

                if (booking) {
                    console.log(`[Billing] Finalizing billing for booking: ${booking.id}`);
                    // 5. Find or Create Invoice for this booking
                    const invoice = await prisma.invoice.findUnique({
                        where: { bookingId: booking.id }
                    });

                    if (invoice) {
                        console.log(`[Billing] Updating existing invoice: ${invoice.id}`);
                        await prisma.invoice.update({
                            where: { id: invoice.id },
                            data: {
                                totalAmount: {
                                    increment: price
                                }
                            }
                        });
                    } else {
                        console.log(`[Billing] Creating new invoice for booking: ${booking.id}`);
                        // For dining only, basePrice is 0, so amount is just the food price
                        const baseAmount = booking.basePrice * booking.daysOfStay;
                        await prisma.invoice.create({
                            data: {
                                bookingId: booking.id,
                                totalAmount: baseAmount + price,
                                status: 'pending'
                            }
                        });
                    }
                }
            } else {
                console.log(`[Billing] Price is 0 or not found`);
            }
        }

        revalidatePath('/dashboard');
        revalidatePath('/dashboard/service-requests');
        revalidatePath('/dashboard/invoices');
        return { success: true };
    } catch (error) {
        console.error('Error updating service request:', error);
        return { success: false, error: 'Failed to update status' };
    }
}

export async function getServiceRequestStats() {
    try {
        const pending = await prisma.serviceRequest.count({
            where: { status: 'pending' }
        });

        const inProgress = await prisma.serviceRequest.count({
            where: { status: 'in-progress' }
        });

        const completed = await prisma.serviceRequest.count({
            where: { status: 'completed' }
        });

        return { pending, inProgress, completed };
    } catch (error) {
        console.error('Error fetching service request stats:', error);
        return { pending: 0, inProgress: 0, completed: 0 };
    }
}
