export const demoCards = [
  {
    brand: "Visa",
    number: "4111111111111111",
    name: "DEMO USER",
    expiry: "12/30",
    cvv: "123",
  },
  {
    brand: "Mastercard",
    number: "5555555555554444",
    name: "DEMO USER",
    expiry: "12/30",
    cvv: "123",
  },
  {
    brand: "RuPay",
    number: "6070000000000004",
    name: "DEMO USER",
    expiry: "12/30",
    cvv: "123",
  },
] as const;

export function validDemoCard(
  number: string,
  name: string,
  expiry: string,
  cvv: string,
  now = new Date(),
) {
  const match = demoCards.find(
    (card) =>
      card.number === number.replace(/\s/g, "") &&
      card.name === name.trim().toUpperCase() &&
      card.expiry === expiry &&
      card.cvv === cvv,
  );
  if (!match) return false;
  const [month, year] = expiry.split("/").map(Number);
  return month >= 1 && month <= 12 && now < new Date(2000 + year, month, 1);
}

export function validUpi(value: string) {
  return /^[\w.-]+@[\w.-]+$/.test(value.trim());
}
export function validPin(value: string) {
  return /^\d{6}$/.test(value);
}
