import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function AdminConsolePage() {
  const { currentUser, refreshWallet } = useUser();
  const [tab, setTab] = useState<"aircraft" | "moderation" | "monitoring" | "ledger">("aircraft");
  const [data, setData] = useState<any>({ traders: [], liveries: [], orders: [], commissions: [], ledger: [], logs: [], aircrafts: [] });
  const [acName, setAcName] = useState("");
  const [acCat, setAcCat] = useState("Commercial");
  const [acIcao, setAcIcao] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editCat, setEditCat] = useState("");
  const [editIcao, setEditIcao] = useState("");
  const [acErr, setAcErr] = useState("");
  const [adjUser, setAdjUser] = useState("1");
  const [adjCurr, setAdjCurr] = useState("wingz_point");
  const [adjAmt, setAdjAmt] = useState("500");
  const [adjNote, setAdjNote] = useState("");

  const load = () => { if (!currentUser?.is_admin) return; apiGet<any>("/admin/overview").then(setData).catch(() => {}); };
  useEffect(() => { load(); }, [currentUser]);

  async function addAc(e: React.FormEvent) {
    e.preventDefault();
    setAcErr("");
    await apiPost("/admin/aircraft", { model_name: acName, category: acCat, icao_code: acIcao });
    setAcName(""); setAcIcao(""); load();
  }

  function startEdit(ac: any) {
    setAcErr("");
    setEditId(ac.aircraft_id);
    setEditName(ac.model_name || "");
    setEditCat(ac.category || "");
    setEditIcao(ac.icao_code || "");
  }

  async function saveEdit(id: number) {
    setAcErr("");
    const res = await fetch("/api/admin/aircraft/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model_name: editName, category: editCat, icao_code: editIcao })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setAcErr(err.error || "Failed to update aircraft");
      return;
    }
    setEditId(null);
    load();
  }

  async function deleteAc(ac: any) {
    setAcErr("");
    if (!confirm(`Delete aircraft "${ac.model_name}"?`)) return;
    const res = await fetch("/api/admin/aircraft/" + ac.aircraft_id, { method: "DELETE" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setAcErr(err.error || "Cannot delete aircraft while liveries or commissions reference it.");
      return;
    }
    load();
  }

  async function modUser(id: number, account_status: string) {
    await fetch("/api/admin/traders/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ account_status, admin_id: currentUser?.trader_id }) });
    load();
  }

  async function adjustWallet(e: React.FormEvent) {
    e.preventDefault();
    await apiPost("/admin/wallet-adjust", { trader_id: Number(adjUser), currency: adjCurr, amount: Number(adjAmt), notes: adjNote, admin_id: currentUser?.trader_id });
    setAdjNote(""); load(); refreshWallet();
  }

  if (!currentUser?.is_admin) {
    return (
      <div className="max-w-[1440px] mx-auto p-8 bg-surface-container border border-border-hairline rounded text-center">
        <h1 className="font-headline text-headline-lg font-bold text-accent">Access Denied</h1>
        <p className="text-body-md text-muted mt-2">This console is restricted to administrator accounts.</p>
      </div>
    );
  }

  async function toggleVerify(id: number, is_verified: boolean) {
    await fetch("/api/admin/traders/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_verified, admin_id: currentUser?.trader_id }) });
    load();
  }
  return (
    <div className="flex flex-col gap-5 max-w-[1440px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-headline text-headline-lg font-bold">Admin & Moderation Console</h1>
        <div className="flex gap-2 font-mono text-mono-sm">
          {(["aircraft", "moderation", "monitoring", "ledger"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={`h-8 px-3 rounded uppercase border ${tab === t ? "bg-accent-container border-accent text-on-accent-container" : "bg-surface-container border-border-hairline"}`}>{t}</button>
          ))}
        </div>
      </div>

      {tab === "aircraft" && (
        <div className="flex flex-col gap-4">
          <form onSubmit={addAc} className="bg-surface-container border border-border-hairline rounded p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <input value={acName} onChange={e => setAcName(e.target.value)} placeholder="Airframe model" required className="h-9 px-3 rounded bg-surface border border-border-hairline text-body-sm" />
            <input value={acCat} onChange={e => setAcCat(e.target.value)} placeholder="Category" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" />
            <input value={acIcao} onChange={e => setAcIcao(e.target.value)} placeholder="ICAO code" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" />
            <button type="submit" className="h-9 px-3 rounded bg-primary text-on-primary font-semibold">Register Airframe</button>
          </form>

          {acErr && <div className="font-mono text-mono-sm text-accent">{acErr}</div>}

          <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
            <div className="p-3.5 border-b border-border-hairline font-headline text-title-sm font-bold">
              Available Airframes ({(data.aircrafts || []).length})
            </div>
            <table className="w-full text-left font-mono text-mono-sm">
              <thead>
                <tr className="border-b border-border-hairline text-muted">
                  <th className="p-3">ID</th>
                  <th className="p-3">MODEL</th>
                  <th className="p-3">CATEGORY</th>
                  <th className="p-3">ICAO</th>
                  <th className="p-3 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {(data.aircrafts || []).map((ac: any, idx: number) => (
                  <tr key={ac.aircraft_id}>
                    <td className="p-3">#{idx + 1}</td>
                    {editId === ac.aircraft_id ? (
                      <>
                        <td className="p-2"><input value={editName} onChange={e => setEditName(e.target.value)} className="h-8 w-full px-2 rounded bg-surface border border-border-hairline font-sans text-body-sm" /></td>
                        <td className="p-2"><input value={editCat} onChange={e => setEditCat(e.target.value)} className="h-8 w-full px-2 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></td>
                        <td className="p-2"><input value={editIcao} onChange={e => setEditIcao(e.target.value)} className="h-8 w-full px-2 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></td>
                        <td className="p-3 text-right flex justify-end gap-3">
                          <button onClick={() => saveEdit(ac.aircraft_id)} className="text-primary hover:underline">SAVE</button>
                          <button onClick={() => setEditId(null)} className="text-muted hover:underline">CANCEL</button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-3 font-sans">{ac.model_name}</td>
                        <td className="p-3">{ac.category || "—"}</td>
                        <td className="p-3">{ac.icao_code || "—"}</td>
                        <td className="p-3 text-right flex justify-end gap-3">
                          <button onClick={() => startEdit(ac)} className="text-primary hover:underline">EDIT</button>
                          <button onClick={() => deleteAc(ac)} className="text-accent hover:underline">DELETE</button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
                {!(data.aircrafts || []).length && (
                  <tr><td colSpan={5} className="p-4 text-muted">No aircraft registered yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "moderation" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
            <div className="p-3.5 border-b border-border-hairline font-headline text-title-sm font-bold">Livery Moderation</div>
            <table className="w-full text-left font-mono text-mono-sm"><tbody className="divide-y divide-border-hairline">{data.liveries.map((l: any) => (<tr key={l.livery_id}><td className="p-3 font-sans">{l.name}</td><td className="p-3 uppercase">{l.status}</td><td className="p-3 flex gap-2"><button onClick={async () => { if (!confirm("Delete livery \"" + l.name + "\"?")) return; await fetch("/api/admin/liveries/" + l.livery_id, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason: "Removed inappropriate livery" }) }); load(); }} className="text-accent hover:underline">DELETE</button></td></tr>))}</tbody></table>
          </div>
          <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
            <div className="p-3.5 border-b border-border-hairline font-headline text-title-sm font-bold">User Accounts</div>
            <table className="w-full text-left font-mono text-mono-sm"><tbody className="divide-y divide-border-hairline">{data.traders.map((t: any) => (<tr key={t.trader_id}><td className="p-3">@{t.username}</td><td className="p-3 uppercase">{t.account_status}</td><td className="p-3">{t.is_verified ? <span className="text-primary font-semibold">VERIFIED</span> : <span className="text-muted">UNVERIFIED</span>}</td><td className="p-3 flex gap-3"><button onClick={() => toggleVerify(t.trader_id, !t.is_verified)} className="text-primary font-semibold">{t.is_verified ? "UNVERIFY" : "VERIFY"}</button><button onClick={() => modUser(t.trader_id, "active")} className="text-primary">ACTIVATE</button><button onClick={() => modUser(t.trader_id, "suspended")} className="text-accent">SUSPEND</button></td></tr>))}</tbody></table>
          </div>
        </div>
      )}

      {tab === "monitoring" && (
        <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
          <table className="w-full text-left font-mono text-mono-sm">
            <thead><tr className="border-b border-border-hairline text-muted"><th className="p-3">ORDER</th><th className="p-3">LIVERY</th><th className="p-3">BUYER → SELLER</th><th className="p-3">STATUS</th></tr></thead>
            <tbody className="divide-y divide-border-hairline">{[...data.orders].sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime() || b.livery_order_id - a.livery_order_id).map((o: any, idx: number) => (<tr key={o.livery_order_id}><td className="p-3">#{idx + 1}</td><td className="p-3 font-sans">{o.livery_name}</td><td className="p-3">@{o.buyer} → @{o.seller}</td><td className="p-3 text-accent uppercase">{o.payment_status}</td></tr>))}</tbody>
          </table>
        </div>
      )}

      {tab === "ledger" && (
        <div className="flex flex-col gap-4">
          <form onSubmit={adjustWallet} className="bg-surface-container border border-border-hairline rounded p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
            <select value={adjUser} onChange={e => setAdjUser(e.target.value)} className="h-9 px-2.5 rounded bg-surface border border-border-hairline font-mono text-mono-sm">{data.traders.map((t: any) => <option key={t.trader_id} value={t.trader_id}>@{t.username}</option>)}</select>
            <select value={adjCurr} onChange={e => setAdjCurr(e.target.value)} className="h-9 px-2.5 rounded bg-surface border border-border-hairline font-mono text-mono-sm"><option value="wingz_point">wingz_point</option><option value="cash">cash</option></select>
            <input value={adjAmt} onChange={e => setAdjAmt(e.target.value)} type="number" step="0.01" className="h-9 px-2.5 rounded bg-surface border border-border-hairline font-mono text-mono-sm" />
            <input value={adjNote} onChange={e => setAdjNote(e.target.value)} placeholder="Audit reason" className="h-9 px-2.5 rounded bg-surface border border-border-hairline text-body-sm" />
            <button type="submit" className="h-9 px-3 rounded bg-primary text-on-primary font-semibold">Adjust Balance</button>
          </form>
          <div className="bg-surface-container border border-border-hairline rounded overflow-x-auto">
            <table className="w-full text-left font-mono text-mono-sm"><tbody className="divide-y divide-border-hairline">{[...data.ledger].sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime() || b.tx_id - a.tx_id).map((tx: any, idx: number) => (<tr key={tx.tx_id}><td className="p-3">#{idx + 1}</td><td className="p-3">@{tx.username}</td><td className="p-3 uppercase">{tx.tx_type}</td><td className="p-3">{tx.amount} {tx.currency}</td><td className="p-3 font-sans">{tx.notes}</td></tr>))}</tbody></table>
          </div>
        </div>
      )}
    </div>
  );
}
