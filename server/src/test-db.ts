import { PrismaClient } from "@prisma/client";
import "dotenv/config";

const prisma = new PrismaClient();

async function main() {
  const result = await prisma.$queryRaw<
    Array<{ result: number }>
  >`SELECT 1 AS result`;

  console.log("Database connection successful!");
  console.log("Query result:", result);
}

main()
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
