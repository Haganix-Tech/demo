import { describe, expect, it } from "vitest";
import { getDailyAdvertisementIndex } from "@/lib/advertisement-rotation";

describe("daily company advertisements", () => {
  it("changes to the next advertisement at midnight in Bengaluru", () => {
    expect(getDailyAdvertisementIndex(new Date("2026-12-05T18:29:59Z"), 4)).toBe(0);
    expect(getDailyAdvertisementIndex(new Date("2026-12-05T18:30:00Z"), 4)).toBe(1);
  });
  it("keeps the same advertisement throughout a day", () => {
    expect(getDailyAdvertisementIndex(new Date("2026-12-06T00:00:00Z"), 4)).toBe(1);
    expect(getDailyAdvertisementIndex(new Date("2026-12-06T18:29:59Z"), 4)).toBe(1);
  });
  it("cycles through available videos and posters", () => {
    expect(getDailyAdvertisementIndex(new Date("2026-12-08T05:00:00Z"), 4)).toBe(3);
    expect(getDailyAdvertisementIndex(new Date("2026-12-09T05:00:00Z"), 4)).toBe(0);
  });
  it("handles an empty advertisement collection", () => {
    expect(getDailyAdvertisementIndex(new Date("2026-12-05T05:00:00Z"), 0)).toBe(0);
  });
});
