import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet, apiPost, apiPatch } from "../lib/api";

export default function CommissionDetailsPage() {
  const { id } = useParams();
  const [c, setC] = useState<any>(null);
  const [ver, setVer] = useState("v1.0-WIP");
  const [img, setImg] = useState("");
  const load = () => apiGet<any>("/commissions/" + id).then(setC).catch(() => {});
  useEffect(() => { load(); }, [id]);
  async function addDelivery(e: React.FormEvent) {
    e.preventDefault();
    await apiPost(`/commissions/${id}/deliveries`, { version_label: ver, preview_image_url: img });
    setImg(""); load();
  }
  async function updateStatus(status: string) {
    await apiPatch("/commissions/" + id, { status });
    load();
  }
  if (!c) return <div className="font-mono text-mono-md text-muted">Loading commission...</div>;
  return (
    <div className="flex flex-col gap-6 max-w-[1200px] mx-auto">
      <Link to="/commissions" className="font-mono text-mono-sm text-muted hover:text-accent">← BACK TO COMMISSIONS</Link>
      <div className="bg-surface-container border border-border-hairline rounded p-5 flex justify-between gap-4">
        <div><span className="font-mono text-mono-sm text-accent uppercase">#{c.commission_id} · {c.status}</span><h1 className="font-headline text-headline-md font-bold mt-1">{c.description}</h1><p className="font-mono text-mono-sm text-muted mt-1">{c.aircraft_name} · @{c.client_username} → @{c.artist_username} · R$ {c.offered_price_robux}</p></div>
        <div className="flex gap-2 font-mono text-mono-sm"><button onClick={() => updateStatus("in_progress")} className="h-8 px-3 rounded border border-border-hairline">START</button><button onClick={() => updateStatus("completed")} className="h-8 px-3 rounded bg-primary text-on-primary font-semibold">COMPLETE</button></div>
      </div>
      <form onSubmit={addDelivery} className="bg-surface-container border border-border-hairline rounded p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted uppercase">Version Label</span><input value={ver} onChange={e => setVer(e.target.value)} className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></label>
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted uppercase">Preview Image URL</span><input value={img} onChange={e => setImg(e.target.value)} placeholder="WIP / Final render URL" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" required /></label>
        <button type="submit" className="h-9 px-3 rounded bg-primary text-on-primary text-label-lg font-semibold">Upload Delivery</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(c.deliveries || []).map((d: any) => (<div key={d.delivery_id} className="bg-surface-container border border-border-hairline rounded overflow-hidden">{d.preview_image_url && <img src={d.preview_image_url} alt={d.version_label} className="w-full aspect-video object-cover" />}<div className="p-3.5 flex justify-between font-mono text-mono-sm"><span>{d.version_label}</span><span className="text-accent uppercase">{d.approval_status}</span></div></div>))}
      </div>
    </div>
  );
}
