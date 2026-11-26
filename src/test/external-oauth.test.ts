import { describe, expect, it } from "vitest";
import { externalGoogleOAuthUrl } from "@/integrations/lovable/externalOAuth";

describe("external Google OAuth", () => {
  it("uses the Lovable broker and returns to the external origin", () => {
    const redirectUrl = externalGoogleOAuthUrl(
      "traffix-eight.vercel.app",
      "https://traffix-eight.vercel.app",
    );

    expect(redirectUrl).not.toBeNull();
    const url = new URL(redirectUrl!);
    expect(url.origin + url.pathname).toBe(
      "https://traffix-eight.vercel.app/~oauth/initiate",
    );
    expect(url.searchParams.get("provider")).toBe("google");
    expect(url.searchParams.get("redirect_uri")).toBe("https://traffix-eight.vercel.app");
  });

  it("uses the published broker directly on other external hosts", () => {
    const redirectUrl = externalGoogleOAuthUrl(
      "traffic.example.com",
      "https://traffic.example.com",
    );

    expect(new URL(redirectUrl!).origin).toBe(
      "https://pixel-perfect-promise-0056.lovable.app",
    );
  });

  it("keeps Lovable and local hosts on the existing OAuth integration", () => {
    expect(
      externalGoogleOAuthUrl(
        "pixel-perfect-promise-0056.lovable.app",
        "https://pixel-perfect-promise-0056.lovable.app",
      ),
    ).toBeNull();
    expect(externalGoogleOAuthUrl("localhost", "http://localhost:3000")).toBeNull();
  });
});
