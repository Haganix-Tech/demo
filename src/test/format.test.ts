import { describe, expect, it } from "vitest";
import { formatINR, getDiscountPercent } from "@/lib/format";

describe("pricing utilities", () => {
  it("formats INR values with Indian grouping and no decimals", () => {
    expect(formatINR(5995)).toBe("₹5,995");
    expect(formatINR(125000)).toBe("₹1,25,000");
  });

  it("computes discount percentage only when selling price is below MRP", () => {
    expect(getDiscountPercent(6995, 5995)).toBe(14);
    expect(getDiscountPercent(5000, 5000)).toBe(0);
    expect(getDiscountPercent(5000, 6000)).toBe(0);
    expect(getDiscountPercent(0, 100)).toBe(0);
  });
});
