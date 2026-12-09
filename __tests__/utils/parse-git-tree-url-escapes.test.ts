import { describe, expect, it } from "vitest";
import { parseGitTreeUrl } from "#/utils/parse-git-tree-url";

/**
 * A source field takes whatever the user pastes. A stray `%` (from a chat
 * message, a mail client that clipped the URL, a hand-typed ref) must not turn
 * the parser into a thrower: the add-extension form calls it directly in its
 * submit handler, so a URIError there aborts the install with nothing shown.
 */
describe("parseGitTreeUrl with broken percent-escapes", () => {
  it.each([
    "https://github.com/o/r/tree/ma%in",
    "https://github.com/o/r/tree/main/apps/%E0%A4%A",
    "https://gitlab.com/g/r/-/tree/1.0%",
  ])("does not throw for %s", (url) => {
    expect(() => parseGitTreeUrl(url)).not.toThrow();
  });

  it("keeps the source and falls back to the raw segment for a broken ref", () => {
    expect(parseGitTreeUrl("https://github.com/o/r/tree/ma%in")).toEqual({
      source: "https://github.com/o/r",
      ref: "ma%in",
      repoPath: null,
    });
  });

  it("still decodes valid escapes", () => {
    expect(
      parseGitTreeUrl("https://github.com/o/r/tree/feat%2Fx/apps/demo"),
    ).toEqual({
      source: "https://github.com/o/r",
      ref: "feat/x",
      repoPath: "apps/demo",
    });
  });
});
