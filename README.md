# S Flan

Mobile-first dessert storefront. Classic, Strawberry, and Chinola flan with a $5 delivery fee to Queens, Manhattan, Brooklyn, and the Bronx.

## Deploy on Cloudflare Workers

1. In Cloudflare **Workers & Pages**, create a Worker from the GitHub repository. Select `cloudflare-checkout` as the production branch and `s-flan` as the Worker name to match `wrangler.jsonc`.
2. Set the build command to `npm run build` and deploy command to `npx wrangler deploy`. The Worker serves the built pages and assets, and handles `/api/create-checkout` and `/api/verify-payment`.
3. In the Worker's **Settings → Variables and Secrets**, add a runtime secret named `STRIPE_SECRET_KEY` with the Stripe test key. Add a runtime variable named `SITE_URL` set to the published Worker origin, for example `https://s-flan.example.workers.dev`. Use the actual URL shown for your Worker.
4. Open `/api/create-checkout` on that origin. It should report `configured: true`, `mode: "test"`, and `checkoutEnabled: true`. Run a Stripe test checkout and confirm it returns to `/success`. Verify the order number, total, and text and WhatsApp options.
5. Before taking real orders, verify the Stripe account and delivery/tax setup. Configure Stripe payment methods for this storefront. Set up payment webhooks to track paid orders even when customers leave before sharing their order. The storefront currently uses Stripe metadata and customer-initiated messages. Once ready, replace the runtime secret with the live Stripe key and set `ENABLE_LIVE_PAYMENTS` to `true`. Check that the status endpoint reports live mode. Confirm real payment status in Stripe.

Keep the Stripe key in Worker secrets. Local Wrangler development uses `.dev.vars`, which is ignored by Git. Hosting and payment processing have separate usage and pricing.

Stripe Checkout sessions already created on the old host retain their original return URLs. Keep that host available while those sessions settle and use the new URL for new carts.
