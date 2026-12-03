# DG VTU (v1)

Next.js + Supabase + Paystack. v1: sign up, wallet funding, data purchase (with duration), history.
Airtime, admin panel and agent pricing come in v2 and v3.

## Run locally
1. Create a free project at supabase.com. In the SQL Editor, run `supabase/schema.sql`.
2. For testing, turn off "Confirm email" in Supabase: Authentication > Providers > Email.
3. `cp .env.example .env.local` and fill in every value (Supabase keys, Paystack secret key, supplier URL and key).
4. `npm install` then `npm run dev`, and open http://localhost:3000.

## Push to GitHub
1. Create an empty repository on github.com (keep it private).
2. In this folder run:
```
git init
git add .
git commit -m "DG VTU v1"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/dg-vtu.git
git push -u origin main
```
`.env` files are in `.gitignore`. Never commit your secret keys.

## Deploy (free)
Import the GitHub repo on vercel.com, add the same environment variables, and set `NEXT_PUBLIC_SITE_URL` to your live address.
Then set the Paystack webhook URL to `https://YOUR-SITE/api/paystack/webhook`.

## Before going live
- Edit `lib/supplier.js` to match your provider's API. Some providers return a "processing" status. Handle it before launch, or an order that looks failed could still be delivered after a refund.
- Replace the sample plans and prices in the `plans` table with your supplier's real plans.
- No capital: orders only work while your supplier account has balance. Fund it from settled customer payments, and until you do, tell customers delivery is not instant.
