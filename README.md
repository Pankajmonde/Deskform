# DESKFORM

A fictional workspace accessories shop built for the Quickeee engineering assignment. All addresses, products, offers and payments are demos; no payment service is contacted.

## Setup

Requires Node.js. Run `npm install`, then `npm run dev`. Run `npm run build` for a production build and `npm test` for unit tests. Vercel can deploy the Vite build; `vercel.json` rewrites application routes to the entry point.

## Architecture

React Router handles the five screens. Product and coupon fixtures live in `src/data.ts`, persisted bag state in `src/store.ts`, and paise-based calculations in `src/lib/pricing.ts`. Prices are derived from catalogue data; completed receipts retain their own item prices and quantities. Zustand stores the bag, coupon and non-sensitive order summary only. Payment form fields stay in component memory.

## Pricing assumptions

Delivery is free when the merchandise subtotal before coupons is strictly greater than ₹999, otherwise ₹49; an empty bag has no delivery charge. Coupon minimums are checked against that same subtotal. Percentage discounts are rounded to the nearest paise and capped where specified. COD is available only when the final payable amount is below ₹5,000. Quantity is limited to 10 per variant.

## Demo payments

UPI app selections are simulated. Enter `demo@upi` for a successful manual UPI payment or `fail@upi` to exercise retry. Card checkout accepts only the autofilled fictional Visa fixture. Net banking and COD are simulated. Never enter real payment details.

## Current limitations

This is an unfinished implementation. Product image selection and licensing need verification, keyboard focus management in the variant dialog needs improvement, and mobile sticky actions, skeleton loading, full card fixtures, automated browser tests, screenshots and a walkthrough are outstanding. No deployment or repository URL has been verified. Test and build status must be checked in the current environment before submission.

## Credits

Typography references Google Fonts (Space Grotesk and Manrope). Icons use Lucide. Product images currently reference Unsplash URLs; individual image suitability and licensing must be reviewed and recorded before submission.
