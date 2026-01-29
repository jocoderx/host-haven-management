import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function diagnose() {
    console.log("Checking Customers...");
    const customers = await prisma.customer.findMany({ select: { id: true } });

    for (const c of customers) {
        try {
            await prisma.customer.findUnique({
                where: { id: c.id },
                include: { bookings: true }
            });
            console.log(`✅ Customer ${c.id} is OK`);
        } catch (err: any) {
            console.error(`❌ Customer ${c.id} FAILED:`, err.message);
            // Attempt to show what's wrong if we can get raw data
        }
    }

    console.log("\nChecking Service Requests...");
    const requests = await prisma.serviceRequest.findMany({ select: { id: true } });
    for (const r of requests) {
        try {
            await prisma.serviceRequest.findUnique({ where: { id: r.id } });
            console.log(`✅ ServiceRequest ${r.id} is OK`);
        } catch (err: any) {
            console.error(`❌ ServiceRequest ${r.id} FAILED:`, err.message);
        }
    }

    await prisma.$disconnect();
}

diagnose().catch(console.error);
