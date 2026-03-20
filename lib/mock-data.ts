// Coordinates
export const TOKYO = { lat: 35.6762, lng: 139.6503, label: "Tokyo, Japan" };
export const TAIPEI = { lat: 25.033, lng: 121.5654, label: "Taipei, Taiwan" };

// SWIFT intermediate hops (for ghost arc)
export const SWIFT_HOPS = [
  { lat: 40.7128, lng: -74.006, label: "New York" },
  { lat: 51.5074, lng: -0.1278, label: "London" },
];

// Sample companies
export const SENDER = {
  company: "Sakura Technologies Co., Ltd.",
  bank: "MUFG Bank (三菱UFJ銀行)",
  accountNumber: "****-****-1234",
};

export const RECIPIENT = {
  company: "TaiPay Digital Services Ltd.",
  bank: "CTBC Bank (中國信託商業銀行)",
  accountNumber: "****-****-5678",
};

// Fees
export const STABLECOIN_FEE_JPY = 50;
export const SWIFT_FEE_JPY = 5000;
export const SWIFT_TIME_DAYS = 3;

// Fallback rate if API fails
export const FALLBACK_JPY_TWD_RATE = 0.22;

// Default amount
export const DEFAULT_AMOUNT_JPY = 1_000_000;

// Generate a realistic-looking tx hash
export function generateTxHash(): string {
  const chars = "0123456789abcdef";
  let hash = "0x";
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

// Truncate hash for display
export function truncateHash(hash: string): string {
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}
