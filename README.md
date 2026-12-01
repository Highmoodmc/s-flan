# S Flan
Independent mobile-friendly ordering website for the homemade dessert brand **S Flan**.
**GitHub:** Highmoodmc/s-flan (source code only). **Customer-facing name:** S Flan. StreamPilot AI is not modified.

## Products
Classic: Small $25 / Large $35
Strawberry: Small $30 / Large $45
Chinola: Small $30 / Large $45
Small: 6–8 servings; Large: 10–14 servings.
Delivery areas: Queens, Manhattan, Brooklyn, Bronx.
No delivery price is shown in marketing; the checkout must explicitly specify a delivery fee before accepting payment.

## Publish to existing Netlify site
1. Netlify dashboard -> existing `effervescent-lebkuchen-a96ab2` site -> project configuration -> Build & deploy -> Continuous deployment -> Link repository -> GitHub -> `Highmoodmc/s-flan`. Verify you selected the **existing** Netlify site so its current URL is preserved. The repository may need to be authorized in Netlify GitHub integration.
2. Site configuration: publish directory `.`, functions directory `netlify/functions`.
3. Netlify project environment variables (NEVER put secrets in GitHub or chat):
   - `STRIPE_SECRET_KEY`: account owner's own restricted or secret Stripe API key for the proper account and environment.
   - `DELIVERY_FEE_CENTS`: explicitly chosen delivery charge in cents. Use `0` only if delivery is free/included. If unset, payment checkout correctly stays disabled.
4. Confirm applicable local food/tax requirements and a fulfillment policy before taking real payments. Use a test or preview site and Stripe test account before enabling live payments.
5. For successful payments, Stripe Checkout redirects to `/success.html`, which queries server-side payment verification and creates a WhatsApp message; **the customer must press Send in WhatsApp**.
6. The Stripe dashboard holds order metadata and paid statuses. No separate database, automatic WhatsApp notification, or automatic refunds are included.
Images are stylized illustrations/emoji until real product photography is supplied. The site does not claim product photography is real.