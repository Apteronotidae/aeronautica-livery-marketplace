export default function LoadingScreen({
  message = "Connecting to database...",
  fullScreen = false,
}: {
  message?: string;
  fullScreen?: boolean;
}) {
  return (
    <div
      className={
        fullScreen
          ? "min-h-screen w-full flex flex-col items-center justify-center bg-bg text-ink p-6"
          : "min-h-[60vh] w-full flex flex-col items-center justify-center text-ink p-6"
      }
    >
      <div className="flex flex-col items-center gap-4 px-8 py-6 rounded border border-border-hairline bg-surface">
        <div className="w-8 h-8 rounded-full border-2 border-border-hairline border-t-accent animate-spin" />
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="font-mono text-mono-md tracking-wide uppercase">
            Aeronautica Livery Market
          </span>
          <span className="text-body-sm text-muted">{message}</span>
        </div>
      </div>
    </div>
  );
}
