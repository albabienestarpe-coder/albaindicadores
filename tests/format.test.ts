import { describe, it, expect } from "vitest";
import { percent } from "../src/utils/format";
describe("presentación de porcentajes", () => {
  it("redondea a un máximo de dos decimales", () => {
    expect(percent(79.32330827)).toBe("79.32 %");
    expect(percent(24.626)).toBe("24.63 %");
    expect(percent(100)).toBe("100 %");
    expect(percent(0.005)).toBe("0.01 %");
    expect(percent(-12.345)).toBe("-12.35 %");
  });
});
