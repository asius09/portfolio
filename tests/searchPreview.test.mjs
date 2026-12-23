import { test, expect } from "vitest";
import { searchPreview } from "../src/lib/searchPreview";

test("hybrid combines sample rankings and applies permissions before ranking", () => {
  const hits = searchPreview(" ACCESS ", "Hybrid", true);
  expect(hits).toHaveLength(3);
  expect(hits[0].score).toBeCloseTo(2 / 61);
  for (const mode of ["Hybrid", "Keyword", "Vector"]) {
    expect(searchPreview("", mode, false).some((hit) => hit.restricted)).toBe(
      false,
    );
  }
  expect(searchPreview("access", "Hybrid", false)).toHaveLength(2);
});
test("related terms appear only with vector matching", () => {
  expect(searchPreview("permissions", "Keyword", true)).toEqual([]);
  expect(searchPreview("permissions", "Vector", true)).toHaveLength(2);
  expect(searchPreview("missing", "Hybrid", true)).toEqual([]);
});
