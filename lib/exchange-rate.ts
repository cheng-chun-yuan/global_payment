import { FALLBACK_JPY_TWD_RATE } from "./mock-data";

let cachedRate: number | null = null;

export async function getJpyTwdRate(): Promise<number> {
  if (cachedRate !== null) return cachedRate;

  try {
    const res = await fetch(
      "https://api.exchangerate-api.com/v4/latest/JPY"
    );
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    const rate = data.rates?.TWD;
    if (typeof rate === "number" && rate > 0) {
      cachedRate = rate;
      return rate;
    }
    throw new Error("Invalid rate");
  } catch {
    cachedRate = FALLBACK_JPY_TWD_RATE;
    return FALLBACK_JPY_TWD_RATE;
  }
}
