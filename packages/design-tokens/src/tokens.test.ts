import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("design-tokens", () => {
  it("expõe tokens.css com variáveis", () => {
    const css = readFileSync(resolve(process.cwd(), "tokens.css"), "utf8");
    expect(css).toContain(":root");
    expect(css.length).toBeGreaterThan(20);
  });
});
