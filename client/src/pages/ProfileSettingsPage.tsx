import { useEffect, useState } from "react";
import { useUser } from "../context/UserContext";

export default function ProfileSettingsPage() {
  const { currentUser } = useUser();
  const [specialty, setSpecialty] = useState("");
  const [bio, setBio] = useState("");
  const [accepting, setAccepting] = useState(true);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!currentUser) return;
    setSpecialty(currentUser.specialty || "");
    setBio(currentUser.bio || "");
    setAccepting(Boolean(currentUser.accepting_commissions));
  }, [currentUser]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    await fetch("/api/traders/" + currentUser.trader_id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ specialty, bio, accepting_commissions: accepting }) });
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }
  return (
    <div className="flex flex-col gap-5 max-w-[820px] mx-auto">
      <h1 className="font-headline text-headline-lg font-bold">Profile Settings</h1>
      <form onSubmit={save} className="bg-surface-container border border-border-hairline rounded p-5 flex flex-col gap-4">
        <div className="font-mono text-mono-sm text-muted">ACCOUNT: @{currentUser?.username}</div>
        <input value={specialty} onChange={e => setSpecialty(e.target.value)} placeholder="Specialty" className="h-9 px-3 rounded bg-surface border border-border-hairline text-body-sm" />
        <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3} placeholder="Studio bio" className="p-3 rounded bg-surface border border-border-hairline text-body-sm" />
        <label className="flex items-center gap-2 font-mono text-mono-sm"><input type="checkbox" checked={accepting} onChange={e => setAccepting(e.target.checked)} /> ACCEPTING COMMISSIONS</label>
        <button type="submit" className="h-9 px-4 rounded bg-primary text-on-primary font-semibold self-end">{saved ? "Saved!" : "Save Settings"}</button>
      </form>
    </div>
  );
}
