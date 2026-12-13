import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

// During `next build`, the database is not needed because every database-backed
// page is marked force-dynamic. This placeholder prevents build-time imports
// from failing. A real DATABASE_URL is mandatory when a request is served.
if (!databaseUrl && !isBuildPhase) {
  throw new Error(
    "DATABASE_URL is not configured. Add your PostgreSQL connection string in Netlify environment variables.",
  );
}

const connectionString =
  databaseUrl ?? "postgresql://build:build@127.0.0.1:5432/build_only";

const globalForDb = globalThis as typeof globalThis & { __marketplacePool?: Pool };

export const pool =
  globalForDb.__marketplacePool ??
  new Pool({
    connectionString,
    max: 2,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    ssl: /localhost|127\.0\.0\.1/.test(connectionString)
      ? undefined
      : { rejectUnauthorized: false },
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__marketplacePool = pool;
}

export const db = drizzle(pool);
