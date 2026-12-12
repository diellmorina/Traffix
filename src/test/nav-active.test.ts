import { describe, expect, it } from "vitest";

import { mobileNavItem } from "@/lib/nav-active";

describe("mobile nav highlight", () => {
  it("highlights the page you are actually on instead of always Map", () => {
    expect(mobileNavItem("reports", false)).toBe("reports");
    expect(mobileNavItem("reports", true)).toBe("reports");
    expect(mobileNavItem("profile", false)).toBe("account");
    expect(mobileNavItem("settings", true)).toBe("account");
  });

  it("splits the map screen between the closed panel and the open panel", () => {
    expect(mobileNavItem("map", false)).toBe("map");
    expect(mobileNavItem("map", true)).toBe("drive");
    expect(mobileNavItem("navigation", false)).toBe("map");
    expect(mobileNavItem("navigation", true)).toBe("drive");
  });

  it("keeps saved and recent on the map side of the nav", () => {
    expect(mobileNavItem("saved", false)).toBe("map");
    expect(mobileNavItem("recent", true)).toBe("drive");
  });
});
