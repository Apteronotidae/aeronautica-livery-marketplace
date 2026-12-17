import { useEffect, useState } from "react";
import { apiGet } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function ArtistAnalyticsPage() {
  const { currentUser } = useUser();
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    if (!currentUser) return;
    apiGet<any[]>("/liveries/analytics/" + currentUser.trader_id).then(setRows).catch(() => {});
  }, [currentUser]);
  const totOrders = rows.reduce((s, r) => s + Number(r.orders_count || 0), 0);
  const totRobux = rows.reduce((s, r) => s + Number(r.robux_earned || 0), 0);
  const totWp = rows.reduce((s, r) => s + Number(r.wp_earned || 0), 0);
  const totCash = rows.reduce((s, r) => s + Number(r.cash_earned || 0), 0);
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <h1 className="font-headline text-headline-lg font-bold">Artist Sales Analytics</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="bg-surface-container border border-border-hairline rounded p-4"><div className="text-mono-sm text-muted">SALES</div><div className="text-headline-md font-bold">{totOrders}</div></div>
        <div className="bg-surface-container border border-border-hairline rounded p-4"><div className="text-mono-sm text-muted">ROBUX</div><div className="text-headline-md font-bold text-accent">R$ {totRobux}</div></div>
        <div className="bg-surface-container border border-border-hairline rounded p-4"><div className="text-mono-sm text-muted">WP</div><div className="text-headline-md font-bold">{totWp} WP</div></div>
        <div className="bg-surface-container border border-border-hairline rounded p-4"><div className="text-mono-sm text-muted">CASH</div><div className="text-headline-md font-bold">${totCash.toFixed(2)}</div></div>
      </div>
      <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b border-border-hairline font-mono text-mono-sm text-muted"><th className="p-3.5">LIVERY</th><th className="p-3.5">AIRCRAFT</th><th className="p-3.5">SALES</th><th className="p-3.5">ROBUX</th><th className="p-3.5">WP</th><th className="p-3.5">CASH</th></tr></thead>
          <tbody className="divide-y divide-border-hairline text-body-md font-mono">
            {rows.map(r => (<tr key={r.livery_id}><td className="p-3.5 font-sans font-semibold">{r.name}</td><td className="p-3.5">{r.aircraft_name}</td><td className="p-3.5">{r.orders_count}</td><td className="p-3.5 text-accent">R$ {r.robux_earned}</td><td className="p-3.5">{r.wp_earned}</td><td className="p-3.5">${Number(r.cash_earned).toFixed(2)}</td></tr>))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
