# Medora Pharmacy

A Next.js storefront and owner panel for a single pharmacy. Includes 16 sample products, individual product URLs, search, availability filters, WhatsApp enquiries, a QR code, pharmacy details and a weekly stock review reminder in the owner panel.

## Vercel

1. Import `lovish-grover/pharmacy_demo` into Vercel. Use the repository root, Next.js preset and default build settings. No custom output folder is needed.
2. Deploy to see the demo. The storefront uses bundled sample data without any secrets. Keep access restricted until the real pharmacy details have been verified.
3. To publish owner edits, connect a **private Vercel Blob store** to the project so it supplies `BLOB_READ_WRITE_TOKEN`. Set `ADMIN_PASSWORD` to a unique random password of at least 20 printable ASCII characters in Vercel's server-side environment variables. Use separate credentials and storage for previews. Redeploy after adding the variables.
4. Select **Owner panel** in the footer. Sign in, replace the example details, portrait and stock, verify the WhatsApp and telephone numbers, clear Sample mode, and preview before publishing. Closing the panel clears the password from the page. The panel is disabled without both settings.
5. Review the fixed opening hours in `app/store.tsx` (9 AM to 9 PM India time) and branding in `app/layout.tsx`. Confirm the exact products, photo rights and stock before inviting customers. The sample WhatsApp link targets a real shop number. Opening it prepares a message, which the visitor can edit or cancel.

## Local use

Use Node.js 22 or 24 and npm. Run `npm ci` then `npm run dev`. Visit http://localhost:3000. For a production check run `npm run build` and `npm start`. Use an untracked `.env.local` for local settings. Never commit tokens or passwords.

## Inventory

Published changes replace a single JSON snapshot at `medora/catalog.json`. The public API exposes the published catalogue and pharmacy profile. Do not enter patient or private information. Only one owner should edit at a time. The most recent publication replaces the previous snapshot. Keep a separate backup of stock files.

CSV or XLSX imports replace the draft. The first row must be Name, Strength, Form, Quantity. Use whole nonnegative quantities. The panel accepts 1–5,000 rows and up to 3 MB per input file. The complete published JSON must fit within 1.5 MB. Each name, strength and form combination should be unique. The first worksheet is used. Product links depend on those fields. Unmatched new products use an icon until an image is mapped in `app/store.tsx`.

Product-Photo-URLs.csv and Product-Photo-URLs.html map the bundled product photos to original source pages and direct image links. The demo portrait is illustrative. Photos are stored under public/products. The browser utilities in app/extras.js bundle CSV, Excel and QR code libraries. See public/third-party.txt and public/manrope-license.txt.
