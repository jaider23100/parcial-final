import { describe, expect, it } from "vitest";
import { count, edge, money, odds, pct } from "@/lib/format";

describe("formato colombiano", () => {
  it("separa miles con punto", () => {
    expect(money(0)).toBe("$0");
    expect(money(999)).toBe("$999");
    expect(money(46000)).toBe("$46.000");
    expect(money(2_000_000)).toBe("$2.000.000");
    expect(count(1_234_567)).toBe("1.234.567");
    expect(count(-12_500)).toBe("-12.500");
  });
  it("usa coma decimal en cuotas, porcentajes y ventaja", () => {
    expect(odds(2.45)).toBe("2,45");
    expect(pct(2)).toBe("2 %");
    expect(pct(13.2)).toBe("13,2 %");
    expect(edge(13.2)).toBe("▲ 13,2 %");
    expect(edge(-6.4)).toBe("▼ 6,4 %");
  });
});
