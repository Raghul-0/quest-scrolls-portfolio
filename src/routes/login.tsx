import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Admin Login — RPG Portfolio" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    navigate({ to: "/admin" });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "oklch(0.12 0.02 260)" }}
    >
      <div className="rpg-frame p-8 max-w-sm w-full">
        <h1 className="pixel-text text-sm text-center mb-6 glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
          🔐 ADMIN LOGIN
        </h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="pixel-text text-xs block mb-1" style={{ color: "oklch(0.6 0.04 260)" }}>
              EMAIL
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 pixel-body text-lg rounded-sm"
              style={{
                background: "oklch(0.2 0.02 260)",
                border: "2px solid oklch(0.35 0.04 80)",
                color: "oklch(0.92 0.02 80)",
              }}
              required
            />
          </div>
          <div>
            <label className="pixel-text text-xs block mb-1" style={{ color: "oklch(0.6 0.04 260)" }}>
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 pixel-body text-lg rounded-sm"
              style={{
                background: "oklch(0.2 0.02 260)",
                border: "2px solid oklch(0.35 0.04 80)",
                color: "oklch(0.92 0.02 80)",
              }}
              required
            />
          </div>

          {error && (
            <p className="pixel-body text-sm" style={{ color: "oklch(0.55 0.25 25)" }}>
              ⚠ {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rpg-button w-full text-center"
            style={{ opacity: loading ? 0.6 : 1 }}
          >
            {loading ? "AUTHENTICATING..." : "⚔ ENTER"}
          </button>
        </form>

        <a
          href="/"
          className="pixel-body text-sm block text-center mt-4"
          style={{ color: "oklch(0.5 0.03 260)" }}
        >
          ← Back to portfolio
        </a>
      </div>
    </div>
  );
}
