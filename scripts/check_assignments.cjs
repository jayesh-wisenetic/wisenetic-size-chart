const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const charts = await prisma.sizeChart.findMany({
        include: { assignments: true }
    });
    console.log(JSON.stringify(charts, null, 2));
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
