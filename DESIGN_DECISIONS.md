# Design decisions

DESKFORM uses a quiet industrial palette, a compact editorial introduction, a catalogue-first layout, thin rules and a lime action colour. The shop is fictional and its checkout is entirely simulated. Pricing uses integer paise and a single shared calculation to avoid screen-to-screen drift. A persisted Zustand store keeps bag identifiers and quantities, while completed receipts snapshot non-sensitive item details.

Product imagery was generated locally for this fictional catalogue, with a distinct aluminum riser and wooden shelf. Mobile checkout keeps the payable amount in a fixed action, with space reserved at the bottom. Dialogs trap and restore keyboard focus, and automated scans cover the main shopping flow. The screenshots and silent walkthrough show the implemented flow. Additional time would go to screen-reader testing, optimized image formats, product-specific variant imagery, and deeper automated coverage of unusual storage and browser conditions.
