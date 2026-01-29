import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanup() {
    console.log("Starting database cleanup...");

    try {
        // Delete all bookings and customers to ensure a clean state
        // In a real app we'd be more surgical, but here we want to be 100% sure.
        await prisma.$executeRaw`DELETE FROM Booking`;
        await prisma.$executeRaw`DELETE FROM Customer`;

        console.log("✅ Successfully cleared Customer and Booking tables.");
    } catch (err: any) {
        console.error("❌ Cleanup failed:", err.message);
    }

    await prisma.$disconnect();
}

cleanup().catch(console.error);
