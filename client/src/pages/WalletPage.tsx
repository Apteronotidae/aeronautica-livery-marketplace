import { useEffect, useState } from "react";
import { apiGet } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function WalletPage() {
  const { currentUser, wallet } = useUser();
  const [txs, setTxs] = useState<any[]>([]);
  useEffect(() => {
    if (!currentUser) return;
    apiGet<any>(`/traders/${currentUser.trader_id}/wallet`).then(r => setTxs(r.transactions || [])).catch(() => {});
  }, [currentUser]);
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <h1 className="font-headline text-headline-lg font-bold">Wallet & Ledger</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container border border-border-hairline rounded p-4"><span className="text-label-sm text-muted">ROBUX BALANCE</span><p className="font-mono text-mono-xl mt-1">R$ {wallet?.robux_balance?.toLocaleString() ?? 0}</p></div>
        <div className="bg-surface-container border border-border-hairline rounded p-4"><span className="text-label-sm text-muted">WINGZ POINTS</span><p className="font-mono text-mono-xl mt-1">{Number(wallet?.wingz_point ?? 0).toLocaleString()} WP</p></div>
        <div className="bg-surface-container border border-border-hairline rounded p-4"><span className="text-label-sm text-muted">CASH BALANCE</span><p className="font-mono text-mono-xl text-success mt-1">${Number(wallet?.cash ?? 0).toFixed(2)}</p></div>
      </div>
      <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b border-border-hairline font-mono text-mono-sm text-muted"><th className="p-3.5">TX ID</th><th className="p-3.5">TYPE</th><th className="p-3.5">CURRENCY</th><th className="p-3.5">AMOUNT</th><th className="p-3.5">DATE</th></tr></thead>
          <tbody className="divide-y divide-border-hairline font-mono text-mono-sm">
            {txs.map(t => <tr key={t.transaction_id}><td className="p-3.5">#{t.transaction_id}</td><td className="p-3.5 uppercase">{t.tx_type}</td><td className="p-3.5 uppercase">{t.currency}</td><td className="p-3.5 text-success">{t.amount}</td><td className="p-3.5 text-muted">{new Date(t.created_at).toLocaleDateString()}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
