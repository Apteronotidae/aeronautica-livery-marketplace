import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiGet } from "../lib/api";

export default function EditLiveryPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [status, setStatus] = useState("public");
  const [assetId, setAssetId] = useState("");
  const [desc, setDesc] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  useEffect(() => { apiGet<any>("/liveries/" + id).then(d => { setName(d.name || ""); setStatus(d.status || "public"); setAssetId(d.roblox_asset_id || ""); setDesc(d.description || ""); setImageUrl(d.primary_image || ""); }).catch(() => {}); }, [id]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/liveries/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, status, roblox_asset_id: assetId || null, description: desc, image_url: imageUrl.trim() || undefined }) });
    nav("/my-liveries");
  }
  async function remove() {
    await fetch("/api/liveries/" + id, { method: "DELETE" });
    nav("/my-liveries");
  }
  return (
    <div className="flex flex-col gap-5 max-w-[820px] mx-auto">
      <Link to="/my-liveries" className="font-mono text-mono-sm text-muted hover:text-accent">← BACK TO MY LIVERIES</Link>
      <h1 className="font-headline text-headline-lg font-bold">Edit Livery #{id}</h1>
      <form onSubmit={save} className="bg-surface-container border border-border-hairline rounded p-5 flex flex-col gap-4">
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">TITLE</span><input value={name} onChange={e=>setName(e.target.value)} className="h-9 px-3 rounded bg-surface border border-border-hairline text-body-sm" /></label>
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">VISIBILITY STATUS</span><select value={status} onChange={e=>setStatus(e.target.value)} className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm"><option value="public">public</option><option value="unlisted">unlisted</option><option value="draft">draft</option></select></label>
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">ROBLOX ASSET ID</span><input value={assetId} onChange={e=>setAssetId(e.target.value)} className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" /></label>
        <label className="flex flex-col gap-1"><span className="font-mono text-mono-sm text-muted">DESCRIPTION</span><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={4} className="p-3 rounded bg-surface border border-border-hairline text-body-sm" /></label>
        <label className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-muted">THUMBNAIL IMAGE URL</span>
          <input value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://i.ibb.co/... (optional)" className="h-9 px-3 rounded bg-surface border border-border-hairline font-mono text-mono-sm" />
          {imageUrl && <img src={imageUrl} alt="Thumbnail preview" className="mt-2 w-full max-w-sm aspect-video object-cover rounded border border-border-hairline" />}
        </label>
        <div className="flex items-center justify-between pt-2">
          <button type="button" onClick={remove} className="h-9 px-3 rounded border border-border-hairline font-mono text-mono-sm text-accent hover:bg-surface-container-high">Delete Livery</button>
          <button type="submit" className="h-9 px-4 rounded bg-primary text-on-primary text-label-lg font-semibold">Save Changes</button>
        </div>
      </form>
    </div>
  );
}
