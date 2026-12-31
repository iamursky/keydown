import { describe, expect, it } from "vitest";

import { CODE_SNIPPETS } from "@/constants/codeSnippets";

import { pickSnippet } from "./pickSnippet";

describe("pickSnippet", () => {
  it("does not repeat the last snippets and prefers weak spots", () => {
    const picks = [0, 0.4, 0.9];
    const random = () => picks.shift() ?? 0;

    expect(
      pickSnippet({
        snippets: ["a", "b", "{c}", "d"],
        exclude: ["a"],
        ngrams: ["{"],
        random,
      }),
    ).toBe("{c}");
    expect(pickSnippet({ snippets: ["a"], exclude: ["a"], ngrams: [] })).toBe("a");
  });
});

describe("CODE_SNIPPETS", () => {
  it("has only characters of a usual keyboard", () => {
    for (const snippet of Object.values(CODE_SNIPPETS).flat()) {
      expect(snippet).toMatch(/^[\n -~]+$/);
      expect(snippet).toBe(snippet.trim());
    }
  });
});
