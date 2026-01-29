import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestGuest() {
    console.log("Creating test guest registration...");

    try {
        // Create a customer with a booking for Room 101
        const customer = await prisma.customer.create({
            data: {
                name: "John Doe",
                email: "john.doe@example.com",
                phone: "+91 9876543210",
                address: "123 Main Street, Mumbai",
                bookings: {
                    create: {
                        roomNo: "101",
                        daysOfStay: 3,
                        basePrice: 2000, // ₹2000 per night
                        checkInTime: new Date(),
                        checkOutTime: null // Still staying
                    }
                }
            },
            include: {
                bookings: true
            }
        });

        console.log("✅ Test guest created successfully!");
        console.log(`Customer: ${customer.name}`);
        console.log(`Room: 101`);
        console.log(`Booking ID: ${customer.bookings[0].id}`);
        console.log(`Total Room Rent: ₹${customer.bookings[0].basePrice * customer.bookings[0].daysOfStay}`);
        console.log("\n🍽️ Now you can:");
        console.log("1. Visit http://localhost:3000/guest/101");
        console.log("2. Place a food order");
        console.log("3. Complete it in the dashboard");
        console.log("4. Check the invoice at http://localhost:3000/dashboard/invoices");

    } catch (error) {
        console.error("Error creating test guest:", error);
    } finally {
        await prisma.$disconnect();
    }
}

createTestGuest();
