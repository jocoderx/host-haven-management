'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function toggleRoomStatus(roomNo: string, makeOccupied: boolean) {
    try {
        if (makeOccupied) {
            // Check if room is already occupied
            const existingBooking = await prisma.booking.findFirst({
                where: {
                    roomNo,
                    checkOutTime: null
                }
            });

            if (existingBooking) {
                return { success: false, error: 'Room is already occupied' };
            }

            // Create a placeholder customer for walk-in guests
            const customer = await prisma.customer.create({
                data: {
                    name: 'Walk-in Guest',
                    phone: 'N/A',
                    address: 'Walk-in',
                    bookings: {
                        create: {
                            roomNo,
                            daysOfStay: 1,
                            checkInTime: new Date(),
                        }
                    }
                }
            });

            revalidatePath('/dashboard');
            revalidatePath('/dashboard/rooms');
            return { success: true };
        } else {
            // Mark room as available by setting checkout time and generate invoice
            const activeBooking = await prisma.booking.findFirst({
                where: {
                    roomNo,
                    checkOutTime: null
                }
            });

            if (!activeBooking) {
                return { success: false, error: 'No active booking found for this room' };
            }

            const checkOutTime = new Date();

            // Calculate days of stay (minimum 1)
            const checkInTime = new Date(activeBooking.checkInTime);
            const diffTime = Math.abs(checkOutTime.getTime() - checkInTime.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

            // Start a transaction to ensure both booking update and invoice creation happen together
            await prisma.$transaction(async (tx) => {
                await tx.booking.update({
                    where: { id: activeBooking.id },
                    data: {
                        checkOutTime,
                        daysOfStay: diffDays
                    }
                });

                // Calculate total amount: daysOfStay * basePrice
                const stayAmount = diffDays * activeBooking.basePrice;

                // Check if an invoice already exists
                const existingInvoice = await tx.invoice.findUnique({
                    where: { bookingId: activeBooking.id }
                });

                if (existingInvoice) {
                    // Update existing invoice (it might already have service charges)
                    // We only update the component related to room stay if we want to be precise,
                    // but usually totalAmount should reflect stay + services.
                    // If we assume existingInvoice.totalAmount already includes services,
                    // we need to adjust for the change in daysOfStay.
                    // Old stay amount was activeBooking.daysOfStay * activeBooking.basePrice
                    // New stay amount is stayAmount.
                    const oldStayAmount = activeBooking.daysOfStay * activeBooking.basePrice;
                    const adjustment = stayAmount - oldStayAmount;

                    await tx.invoice.update({
                        where: { id: existingInvoice.id },
                        data: {
                            totalAmount: {
                                increment: adjustment
                            }
                        }
                    });
                } else {
                    // Fallback for legacy bookings without an invoice
                    await tx.invoice.create({
                        data: {
                            bookingId: activeBooking.id,
                            totalAmount: stayAmount,
                            status: 'pending'
                        }
                    });
                }
            });

            revalidatePath('/dashboard');
            revalidatePath('/dashboard/rooms');
            revalidatePath('/dashboard/invoices');
            return { success: true };
        }
    } catch (error) {
        console.error('Error toggling room status:', error);
        return { success: false, error: 'Failed to update room status' };
    }
}

export async function getRoomDetails(roomNo: string) {
    try {
        const booking = await prisma.booking.findFirst({
            where: {
                roomNo,
                checkOutTime: null
            },
            include: {
                customer: true
            }
        });

        return {
            roomNo,
            isAvailable: !booking,
            guestName: booking?.customer.name || null,
            checkInTime: booking?.checkInTime || null,
            daysOfStay: booking?.daysOfStay || null
        };
    } catch (error) {
        console.error('Error fetching room details:', error);
        return null;
    }
}
