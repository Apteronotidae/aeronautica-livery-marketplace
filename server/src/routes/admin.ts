import { Router } from "express";
import { pool } from "../db";
const router = Router();
router.get("/overview", async (_req, res) => {
  const [traders, liveries, orders, comms, ledger, logs, aircrafts] = await Promise.all([
    pool.query("SELECT * FROM traders ORDER BY trader_id ASC"),
    pool.query("SELECT l.*, t.username AS creator_username, a.model_name AS aircraft_name FROM liveries l JOIN traders t ON t.trader_id = l.creator_id JOIN aircrafts a ON a.aircraft_id = l.compatible_aircraft ORDER BY l.livery_id DESC"),
    pool.query("SELECT * FROM livery_order_details ORDER BY created_at DESC LIMIT 50"),
    pool.query("SELECT c.*, cl.username AS client_username, ar.username AS artist_username FROM commissions c JOIN traders cl ON cl.trader_id = c.client_id JOIN traders ar ON ar.trader_id = c.artist_id ORDER BY c.created_at DESC"),
    pool.query("SELECT wt.*, t.username FROM wallet_transactions wt JOIN user_wallets uw ON uw.wallet_id = wt.wallet_id JOIN traders t ON t.trader_id = uw.trader_id ORDER BY wt.created_at DESC LIMIT 100"),
    pool.query("SELECT * FROM moderation_logs ORDER BY created_at DESC LIMIT 50"),
    pool.query("SELECT * FROM aircrafts ORDER BY model_name ASC")
  ]);
  res.json({ traders: traders.rows, liveries: liveries.rows, orders: orders.rows, commissions: comms.rows, ledger: ledger.rows, logs: logs.rows, aircrafts: aircrafts.rows });
});
router.post("/aircraft", async (req, res) => {
  const { model_name, category, icao_code, role_summary, template_spec } = req.body;
  const { rows } = await pool.query("INSERT INTO aircrafts (model_name, category, icao_code, role_summary, template_spec) VALUES ($1,$2,$3,$4,$5) RETURNING *", [model_name, category, icao_code, role_summary, template_spec || "4K UV-MAP"]);
  res.json(rows[0]);
});
router.patch("/liveries/:id", async (req, res) => {
  const { status, reason, admin_id } = req.body;
  const { rows } = await pool.query("UPDATE liveries SET status = $1, moderation_reason = $2 WHERE livery_id = $3 RETURNING *", [status, reason || null, req.params.id]);
  await pool.query("INSERT INTO moderation_logs (admin_id, target_type, target_id, action, reason) VALUES ($1,'livery',$2,$3,$4)", [admin_id || 1, req.params.id, status, reason || "Admin update"]);
  res.json(rows[0]);
});
router.patch("/traders/:id", async (req, res) => {
  const { account_status, is_verified, reason, admin_id } = req.body;
  const { rows } = await pool.query("UPDATE traders SET account_status = COALESCE($1, account_status), is_verified = COALESCE($2, is_verified), moderation_reason = $3 WHERE trader_id = $4 RETURNING *", [account_status, is_verified, reason || null, req.params.id]);
  await pool.query("INSERT INTO moderation_logs (admin_id, target_type, target_id, action, reason) VALUES ($1,'trader',$2,$3,$4)", [admin_id || 1, req.params.id, account_status || "verify", reason || "Admin update"]);
  res.json(rows[0]);
});
router.post("/wallet-adjust", async (req, res) => {
  const { trader_id, currency, amount, notes, admin_id } = req.body;
  const amt = Number(amount);
  const col = currency === "cash" ? "cash" : "wingz_point";
  const w = (await pool.query(`UPDATE user_wallets SET ${col} = ${col} + $1 WHERE trader_id = $2 RETURNING wallet_id`, [amt, trader_id])).rows[0];
  if (w) await pool.query("INSERT INTO wallet_transactions (wallet_id, currency, amount, tx_type, reference_type, notes, admin_id) VALUES ($1,$2,$3,'admin_adjustment','audit',$4,$5)", [w.wallet_id, currency, amt, notes || "Admin audit", admin_id || 1]);
  res.json({ ok: true });
});

router.delete("/liveries/:id", async (req, res) => {
  const { reason, admin_id } = req.body || {};
  const { rows } = await pool.query("DELETE FROM liveries WHERE livery_id = $1 RETURNING livery_id, name", [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: "Livery not found" });
  await pool.query(
    "INSERT INTO moderation_logs (admin_id, target_type, target_id, action, reason) VALUES ($1,'livery',$2,'delete',$3)",
    [admin_id || 1, req.params.id, reason || `Deleted inappropriate livery: ${rows[0].name}`]
  );
  res.json({ ok: true, deleted: rows[0] });
});


router.patch("/aircraft/:id", async (req, res) => {
  const { model_name, category, icao_code, role_summary, template_spec } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE aircrafts
       SET model_name = COALESCE($1, model_name),
           category = COALESCE($2, category),
           icao_code = COALESCE($3, icao_code),
           role_summary = COALESCE($4, role_summary),
           template_spec = COALESCE($5, template_spec)
       WHERE aircraft_id = $6 RETURNING *`,
      [model_name, category, icao_code, role_summary, template_spec, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Aircraft not found" });
    res.json(rows[0]);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/aircraft/:id", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "DELETE FROM aircrafts WHERE aircraft_id = $1 RETURNING aircraft_id, model_name",
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Aircraft not found" });
    res.json({ ok: true, deleted: rows[0] });
  } catch (err: any) {
    res.status(400).json({ error: "Cannot delete aircraft while liveries or commissions reference it." });
  }
});

export default router;
