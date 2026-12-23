import { useState } from "react";
import type { Trader } from "../types/db";

interface Props {
  onSuccess: (trader: Trader) => void;
  existingTraders?: Trader[];
}

export default function LoginPage({ onSuccess }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [useRobloxLogin, setUseRobloxLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [robloxVerified, setRobloxVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const u = username.trim();
    if (!u) return setError("Username is required.");

    if (mode === "register") {
      if (password.length < 6) return setError("Password must be at least 6 characters.");
      if (!robloxVerified) return setError("Please complete Roblox verification to register.");
    } else if (!useRobloxLogin && !password) {
      return setError("Password is required.");
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "register"
          ? "/api/auth/register"
          : useRobloxLogin
          ? "/api/auth/roblox-verify"
          : "/api/auth/login";

      const body =
        mode === "register"
          ? { username: u, password, roblox_verified: robloxVerified }
          : useRobloxLogin
          ? { username: u }
          : { username: u, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.needs_registration) setMode("register");
        throw new Error(data.error || "Authentication failed");
      }
      onSuccess(data);
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface p-6">
      <div className="w-full max-w-md bg-surface-container border border-border-hairline rounded p-6 flex flex-col gap-5">
        <div className="flex items-center gap-2.5 font-headline font-bold tracking-widest">
          <img
            src="https://raw.githubusercontent.com/Apteronotidae/aeronautica-livery-marketplace/refs/heads/main/AeronauticaWiki_Logo.webp"
            alt="Aeronautica"
            className="w-6 h-6 object-contain invert"
          />
          <span>AERONAUTICA</span>
        </div>

        <div className="grid grid-cols-2 border border-border-hairline rounded overflow-hidden font-mono text-mono-sm">
          <button
            type="button"
            onClick={() => { setMode("login"); setError(""); }}
            className={"h-9 " + (mode === "login" ? "bg-primary text-on-primary font-bold" : "bg-surface text-muted")}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setUseRobloxLogin(false); setError(""); }}
            className={"h-9 " + (mode === "register" ? "bg-primary text-on-primary font-bold" : "bg-surface text-muted")}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-muted">USERNAME</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. CaptainWindz"
              className="h-9 px-3 rounded bg-surface border border-border-hairline text-body-sm"
            />
          </label>

          {(mode === "register" || !useRobloxLogin) && (
            <label className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm text-muted">PASSWORD</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "Min 6 characters" : "Enter password"}
                className="h-9 px-3 rounded bg-surface border border-border-hairline text-body-sm"
              />
            </label>
          )}

          {mode === "register" && (
            <div className="p-3 rounded bg-surface border border-border-hairline flex items-center justify-between gap-3">
              <span className="font-mono text-mono-sm text-muted">
                {robloxVerified ? "Roblox verified" : "Roblox verification required"}
              </span>
              <button
                type="button"
                onClick={() => setRobloxVerified(true)}
                disabled={robloxVerified}
                className="h-8 px-3 rounded border border-border-hairline font-mono text-mono-sm hover:border-accent hover:text-accent disabled:opacity-60"
              >
                {robloxVerified ? "Verified" : "Verify Roblox"}
              </button>
            </div>
          )}

          {error && (
            <p className="font-mono text-mono-sm text-accent">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-9 px-4 rounded bg-primary text-on-primary text-label-lg font-semibold disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "register"
              ? "Create Account"
              : useRobloxLogin
              ? "Verify & Log in"
              : "Log in"}
          </button>
        </form>

        {mode === "login" && (
          <button
            type="button"
            onClick={() => { setUseRobloxLogin((v) => !v); setError(""); }}
            className="font-mono text-mono-sm text-muted hover:text-accent text-center"
          >
            {useRobloxLogin
              ? "Use username & password instead"
              : "Or log in with Roblox verification"}
          </button>
        )}
      </div>
    </div>
  );
}
