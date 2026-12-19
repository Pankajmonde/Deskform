import { describe, expect, it } from "vitest";
import {
  demoCards,
  validDemoCard,
  validPin,
  validUpi,
} from "../../src/lib/validation";

describe("demo checkout validation", () => {
  it("accepts only the designated demo cards before expiry", () => {
    for (const card of demoCards)
      expect(
        validDemoCard(
          card.number,
          card.name,
          card.expiry,
          card.cvv,
          new Date("2030-01-01"),
        ),
      ).toBe(true);
    expect(
      validDemoCard(
        "4111111111111112",
        "DEMO USER",
        "12/30",
        "123",
        new Date("2030-01-01"),
      ),
    ).toBe(false);
    expect(
      validDemoCard(
        demoCards[0].number,
        "DEMO USER",
        "12/30",
        "123",
        new Date("2031-01-01"),
      ),
    ).toBe(false);
  });
  it("checks UPI IDs and six-digit PINs", () => {
    expect(validUpi("demo@upi")).toBe(true);
    expect(validUpi("demo")).toBe(false);
    expect(validPin("411001")).toBe(true);
    expect(validPin("41101")).toBe(false);
  });
});
