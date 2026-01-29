import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function granularDiagnostic() {
    const tables = ['Customer', 'Booking', 'Invoice', 'ServiceRequest'];

    for (const table of tables) {
        console.log(`\n--- Inspecting Table: ${table} ---`);
        try {
            const result = await prisma.$queryRawUnsafe(`SELECT * FROM ${table}`);
            console.log(`✅ Table ${table} is readable by Prisma (Raw)`);
        } catch (err: any) {
            console.error(`❌ Table ${table} FAILED Raw Select:`, err.message);
            // If it failed, try individual columns
            const columns = await getColumns(table);
            for (const col of columns) {
                try {
                    await prisma.$queryRawUnsafe(`SELECT ${col} FROM ${table}`);
                    console.log(`  ✅ Column ${col} is OK`);
                } catch (colErr: any) {
                    console.error(`  ❌ Column ${col} FAILED:`, colErr.message);
                }
            }
        }
    }
    await prisma.$disconnect();
}

async function getColumns(table: string): Promise<string[]> {
    if (table === 'Customer') return ['id', 'name', 'email', 'phone', 'address', 'createdAt'];
    if (table === 'Booking') return ['id', 'roomNo', 'daysOfStay', 'basePrice', 'checkInTime', 'checkOutTime', 'customerId', 'createdAt'];
    if (table === 'Invoice') return ['id', 'bookingId', 'totalAmount', 'status', 'issuedAt', 'paidAt'];
    if (table === 'ServiceRequest') return ['id', 'roomNo', 'requestType', 'description', 'status', 'priority', 'createdAt', 'updatedAt'];
    return [];
}

granularDiagnostic().catch(console.error);
