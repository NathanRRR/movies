import "dotenv/config";
import { createPrismaClient } from "../src/lib/prisma.js";

const prisma = createPrismaClient();

async function main() {
  await prisma.movie.deleteMany({});
  await prisma.$executeRawUnsafe(`DELETE FROM sqlite_sequence WHERE name = 'Movie';`);
  console.log("Database cleared.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
