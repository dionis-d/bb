import { describe, expect, it } from "vitest";
import {
  environmentPlaceLabel,
  environmentPlaceName,
  placeKindLabel,
  shortBranchName,
} from "../src/place.js";

const base = {
  id: "env_abc1234567",
  name: null,
  branchName: null,
  path: null,
  isWorktree: true,
};

describe("environmentPlaceName", () => {
  it("prefers the environment's own name", () => {
    expect(
      environmentPlaceName({
        ...base,
        name: " check-beta ",
        branchName: "bb/other",
      }),
    ).toBe("check-beta");
  });

  it("drops the managed prefix and suffix from a bb branch", () => {
    expect(
      environmentPlaceName({
        ...base,
        branchName: "bb/check-beta-env_ru4r99nsjk",
      }),
    ).toBe("check-beta");
    expect(shortBranchName("bb/5-fix-login-thr_5in2df3wjy")).toBe(
      "5-fix-login",
    );
    expect(shortBranchName("bb/env_vtt59bwwcg")).toBe("bb/env_vtt59bwwcg");
    expect(shortBranchName("feature/login")).toBe("feature/login");
    expect(shortBranchName(null)).toBeNull();
  });

  it("falls back to the folder's name, then the id", () => {
    expect(
      environmentPlaceName({ ...base, path: "/Users/me/Projects/bb/" }),
    ).toBe("bb");
    expect(environmentPlaceName({ ...base, path: "C:\\work\\app" })).toBe(
      "app",
    );
    expect(environmentPlaceName(base)).toBe("env_abc1234567");
  });
});

describe("place labels", () => {
  it("calls a worktree a worktree and anything else a folder", () => {
    expect(environmentPlaceLabel({ isWorktree: true })).toBe("Worktree");
    expect(environmentPlaceLabel({ isWorktree: false })).toBe("Folder");
    expect(placeKindLabel("project-folder")).toBe("Folder");
    expect(placeKindLabel("machine")).toBe("Machine");
    expect(placeKindLabel("environment", { isWorktree: false })).toBe("Folder");
  });
});
