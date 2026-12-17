import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet, apiPost } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function ArtistProfilePage() {
  const { id } = useParams();
  const { currentUser } = useUser();
  const [art, setArt] = useState<any>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  const load = () => {
    apiGet<any>("/traders/" + id).then(setArt).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [id]);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !id) return;
    if (rating < 1) { setErr("Please select at least 1 star."); return; }
    setErr("");
    setSubmitting(true);
    try {
      await apiPost(`/traders/${id}/reviews`, {
        reviewer_id: currentUser.trader_id,
        rating,
        comment: comment.trim() || null,
      });
      setComment("");
      setRating(0);
      load();
    } catch (e: any) {
      setErr(e?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  }

  if (!art) return <div className="font-mono text-mono-md text-muted">Loading artist dossier...</div>;

  const canReview = currentUser && currentUser.trader_id !== art.trader_id;

  return (
    <div className="flex flex-col gap-6 max-w-[1440px] mx-auto">
      <Link to="/artists" className="font-mono text-mono-sm text-muted hover:text-accent">← BACK TO ARTIST DIRECTORY</Link>
      <div className="bg-surface-container border border-border-hairline rounded p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <h1 className="font-headline text-headline-lg font-bold">@{art.username}</h1>
            {art.is_verified && <span className="px-2 py-0.5 rounded-sm bg-accent-container text-on-accent-container font-mono text-mono-sm">VERIFIED ARTIST</span>}
            {art.accepting_commissions && <span className="px-2 py-0.5 rounded-sm bg-surface-container-high font-mono text-mono-sm text-primary">OPEN FOR COMMISSIONS</span>}
          </div>
          <p className="font-mono text-mono-sm text-accent">{art.specialty || "Aviation Livery Designer"}</p>
          <p className="text-body-md text-on-surface-variant max-w-2xl">{art.bio || "Verified Aeronautica creator."}</p>
        </div>
        <Link to={`/commissions/new?artist=${art.trader_id}`} className="h-9 px-4 rounded bg-primary text-on-primary text-label-lg font-semibold inline-flex items-center self-start">Commission Artist</Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="bg-surface-container border border-border-hairline rounded p-4"><div className="text-mono-sm text-muted">PUBLIC LIVERIES</div><div className="text-headline-md font-bold mt-1">{art.public_liveries ?? art.liveries?.length ?? 0}</div></div>
        <div className="bg-surface-container border border-border-hairline rounded p-4"><div className="text-mono-sm text-muted">UNITS SOLD</div><div className="text-headline-md font-bold mt-1">{art.total_units_sold ?? 0}</div></div>
        <div className="bg-surface-container border border-border-hairline rounded p-4"><div className="text-mono-sm text-muted">COMMISSIONS DONE</div><div className="text-headline-md font-bold mt-1">{art.completed_commissions ?? 0}</div></div>
        <div className="bg-surface-container border border-border-hairline rounded p-4"><div className="text-mono-sm text-muted">AVG RATING</div><div className="text-headline-md font-bold mt-1 text-accent">{art.avg_rating ? Number(art.avg_rating).toFixed(1) : "5.0"} ★</div></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm font-bold">Published Portfolio ({art.liveries?.length || 0})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(art.liveries || []).map((l: any) => (
              <Link key={l.livery_id} to={`/liveries/${l.livery_id}`} className="group bg-surface-container border border-border-hairline hover:border-primary rounded overflow-hidden flex flex-col transition-transform duration-200 hover:scale-[1.02]">
                <div className="aspect-video bg-surface-container-high border-b border-border-hairline flex items-center justify-center overflow-hidden">
                  {l.primary_image ? <img src={l.primary_image} alt={l.name} className="w-full h-full object-cover" /> : <span className="font-mono text-mono-sm text-muted">PREVIEW</span>}
                </div>
                <div className="p-3.5 flex flex-col gap-1">
                  <span className="font-mono text-mono-sm text-muted">{l.status}</span>
                  <span className="text-title-sm font-semibold thick-bar-slide w-fit">{l.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm font-bold">Client Reviews ({art.reviews?.length || 0})</h2>
          {canReview && (
            <form onSubmit={submitReview} className="bg-surface-container border border-border-hairline rounded p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-muted">LEAVE A REVIEW</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`text-lg leading-none transition-colors ${n <= rating ? "text-accent" : "text-muted/40 hover:text-accent/70"}`}
                      aria-label={`Rate ${n} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                rows={2}
                placeholder="Share your experience with this artist..."
                className="w-full px-2.5 py-2 rounded bg-surface border border-border-hairline text-body-sm resize-none"
              />
              {err && <p className="font-mono text-mono-sm text-accent">{err}</p>}
              <button
                type="submit"
                disabled={submitting || rating < 1}
                className="h-8 px-3 rounded bg-primary text-on-primary text-label-lg font-semibold disabled:opacity-50"
              >
                {submitting ? "Posting..." : "Post Review"}
              </button>
            </form>
          )}
          <div className="bg-surface-container border border-border-hairline rounded divide-y divide-border-hairline">
            {(art.reviews || []).length ? art.reviews.map((r: any) => (
              <div key={r.review_id} className="p-3.5 flex flex-col gap-1">
                <div className="flex justify-between font-mono text-mono-sm"><span>@{r.reviewer_username}</span><span className="text-base tracking-wider leading-none"><span className="text-accent">{"★".repeat(r.rating)}</span><span className="text-muted/40">{"★".repeat(Math.max(0, 5 - r.rating))}</span></span></div>
                <p className="text-body-sm text-on-surface-variant">{r.comment}</p>
              </div>
            )) : <div className="p-4 font-mono text-mono-sm text-muted">No reviews recorded yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
