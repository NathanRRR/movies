import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma 7: the connection URL used by the CLI (migrate, db, studio) lives here,
// no longer in schema.prisma. .env is not loaded by Prisma anymore, hence dotenv.
// process.env rather than env(): `prisma generate` runs in the Docker build stage
// where DATABASE_URL is not set, and env() would throw there.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
