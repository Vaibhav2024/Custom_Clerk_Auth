import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });

// Instructor's style: Cast the global object safely
const globalForPrisma = globalThis as unknown as {
  prismaGlobal: PrismaClient | undefined;
};

// Instantiate using your required adapter
export const prisma =
  globalForPrisma.prismaGlobal ?? new PrismaClient({ adapter });

// Save it to the global object in development (just like the instructor's video)
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaGlobal = prisma;
}