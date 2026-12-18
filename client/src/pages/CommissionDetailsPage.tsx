import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet, apiPost, apiPatch } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function CommissionDetailsPage() {
  const { id } = useParams();
  const { currentUser } = useUser();
  const [c, setC] = useState<any>(null);
  const [forbidden, setForbidden] = useState(false);
  const [ver, setVer] = useState("v1.0-WIP");
  const [img, setImg] = useState("");
  const [assetId, setAssetId] = useState("");

  const load = () => {
    if (!currentUser) return;
    setForbidden(false);
    apiGet<any>(`/commissions/${id}?trader_id=${currentUser.trader_id}`)
      .then(setC)
      .catch(() => {
        setC(null);
        setForbidden(true);
      });
  };

  useEffect(() => {
    load();
  }, [id, currentUser?.trader_id]);

  async function addDelivery(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    await apiPost(`/commissions/${id}/deliveries`, {
      version_label: ver,
      preview_image_url: img,
      roblox_asset_id: assetId.trim() || null,
      trader_id: currentUser.trader_id,
    });
    setImg("");
    setAssetId("");
    load();
  }

  async function updateStatus(status: string) {
    if (!currentUser) return;
    await apiPatch("/commissions/" + id, {
      status,
      trader_id: currentUser.trader_id,
    });
    load();
  }

  async function reviewDelivery(deliveryId: number, approval_status: "approved" | "rejected") {
    if (!currentUser) return;
    await apiPatch(`/commissions/${id}/deliveries/${deliveryId}`, {
      approval_status,
      trader_id: currentUser.trader_id,
    });
    load();
  }

  if (forbidden) {
    return (
      <div className="flex flex-col gap-4 max-w-[1200px] mx-auto">
        <Link to="/commissions" className="font-mono text-mono-sm text-muted hover:text-accent">← BACK TO COMMISSIONS</Link>
        <div className="bg-surface-container border border-border-hairline rounded p-6">
          <h1 className="font-headline text-headline-md font-bold text-accent">Access Denied</h1>
          <p className="text-body-sm text-muted mt-1">You can only view commissions where you are the client or the assigned artist.</p>
        </div>
      </div>
    );
  }

  if (!c) return <div className="font-mono text-mono-md text-muted">Loading commission...</div>;

  const isArtist = currentUser?.trader_id === c.artist_id;
  const isClient = currentUser?.trader_id === c.client_id;

  return (
    <div className="flex flex-col gap-6 max-w-[1200px] mx-auto">
      <Link to="/commissions" className="font-mono text-mono-sm text-muted hover:text-accent">← BACK TO COMMISSIONS</Link>
      <div className="bg-surface-container border border-border-hairline rounded p-5 flex justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-accent uppercase">#{c.commission_id} · {c.status}</span>
          <h1 className="font-headline text-headline-md font-bold mt-1">{c.description}</h1>
          <p className="font-mono text-mono-sm text-muted mt-1">{c.aircraft_name} · @{c.client_username} → @{c.artist_username} · R$ {c.offered_price_robux}</p>
        </div>
        {isArtist && (
          <div className="flex gap-2 font-mono text-mono-sm">
            <button onClick={() => updateStatus("in_progress")} className="h-8 px-3 rounded border border-border-hairline">START</button>
            <button onClick={() => updateStatus("completed")} className="h-8 px-3 rounded bg-primary text-on-primary font-semibold">COMPLETE</button>
          </div>
        )}
      </div>
      {isArtist && (
        <form onSubmit={addDelivery} className="bg-surface-container border border-border-hairline rounded p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-muted uppercase">Version Label</span>
            <input value={ver} onChange={e => setVer(e.target.value)} className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-muted uppercase">Preview Image URL</span>
            <input value={img} onChange={e => setImg(e.target.value)} placeholder="WIP / Final render URL" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" required />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-muted uppercase">Roblox Asset ID</span>
            <input value={assetId} onChange={e => setAssetId(e.target.value)} placeholder="e.g. 90876828" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" />
          </label>
          <button type="submit" className="h-9 px-3 rounded bg-primary text-on-primary text-label-lg font-semibold">Upload Delivery</button>
        </form>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(c.deliveries || []).map((d: any) => (
          <div key={d.delivery_id} className="bg-surface-container border border-border-hairline rounded overflow-hidden">
            {d.preview_image_url && <img src={d.preview_image_url} alt={d.version_label} className="w-full aspect-video object-cover" />}
            <div className="p-3.5 flex items-center justify-between gap-2 font-mono text-mono-sm">
              <div className="flex flex-col"><span>{d.version_label}</span>{d.roblox_asset_id && <span className="text-muted text-xs">Asset ID: {d.roblox_asset_id}</span>}</div>
              <div className="flex items-center gap-2">
                {isClient && d.approval_status === "pending" && (
                  <>
                    <button onClick={() => reviewDelivery(d.delivery_id, "approved")} className="h-7 px-2.5 rounded bg-primary text-on-primary font-semibold">APPROVE</button>
                    <button onClick={() => reviewDelivery(d.delivery_id, "rejected")} className="h-7 px-2.5 rounded border border-border-hairline text-accent font-semibold">REJECT</button>
                  </>
                )}
                <span className="text-accent uppercase">{d.approval_status}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
