import { Router } from "express";
import { pool } from "../db";
const router = Router();
router.get("/", async (req, res) => {
  const { aircraft_id, creator_id, status = "public", q } = req.query;
  const params: any[] = []; const where: string[] = [];
  if (status && status !== "all") { params.push(status); where.push(`l.status = $${params.length}`); }
  if (aircraft_id) { params.push(aircraft_id); where.push(`l.compatible_aircraft = $${params.length}`); }
  if (creator_id) { params.push(creator_id); where.push(`l.creator_id = $${params.length}`); }
  if (q) { params.push(`%${q}%`); where.push(`l.name ILIKE $${params.length}`); }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const sql = `SELECT l.*, a.model_name AS aircraft_name, a.category AS aircraft_category, t.username AS creator_username, t.is_verified AS creator_verified, img.image_url AS primary_image, COALESCE((SELECT json_agg(po ORDER BY po.option_group, po.option_id) FROM livery_price_options po WHERE po.livery_id = l.livery_id), '[]') AS price_options FROM liveries l JOIN aircrafts a ON a.aircraft_id = l.compatible_aircraft JOIN traders t ON t.trader_id = l.creator_id LEFT JOIN livery_images img ON img.livery_id = l.livery_id AND img.is_primary = true ${w} ORDER BY l.created_at DESC`;
  const { rows } = await pool.query(sql, params);
  res.json(rows);
});
router.get("/:id", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT l.*, a.model_name AS aircraft_name, a.category AS aircraft_category, t.username AS creator_username, t.is_verified AS creator_verified FROM liveries l JOIN aircrafts a ON a.aircraft_id = l.compatible_aircraft JOIN traders t ON t.trader_id = l.creator_id WHERE l.livery_id = $1", [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: "Livery not found" });
    const imgs = await pool.query("SELECT * FROM livery_images WHERE livery_id = $1", [req.params.id]).catch(() => ({ rows: [] }));
    const prices = await pool.query("SELECT * FROM livery_price_options WHERE livery_id = $1", [req.params.id]).catch(() => ({ rows: [] }));
    res.json({ ...rows[0], images: imgs.rows, price_options: prices.rows });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});
router.post("/", async (req, res) => {
  const { creator_id, compatible_aircraft, name, roblox_asset_id, description, image_url, robux_price, wp_price, cash_price } = req.body;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const liv = (await client.query("INSERT INTO liveries (creator_id, compatible_aircraft, is_custom, name, status, roblox_asset_id, description) VALUES ($1,$2,false,$3,'public',$4,$5) RETURNING *", [creator_id, compatible_aircraft, name, roblox_asset_id || null, description || null])).rows[0];
    if (image_url) await client.query("INSERT INTO livery_images (livery_id, image_url, display_order, is_primary) VALUES ($1,$2,1,true)", [liv.livery_id, image_url]);
    if (Number(robux_price) > 0) await client.query("INSERT INTO livery_price_options (livery_id, option_group, currency, amount, is_negotiable) VALUES ($1,1,'robux',$2,true)", [liv.livery_id, Number(robux_price)]);
    if (Number(wp_price) > 0) await client.query("INSERT INTO livery_price_options (livery_id, option_group, currency, amount, is_negotiable) VALUES ($1,2,'wingz_point',$2,true)", [liv.livery_id, Number(wp_price)]);
    if (Number(cash_price) > 0) await client.query("INSERT INTO livery_price_options (livery_id, option_group, currency, amount, is_negotiable) VALUES ($1,3,'cash',$2,false)", [liv.livery_id, Number(cash_price)]);
    await client.query("COMMIT");
    res.json(liv);
  } catch (e: any) { await client.query("ROLLBACK"); res.status(400).json({ error: e.message }); } finally { client.release(); }
});
router.patch("/:id", async (req, res) => {
  const { name, status, roblox_asset_id, description, image_url } = req.body;
  const { rows } = await pool.query("UPDATE liveries SET name = COALESCE($1, name), status = COALESCE($2, status), roblox_asset_id = COALESCE($3, roblox_asset_id), description = COALESCE($4, description), updated_at = NOW() WHERE livery_id = $5 RETURNING *", [name, status, roblox_asset_id, description, req.params.id]);
  if (typeof image_url === "string" && image_url.trim()) {
    const upd = await pool.query("UPDATE livery_images SET image_url = $1 WHERE livery_id = $2 AND is_primary = true", [image_url.trim(), req.params.id]);
    if (upd.rowCount === 0) {
      await pool.query("INSERT INTO livery_images (livery_id, image_url, display_order, is_primary) VALUES ($1,$2,1,true)", [req.params.id, image_url.trim()]);
    }
  }
  res.json(rows[0] || null);
});
router.delete("/:id", async (req, res) => {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("DELETE FROM livery_images WHERE livery_id = $1", [req.params.id]);
    await c.query("DELETE FROM livery_price_options WHERE livery_id = $1", [req.params.id]);
    await c.query("DELETE FROM liveries WHERE livery_id = $1", [req.params.id]);
    await c.query("COMMIT");
    res.json({ ok: true });
  } catch (e: any) { await c.query("ROLLBACK"); res.status(400).json({ error: e.message }); } finally { c.release(); }
});
router.get("/analytics/:traderId", async (req, res) => {
  const { rows } = await pool.query(`SELECT l.livery_id, l.name, l.status, a.model_name AS aircraft_name, COUNT(o.livery_order_id)::int AS orders_count, COALESCE(SUM(o.paid_robux), 0)::numeric AS robux_earned, COALESCE(SUM(o.paid_wingz_point), 0)::numeric AS wp_earned, COALESCE(SUM(o.paid_cash), 0)::numeric AS cash_earned FROM liveries l JOIN aircrafts a ON a.aircraft_id = l.compatible_aircraft LEFT JOIN livery_orders o ON o.livery_id = l.livery_id WHERE l.creator_id = $1 GROUP BY l.livery_id, a.model_name ORDER BY robux_earned DESC, l.livery_id DESC`, [req.params.traderId]);
  res.json(rows);
});
export default router;
