# BAZARIO — Ultima

A minimalist, 3D-styled marketplace where women entrepreneurs open their own shop pages (products, description, Google Map location, ratings & comments).
Stack: React (Vite) · Node/Express · Supabase (Auth, Postgres + RLS, Storage).

## Setup
1. `cp .env.example .env` and fill in `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_GOOGLE_MAPS_API_KEY` (enable **Maps JavaScript API**; restrict the key to your domains).
2. In the Supabase SQL editor run `supabase/schema.sql` (tables, RLS policies, `product-images` storage bucket).
3. Optionally disable "Confirm email" in Supabase Auth for faster local testing.
4. `npm install && npm --prefix client install`

## Run locally
`npm run dev` → web on http://localhost:5173, API on :3000.

## Deploy
`npm run build && npm start` serves the built app from Express. Set the same env vars on your host (Render, Railway, Fly); Vite variables must exist at **build** time. Or deploy `client/` to Vercel/Netlify as a static site.

## Structure
`client/src/{components,pages,services,styles}` · `server/` · `supabase/schema.sql`

## Theme
Palette (reference swatches `#0F1F17`, `#1E3A2E`, `#3E5A3F`, `#6B7F67`, `#C7CBB8`, `#3D4337`) is defined in `:root` of `client/src/styles/index.css`. Headings use Jost and the wordmark uses Syncopate as free stand-ins for the Ultima typeface; to use the licensed font, add an `@font-face` and update the font names in that file.

## Security
Only shop owners can modify their shop, products and images (RLS). Anyone can read shops and submit ratings/comments.
