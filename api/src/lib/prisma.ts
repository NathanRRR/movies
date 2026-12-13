import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.js";

// Prisma 7 has no built-in query engine anymore: the client talks to MariaDB
// through the `mariadb` driver via this adapter. DATABASE_URL keeps its
// mysql://user:pass@host:port/db form (also read by prisma.config.ts for migrations).
export function createPrismaClient(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  // The mariadb driver only accepts the mariadb:// scheme.
  const adapter = new PrismaMariaDb(url.replace(/^mysql:\/\//, "mariadb://"));
  return new PrismaClient({ adapter });
}

// Shared client for the API process (one connection pool).
// Created on first use so that callers can load .env before touching it.
let shared: PrismaClient | undefined;
export function getPrisma(): PrismaClient {
  shared ??= createPrismaClient();
  return shared;
}
