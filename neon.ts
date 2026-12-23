import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Neon Managed Better Auth stores users and sessions in this project's Postgres database.
  auth: true,
  buckets: {
    uploads: { access: "private" },
  },
  branch: (branch) => {
    if (branch.isDefault) return {};
    if (!branch.exists) return { ttl: "7d" };
    return {};
  },
});
