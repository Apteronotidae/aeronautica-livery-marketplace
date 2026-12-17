import { useEffect, useState } from "react";
import { apiGet } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function TransactionHistoryPage() {
  const { currentUser } = useUser();
  const [txs, setTxs] = useState<any[]>([]);
  useEffect(() => { if (currentUser) apiGet<any>("/traders/" + currentUser.trader_id + "/wallet").then(d => setTxs(d.transactions || [])).catch(() => {}); }, [currentUser]);
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <h1 className="font-headline text-headline-lg font-bold">Transaction History</h1>
      <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b border-border-hairline font-mono text-mono-sm text-muted"><th className="p-3.5">TX</th><th className="p-3.5">TYPE</th><th className="p-3.5">CURRENCY</th><th className="p-3.5">AMOUNT</th><th className="p-3.5">NOTES</th></tr></thead>
          <tbody className="divide-y divide-border-hairline text-body-md font-mono">{txs.map(t => (<tr key={t.tx_id}><td className="p-3.5">#{t.tx_id}</td><td className="p-3.5 uppercase">{t.tx_type}</td><td className="p-3.5 uppercase">{t.currency}</td><td className="p-3.5 text-accent">{t.amount}</td><td className="p-3.5 font-sans">{t.notes || "-"}</td></tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
