# Design decisions

DESKFORM uses a quiet industrial palette, a compact editorial introduction, a catalogue-first layout, thin rules and a lime action colour. The shop is fictional and its checkout is entirely simulated. Pricing uses integer paise and a single shared calculation to avoid screen-to-screen drift. A persisted Zustand store keeps bag identifiers and quantities, while completed receipts snapshot non-sensitive item details.

The current implementation needs a full visual and accessibility audit, verified product-specific photography, responsive sticky checkout controls and browser-based testing before it is ready for submission.
