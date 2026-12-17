import { Router } from "express";
import { pool } from "../db";
const router = Router();
router.get("/", async (req, res) => {
  const { trader_id } = req.query;
  const { rows } = await pool.query(`SELECT o.*, l.name AS livery_name, l.creator_id, b.username AS buyer_username, c.username AS creator_username FROM livery_offers o JOIN liveries l ON l.livery_id = o.livery_id JOIN traders b ON b.trader_id = o.buyer_id JOIN traders c ON c.trader_id = l.creator_id ${trader_id ? "WHERE o.buyer_id = $1 OR l.creator_id = $1" : ""} ORDER BY o.created_at DESC`, trader_id ? [trader_id] : []);
  res.json(rows);
});
router.post("/", async (req, res) => {
  const { livery_id, buyer_id, proposed_by, quantity, robux_amount, wingz_point_amount, cash_amount } = req.body;
  const { rows } = await pool.query("INSERT INTO livery_offers (livery_id, buyer_id, proposed_by, quantity, robux_amount, wingz_point_amount, cash_amount, status, expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7,'pending', NOW() + INTERVAL '7 days') RETURNING *", [livery_id, buyer_id, proposed_by || "buyer", quantity || 1, robux_amount || 0, wingz_point_amount || 0, cash_amount || 0]);
  res.json(rows[0]);
});
router.patch("/:id", async (req, res) => {
  const { status, actor_id } = req.body;
  const check = await pool.query(
    "SELECT o.buyer_id, o.proposed_by, l.creator_id FROM livery_offers o JOIN liveries l ON l.livery_id = o.livery_id WHERE o.offer_id = $1",
    [req.params.id]
  );
  if (!check.rows[0]) return res.status(404).json({ error: "Offer not found" });
  const offer = check.rows[0];
  const proposerId = offer.proposed_by === "creator" ? offer.creator_id : offer.buyer_id;
  if (actor_id && Number(actor_id) === Number(proposerId)) {
    return res.status(403).json({ error: "You cannot accept or reject your own offer." });
  }
  const { rows } = await pool.query("UPDATE livery_offers SET status = $1 WHERE offer_id = $2 RETURNING *", [status, req.params.id]);
  res.json(rows[0]);
});
export default router;
