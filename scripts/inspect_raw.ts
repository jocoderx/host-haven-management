import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function rawInspect() {
    console.log("--- Customers Raw ---");
    const rawCustomers = await prisma.$queryRaw`SELECT * FROM Customer`;
    console.log(JSON.stringify(rawCustomers, null, 2));

    console.log("\n--- Bookings Raw ---");
    const rawBookings = await prisma.$queryRaw`SELECT * FROM Booking`;
    console.log(JSON.stringify(rawBookings, null, 2));

    await prisma.$disconnect();
}

rawInspect().catch(console.error);
