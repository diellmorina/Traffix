import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "@/components/AuthProvider";

const { getSession, unsubscribe } = vi.hoisted(() => ({
  getSession: vi.fn(() =>
    Promise.resolve({
      data: { session: { user: { id: "google-user" } } },
      error: null,
    }),
  ),
  unsubscribe: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession,
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe } } }),
    },
  },
}));

function AuthStatus() {
  const { user, ready } = useAuth();
  return <output>{ready ? (user?.id ?? "signed-out") : "loading"}</output>;
}

describe("AuthProvider", () => {
  it("restores a persisted Google session before auth is ready", async () => {
    render(
      <AuthProvider>
        <AuthStatus />
      </AuthProvider>,
    );

    expect(await screen.findByText("google-user")).toBeInTheDocument();
  });
});
