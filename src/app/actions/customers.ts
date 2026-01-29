'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Prisma } from '@prisma/client';

export type CustomerWithBookings = Prisma.CustomerGetPayload<{
    include: {
        bookings: {
            take: 1
        }
    }
}>;

export async function createCustomer(formData: FormData) {
    // Customer Details
    const fullName = formData.get('fullName') as string;
    const email = formData.get('email') as string;
    const contactNumber = formData.get('contactNumber') as string;
    const addressDetails = formData.get('addressproof') as string;

    // Booking Details
    const roomNo = formData.get('roomNo') as string;
    const daysOfStay = parseInt(formData.get('daysOfStay') as string || '0');
    const dateStr = formData.get('date') as string; // Check-in Date YYYY-MM-DD
    const checkOutDateStr = formData.get('checkoutDate') as string; // Check-out Date YYYY-MM-DD
    const checkInTimeStr = formData.get('checkInTime') as string; // HH:mm
    const checkOutTimeStr = formData.get('checkOutTime') as string; // HH:mm

    // Validation
    if (!fullName || !contactNumber || !addressDetails || !roomNo || !daysOfStay || !dateStr || !checkInTimeStr) {
        return { success: false, error: 'Missing required fields' };
    }

    try {
        // Consolidate date and time
        const checkInDateTime = new Date(`${dateStr}T${checkInTimeStr}`);

        // Validate Date
        if (isNaN(checkInDateTime.getTime())) {
            return { success: false, error: 'Invalid Check-in Date or Time' };
        }

        let checkOutDateTime = null;
        if (checkOutDateStr && checkOutTimeStr) {
            checkOutDateTime = new Date(`${checkOutDateStr}T${checkOutTimeStr}`);
        } else if (checkOutDateStr) {
            checkOutDateTime = new Date(`${checkOutDateStr}T11:00`); // Default checkout time 11 AM
        }

        if (checkOutDateTime && isNaN(checkOutDateTime.getTime())) {
            return { success: false, error: 'Invalid Check-out Date or Time' };
        }

        // Check for existing customer by email (if provided) or phone
        let customer = null;
        if (email) {
            customer = await prisma.customer.findUnique({
                where: { email }
            });
        }

        // Fallback to searching by phone if not found by email
        if (!customer) {
            customer = await prisma.customer.findFirst({
                where: { phone: contactNumber }
            });
        }

        if (customer) {
            // Add booking to existing customer
            const newBooking = await prisma.booking.create({
                data: {
                    roomNo,
                    daysOfStay,
                    checkInTime: checkInDateTime,
                    checkOutTime: checkOutDateTime,
                    customerId: customer.id
                }
            });

            // Create initial invoice
            await prisma.invoice.create({
                data: {
                    bookingId: newBooking.id,
                    totalAmount: daysOfStay * newBooking.basePrice,
                    status: 'pending'
                }
            });
        } else {
            // Create new Customer and Booking
            const newCustomer = await prisma.customer.create({
                data: {
                    name: fullName,
                    email: email || null,
                    phone: contactNumber,
                    address: addressDetails,
                    bookings: {
                        create: {
                            roomNo,
                            daysOfStay,
                            checkInTime: checkInDateTime,
                            checkOutTime: checkOutDateTime,
                        }
                    }
                },
                include: {
                    bookings: true
                }
            });

            // Create initial invoice for the new booking
            const newBooking = newCustomer.bookings[0];
            await prisma.invoice.create({
                data: {
                    bookingId: newBooking.id,
                    totalAmount: daysOfStay * newBooking.basePrice,
                    status: 'pending'
                }
            });
        }

        revalidatePath('/dashboard/customers');
        revalidatePath('/dashboard');
    } catch (error: any) {
        console.error('Registration failed:', error);
        return { success: false, error: error.message || 'Registration failed' };
    }

    redirect('/dashboard/customers');
}

export async function getCustomers() {
    try {
        // Fetch customers with their latest booking info
        const customers = await prisma.customer.findMany({
            include: {
                bookings: {
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            }
        });

        // Sort by the latest booking date, or initial registration date if no bookings (shouldn't happen)
        customers.sort((a, b) => {
            const dateA = a.bookings[0]?.createdAt || a.createdAt;
            const dateB = b.bookings[0]?.createdAt || b.createdAt;
            return dateB.getTime() - dateA.getTime();
        });

        return customers;
    } catch (error) {
        console.error('Failed to fetch customers:', error);
        return [];
    }
}
