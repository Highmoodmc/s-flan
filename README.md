# S Flan
Mobile-first dessert storefront. Separate from StreamPilot AI.
Public site: https://s-flan.netlify.app

## Menu and delivery
Classic $25/$35; Strawberry $30/$45; Chinola $30/$45. Small 6–8 servings; large 10–14 servings. Flat $5 per order to Queens, Manhattan, Brooklyn, Bronx. AI-generated illustrative product imagery; replace with actual product photography when available.

## Payment configuration
Netlify project s-flan, main branch, publish '.', functions netlify/functions.
- Set STRIPE_SECRET_KEY privately in Netlify, initially a test-mode key, scoped to server-side functions. Never commit or share it.
- No delivery-fee variable required: $5 is fixed server-side.
- Test checkout before live launch. Live keys alone do not enable charging: ENABLE_LIVE_PAYMENTS=true is additionally required. Enable only after food permits, tax treatment, fulfillment terms and production readiness are confirmed.
- Status endpoint: /.netlify/functions/create-checkout (GET) returns only configuration status, not keys. Checkout creation validates prices server-side. Stripe Checkout holds order metadata; successful return verifies payment server-side and offers a WhatsApp message. Test messages are labeled as tests; customer presses Send. No automated WhatsApp delivery or separate orders database is included.
- Confirm real payment status in the Stripe dashboard, not by trusting a forwarded message.
