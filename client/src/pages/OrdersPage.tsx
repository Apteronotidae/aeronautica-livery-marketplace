import { useEffect, useState } from "react";
import { apiGet, apiPatch } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function OrdersPage() {
  const { currentUser } = useUser();
  const [rows, setRows] = useState<any[]>([]);
  const load = () => {
    const q = currentUser ? "?trader_id=" + currentUser.trader_id : "";
    apiGet<any[]>("/orders" + q).then(setRows).catch(() => {});
  };
  const confirmOrder = async (id: number) => {
    if (!currentUser) return;
    await apiPatch("/orders/" + id + "/confirm", { trader_id: currentUser.trader_id });
    load();
  };
  useEffect(() => { load(); }, [currentUser]);
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <h1 className="font-headline text-headline-lg font-bold">My Orders</h1>
      <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b border-border-hairline font-mono text-mono-sm text-muted"><th className="p-3.5">ORDER</th><th className="p-3.5">LIVERY</th><th className="p-3.5">AIRCRAFT</th><th className="p-3.5">PARTIES</th><th className="p-3.5">TOTAL</th><th className="p-3.5">STATUS</th></tr></thead>
          <tbody className="divide-y divide-border-hairline text-body-md">
            {rows.map((o, i) => (
              <tr key={o.livery_order_id}><td className="p-3.5 font-mono">#{rows.length - i}</td><td className="p-3.5 font-semibold">{o.livery_name}</td><td className="p-3.5 font-mono text-mono-sm">{o.model_name}</td><td className="p-3.5 font-mono text-mono-sm">@{o.buyer} ← @{o.seller}</td><td className="p-3.5 font-mono text-success">{Number(o.total_robux) > 0 ? `R$ ${o.total_robux}` : Number(o.total_wingz_point) > 0 ? `${o.total_wingz_point} WP` : `$${o.total_cash}`}</td><td className="p-3.5 font-mono text-mono-sm uppercase">
                  {o.payment_status === "completed" ? (
                    <span className="text-success">COMPLETED</span>
                  ) : (() => {
                    const isBuyer = o.buyer_id === currentUser?.trader_id;
                    const iConfirmed = isBuyer ? o.buyer_confirmed : o.seller_confirmed;
                    return iConfirmed ? (
                      <span className="text-muted">WAITING ({isBuyer ? "SELLER" : "BUYER"})</span>
                    ) : (
                      <button type="button" onClick={() => confirmOrder(o.livery_order_id)} className="px-2.5 py-1 rounded bg-primary text-on-primary text-label-sm font-semibold hover:bg-on-surface-variant">
                        CONFIRM
                      </button>
                    );
                  })()}
                </td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
