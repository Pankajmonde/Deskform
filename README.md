# DESKFORM

A fictional workspace accessories shop built for the Quickeee engineering assignment. All addresses, products, offers and payments are demos; no payment service is contacted.

![Desktop catalogue](screenshots/desktop-listing.png)

[Watch the silent 71-second demo walkthrough](walkthrough/deskform-demo.mp4). Screenshots for all five screens at desktop and mobile sizes are in `screenshots/`.

## Setup

Requires Node.js and Google Chrome for browser tests. Run `npm install`, then `npm run dev`. Run `npm run build` for a production build, `npm test` for unit tests, `npm run lint` for linting and `npm run test:e2e` for browser tests. Browser tests also regenerate the desktop and mobile screenshots in `screenshots/`.

To prepare a Vercel deployment, import the Git repository into Vercel, select the Vite framework preset, set the build command to `npm run build` and the output directory to `dist`. `vercel.json` rewrites application routes to the entry point. No environment variables or backend are required. A public repository and live deployment have not yet been created or verified.

## Architecture

React Router handles the five screens. Product and coupon fixtures live in `src/data.ts`, persisted bag state in `src/store.ts`, and paise-based calculations in `src/lib/pricing.ts`. Prices are derived from catalogue data; completed receipts retain their own item prices and quantities. Zustand stores the bag, coupon and non-sensitive order summary only. Payment form fields stay in component memory.

## Pricing assumptions

Delivery is free when the merchandise subtotal before coupons is strictly greater than ₹999, otherwise ₹49; an empty bag has no delivery charge. Coupon minimums are checked against that same subtotal. Percentage discounts are rounded to the nearest paise and capped where specified. COD is available only when the final payable amount is below ₹5,000. Quantity is limited to 10 per variant.

## Demo payments

UPI app selections are simulated. Enter `demo@upi` for a successful manual UPI payment or `fail@upi` to exercise retry. Card checkout accepts only the built-in fictional Visa, Mastercard and RuPay fixtures; select an autofill button to try one. Net banking and COD are simulated. Never enter real payment details.

## Current limitations

The walkthrough is silent and demonstrates a single UPI flow. Automated accessibility checks do not replace testing with assistive technology. Product images are illustrative and do not change with the selected finish. The catalogue serves local 800px WebP images; the original PNGs remain available for compatibility with older cached versions of the application.

The image deployment test can be run with `DESKFORM_LIVE_TEST=1` and `DESKFORM_EXTERNAL_SERVER=1` using Playwright. It creates a fresh browser context, disables the browser cache through request routing, and checks every image's HTTP status, content type, origin and decoded width. Run `node scripts/test-production-images.mjs` after a build to perform the same checks against the local production output.

## Credits

Typography references Google Fonts (Space Grotesk and Manrope). Icons use Lucide. The fictional product photographs in `public/products/` were generated with OpenAI's built-in image generation tool for this project. Prompt pattern: “realistic square e-commerce studio product photograph of [product], centered and isolated on a warm light gray background, soft natural side lighting, contemporary understated industrial design, no text, no logo, no people, no extra objects.” The revised monitor riser prompt specified a compact matte silver aluminum inverted-U form, with no wood. The photographed variants are illustrative rather than exact depictions of every finish.
