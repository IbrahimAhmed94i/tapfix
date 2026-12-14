import { describe, it, expect } from "vitest";
import { quote } from "./pricing";

describe("quote", () => {
  it("يجمع السعر والوقت", () => {
    const q = quote("phone", ["screen", "battery"]);
    expect(q.total).toBe(1150);
    expect(q.minutes).toBe(90);
  });
  it("يتجاهل التكرار", () => {
    expect(quote("phone", ["screen", "screen"]).total).toBe(800);
  });
  it("يرفض جزء مش موجود", () => {
    expect(() => quote("phone", ["wing"])).toThrow();
  });
  it("يرفض مجال مش موجود", () => {
    expect(() => quote("boat", ["screen"])).toThrow();
  });
});
