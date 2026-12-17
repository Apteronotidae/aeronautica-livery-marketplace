import { Router } from "express";
import { pool } from "../db";
const router = Router();
router.get("/", async (_req, res) => {
  const { rows } = await pool.query("SELECT t.*, s.total_liveries, s.public_liveries, s.completed_commissions, s.total_units_sold, s.avg_rating, s.review_count FROM traders t LEFT JOIN artist_stats s ON s.trader_id = t.trader_id WHERE t.account_status = 'active' ORDER BY t.is_verified DESC, t.username ASC");
  res.json(rows);
});
router.get("/:id", async (req, res) => {
  const t = await pool.query("SELECT t.*, s.total_liveries, s.public_liveries, s.completed_commissions, s.total_units_sold, s.avg_rating, s.review_count FROM traders t LEFT JOIN artist_stats s ON s.trader_id = t.trader_id WHERE t.trader_id = $1", [req.params.id]);
  if (!t.rows.length) return res.status(404).json({ error: "Not found" });
  const l = await pool.query("SELECT l.*, img.image_url AS primary_image FROM liveries l LEFT JOIN livery_images img ON img.livery_id = l.livery_id AND img.is_primary = true WHERE l.creator_id = $1 ORDER BY l.created_at DESC", [req.params.id]);
  const r = await pool.query("SELECT r.*, rev.username AS reviewer_username FROM trader_reviews r JOIN traders rev ON rev.trader_id = r.reviewer_id WHERE r.artist_id = $1 ORDER BY r.created_at DESC", [req.params.id]);
  res.json({ ...t.rows[0], liveries: l.rows, reviews: r.rows });
});
router.get("/:id/wallet", async (req, res) => {
  const w = await pool.query("SELECT * FROM user_wallets WHERE trader_id = $1", [req.params.id]);
  if (!w.rows.length) return res.status(404).json({ error: "Wallet not found" });
  const tx = await pool.query("SELECT * FROM wallet_transactions WHERE wallet_id = $1 ORDER BY created_at DESC LIMIT 100", [w.rows[0].wallet_id]);
  res.json({ wallet: w.rows[0], transactions: tx.rows });
});
router.patch("/:id", async (req, res) => { const { bio, specialty, accepting_commissions } = req.body; const { rows } = await pool.query("UPDATE traders SET bio = COALESCE($1, bio), specialty = COALESCE($2, specialty), accepting_commissions = COALESCE($3, accepting_commissions) WHERE trader_id = $4 RETURNING *", [bio, specialty, accepting_commissions, req.params.id]); res.json(rows[0]); });

router.post("/:id/reviews", async (req, res) => {
  const { reviewer_id, rating, comment, livery_id, commission_id } = req.body;
  const artist_id = Number(req.params.id);
  if (!reviewer_id || !rating) return res.status(400).json({ error: "reviewer_id and rating are required" });
  if (Number(reviewer_id) === artist_id) return res.status(400).json({ error: "You cannot review yourself" });
  try {
    const { rows } = await pool.query(
      `INSERT INTO trader_reviews (reviewer_id, artist_id, livery_id, commission_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [reviewer_id, artist_id, livery_id || null, commission_id || null, Number(rating), comment || null]
    );
    res.status(201).json(rows[0]);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
