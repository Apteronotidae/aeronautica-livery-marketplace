import { Router } from "express";
import { pool } from "../db";
const router = Router();
router.get("/", async (_req, res) => {
  const { rows } = await pool.query("SELECT a.*, COUNT(l.livery_id)::int AS livery_count FROM aircrafts a LEFT JOIN liveries l ON l.compatible_aircraft = a.aircraft_id AND l.status = 'public' GROUP BY a.aircraft_id ORDER BY a.model_name ASC");
  res.json(rows);
});
router.get("/:id", async (req, res) => {
  const a = await pool.query("SELECT * FROM aircrafts WHERE aircraft_id = $1", [req.params.id]);
  if (!a.rows.length) return res.status(404).json({ error: "Not found" });
  const l = await pool.query("SELECT l.*, t.username AS creator_username, t.is_verified AS creator_verified FROM liveries l JOIN traders t ON t.trader_id = l.creator_id WHERE l.compatible_aircraft = $1 AND l.status = 'public' ORDER BY l.created_at DESC", [req.params.id]);
  res.json({ ...a.rows[0], liveries: l.rows });
});
export default router;
