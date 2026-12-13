# Marketly – Guest marketplace with Cash on Delivery

A small marketplace where shopkeepers can list items without creating an account and customers can order without signing in. The homepage shows category links and only the products that have actually been submitted. There are no seeded, sample or fake products.

## Included features

- Guest item listing: shop name, item name, category, price, available stock, optional description and optional photo.
- Homepage categories and real product listings fetched from PostgreSQL.
- Search by item name or shop name.
- Guest checkout with customer name, delivery address and landmark.
- Cash on Delivery only. Card, UPI and online payment routes have been removed.
- Product stock is decreased inside a database transaction after an order is placed.
- Products and orders are stored in hosted PostgreSQL, so they are not lost when a browser is closed and are shared across visitors.
- Netlify build does not try to connect to the database or run schema changes.

## Important: persistent storage requires a hosted database

Netlify's deploy filesystem is not a permanent database. Do not save marketplace data only in `localStorage` or in files deployed with the website. This app uses PostgreSQL (Neon, Supabase or another hosted PostgreSQL service) for permanent, shared listings and orders.

## Run locally

1. Create a PostgreSQL database. Neon is one option.
2. Copy `.env.example` to `.env`.
3. Put the database connection string in `.env` as `DATABASE_URL`. For the schema setup command, use the **direct** Neon connection string (the hostname does not contain `-pooler`).
4. Run:

   ```bash
   npm install
   npm run db:push
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Deploy on Netlify

1. Push this project to GitHub and import that repository in Netlify.
2. In Neon, open **Connect** for your project, choose the database and role, and copy the connection string. For the live Netlify site, use the **pooled** connection string (the hostname contains `-pooler`). Keep `sslmode=require` in the URL.
3. In Netlify, open **Site configuration → Environment variables** and add:
   - Key: `DATABASE_URL`
   - Value: your full Neon pooled PostgreSQL connection string
   - Make the variable available to Netlify Functions/runtime (and production deploys; add deploy previews too if you use them).
4. Before the first deploy, create/update the database tables once from your computer:

   ```bash
   npm install
   ```

   Put your **direct** PostgreSQL connection string in the local `.env` file, then run:

   ```bash
   npm run db:push
   ```

   Do not add `npm run db:push` to Netlify's build command. It is a one-time schema setup/update command, not a build step.
5. In Netlify, use:
   - Build command: `npm run build`
   - Publish directory: leave blank / let Netlify detect Next.js
   - Node version: 22 (already set in `netlify.toml`)
6. Trigger a new deploy after adding or changing the environment variable.
7. After deployment, open `https://YOUR-SITE.netlify.app/api/health`. A healthy response is `{"ok":true,"database":"connected"}`.

## Why the Netlify build error was happening

The original `netlify.toml` ran `npx drizzle-kit push && npm run build`. That forced Netlify to connect to PostgreSQL and change the database schema during every deployment. If `DATABASE_URL` was missing or inaccessible during the build, the first command failed and Netlify reported a non-zero build exit code. The fixed build only runs `npm run build`; database schema setup is separate and the application connects to PostgreSQL when a page/action is actually used.

## Notes

- No products are inserted automatically. A new database will show empty product sections until a shopkeeper lists the first item.
- Since sign-in is intentionally disabled, anyone who can access the public listing page can submit an item. Review listings regularly. Add a moderation step or CAPTCHA before sharing the site widely if spam becomes a concern.
- The database contains customer names, delivery addresses and landmarks submitted with orders. Restrict database access and do not publish the database connection string in client-side code or in a public repository.
- The health endpoint checks whether the app can reach PostgreSQL; it does not expose database credentials.

## Neon Object Storage smoke test

The `production` branch of project `falling-river-73408782` is in `aws-ap-southeast-1`, a supported Object Storage region. The `uploads` bucket exists and is private by default.

From the project root, after authenticating with the Neon CLI and linking the project/branch:

```bash
neon init -y --project-id falling-river-73408782 --branch production --services postgres,object-storage
neon config add bucket uploads
neon deploy
npm install files-sdk @aws-sdk/client-s3 @aws-sdk/s3-presigned-post @aws-sdk/s3-request-presigner
npm run test:storage
```

`neon deploy` provisions the declared bucket and pulls the branch's Object Storage credentials into `.env` (if present) or `.env.local`. The smoke test uploads a small text file to `uploads/smoke-tests/`, lists the prefix, downloads the file, compares its contents, and prints the verified text. It does not print credentials. Do not commit `.env` or `.env.local`.
