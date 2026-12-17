import { useEffect, useState } from "react";
import { subscribeLoading } from "../lib/api";

export default function GlobalLoadingOverlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsub = subscribeLoading((count) => {
      if (count > 0) {
        if (!timer) {
          timer = setTimeout(() => setVisible(true), 120);
        }
      } else {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        setVisible(false);
      }
    });
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg/75 backdrop-blur-[2px] text-ink p-6">
      <div className="flex flex-col items-center gap-4 px-8 py-6 rounded border border-border-hairline bg-surface shadow-sm">
        <div className="w-8 h-8 rounded-full border-2 border-border-hairline border-t-accent animate-spin" />
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="font-mono text-mono-md tracking-wide uppercase">
            Aeronautica Livery Market
          </span>
          <span className="text-body-sm text-muted">
            Fetching database data...
          </span>
        </div>
      </div>
    </div>
  );
}
