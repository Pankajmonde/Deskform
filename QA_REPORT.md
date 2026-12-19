# QA report

| Check | Status | Evidence or remaining work |
| --- | --- | --- |
| Production build and TypeScript | PASS | `npm run build` completed successfully. |
| Lint | PASS | `npm run lint` completed successfully. |
| Unit checks | PASS | Eleven tests passed for pricing, validation, quantity and variant merging, coupon replacement and invalidation, and best-offer selection. |
| Desktop shopping flow | PASS | Playwright exercised a variant, persistent bag, coupon, UPI payment, receipt and reset. |
| Mobile payment recovery | PASS | At 390px Playwright exercised failure, retained bag and successful retry. |
| Filters, sort, quantities and variants | PASS | Browser test exercised these controls and coupon removal. |
| Keyboard dialog | PASS | Escape dismissal and focus restoration passed; a comprehensive accessibility audit remains. |
| Product images | PASS | Twelve product-specific generated WebP images are local. The production build passed a fresh-session, cache-disabled test with 12 HTTP 200 responses and decoded images. The live deployment must be rechecked after publishing this change. Finishes are illustrative. |
| Responsive widths | PASS | Browser tests checked for horizontal overflow across all five screens at 360, 390, 768, 1024 and 1440px. |
| Automated accessibility | PASS | Axe scans passed on the five screens and variant dialog; keyboard Escape and focus restoration passed. Automated checks are not a substitute for assistive-technology testing. |
| Payment and duplicate submission | PASS | Browser tests completed Visa, Mastercard, RuPay, UPI, net banking and COD; checked retry, COD eligibility and duplicate submission. |
| Remaining manual accessibility | NOT TESTED | Screen-reader testing with a human operator remains outstanding. |
| Screenshots | PASS | Desktop and mobile captures exist for all five screens and were regenerated after the latest image change. |
| Walkthrough | PASS | `walkthrough/deskform-demo.mp4` records the shopping flow; ffprobe reports 71 seconds. The recording is silent. |
| Public repository and live deployment | NOT TESTED | User will create the GitHub repository and handle Vercel. |
| Design review | PASS | See `DESIGN_AUDIT.md` for five identified issues, corrections and remaining limitations. |
