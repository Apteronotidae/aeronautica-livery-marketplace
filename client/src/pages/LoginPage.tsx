import { useState, useMemo } from "react";
import { apiPost } from "../lib/api";

interface Props {
  onSuccess: (trader: any) => void;
  existingTraders?: any[];
}

export default function LoginPage({ onSuccess, existingTraders = [] }: Props) {
  const [username, setUsername] = useState("");
  const [step, setStep] = useState<"username" | "verify">("username");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const verifyCode = useMemo(() => {
    const n = Math.floor(1000 + Math.random() * 9000);
    return `AERO-${n}-WINGZ`;
  }, []);

  async function handleVerify() {
    setLoading(true);
    setError("");
    try {
      const trader = await apiPost("/auth/roblox-verify", { username: username.trim() });
      onSuccess(trader);
    } catch (e: any) {
      setError(e.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <div className="w-full max-w-md bg-surface-container border border-border-hairline rounded p-6 flex flex-col gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <img src="https://raw.githubusercontent.com/Apteronotidae/aeronautica-livery-marketplace/refs/heads/main/AeronauticaWiki_Logo.webp" alt="Aeronautica" className="w-7 h-7 object-contain invert" />
            <span className="font-mono text-mono-sm text-accent uppercase tracking-wider">Aeronautica Livery Market</span>
          </div>
          <h1 className="font-headline text-headline-lg font-bold mt-1">Sign in with Roblox</h1>
          <p className="text-body-sm text-muted mt-1">
            Prototype mode: verification is simulated and automatically approves your account.
          </p>
        </div>

        {step === "username" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!username.trim()) return;
              setStep("verify");
            }}
            className="flex flex-col gap-3"
          >
            <label className="font-mono text-mono-sm text-muted">ROBLOX USERNAME</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={15}
              placeholder="e.g. AeroArtist"
              className="h-10 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm"
            />
            <button
              type="submit"
              disabled={!username.trim()}
              className="h-10 rounded bg-primary text-on-primary text-label-lg font-semibold disabled:opacity-50"
            >
              Continue
            </button>
          </form>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="p-3 rounded bg-surface border border-border-hairline flex flex-col gap-1.5">
              <span className="font-mono text-mono-sm text-muted">VERIFICATION CODE</span>
              <code className="font-mono text-base font-bold text-accent tracking-wide">{verifyCode}</code>
              <span className="text-body-sm text-muted">
                Paste this code into <span className="font-mono">@{username}</span>&apos;s Roblox bio, then click verify.
              </span>
            </div>
            {error && <div className="font-mono text-mono-sm text-red-500">{error}</div>}
            <button
              type="button"
              onClick={handleVerify}
              disabled={loading}
              className="h-10 rounded bg-primary text-on-primary text-label-lg font-semibold disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Sign In"}
            </button>
            <button
              type="button"
              onClick={() => setStep("username")}
              className="h-9 rounded border border-border-hairline font-mono text-mono-sm text-muted hover:text-on-surface"
            >
              ← Back
            </button>
          </div>
        )}

        {existingTraders.length > 0 && step === "username" && (
          <div className="pt-3 border-t border-border-hairline flex flex-col gap-2">
            <span className="font-mono text-mono-sm text-muted uppercase">Quick Demo Login</span>
            <div className="flex flex-wrap gap-2">
              {existingTraders.slice(0, 6).map((t) => (
                <button
                  key={t.trader_id}
                  type="button"
                  onClick={() => onSuccess(t)}
                  className="px-2.5 py-1 rounded border border-border-hairline bg-surface font-mono text-mono-sm hover:border-primary"
                >
                  @{t.username}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
