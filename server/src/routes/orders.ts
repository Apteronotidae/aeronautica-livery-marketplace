import { Router } from "express";
import { pool } from "../db";
const router = Router();
router.get("/", async (req, res) => {
  const { trader_id } = req.query;
  const { rows } = trader_id
    ? await pool.query("SELECT d.*, lo.buyer_confirmed, lo.seller_confirmed FROM livery_order_details d JOIN livery_orders lo ON lo.livery_order_id = d.livery_order_id WHERE d.buyer_id = $1 OR d.creator_id = $1 ORDER BY d.created_at DESC", [trader_id])
    : await pool.query("SELECT d.*, lo.buyer_confirmed, lo.seller_confirmed FROM livery_order_details d JOIN livery_orders lo ON lo.livery_order_id = d.livery_order_id ORDER BY d.created_at DESC LIMIT 100");
  res.json(rows);
});
router.post("/", async (req, res) => {
  const { buyer_id, livery_id, option_id } = req.body;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const liv = (await client.query("SELECT * FROM liveries WHERE livery_id = $1", [livery_id])).rows[0];
    const opt = (await client.query("SELECT * FROM livery_price_options WHERE option_id = $1 AND livery_id = $2", [option_id, livery_id])).rows[0];
    if (!liv || !opt) throw new Error("Invalid livery or price option");
    if (liv.creator_id === Number(buyer_id)) throw new Error("Cannot purchase your own livery");
    const col = opt.currency === "robux" ? "robux_balance" : opt.currency === "wingz_point" ? "wingz_point" : "cash";
    const amt = Number(opt.amount);
    const bw = (await client.query("SELECT * FROM user_wallets WHERE trader_id = $1 FOR UPDATE", [buyer_id])).rows[0];
    if (!bw || Number(bw[col]) < amt) throw new Error("Insufficient balance");
    await client.query(`UPDATE user_wallets SET ${col} = ${col} - $1 WHERE trader_id = $2`, [amt, buyer_id]);
    const ord = (await client.query("INSERT INTO livery_orders (trader_id, livery_id, quantity, paid_robux, paid_wingz_point, paid_cash, payment_status, buyer_confirmed, seller_confirmed) VALUES ($1,$2,1,$3,$4,$5,'pending_payment',false,false) RETURNING *", [buyer_id, livery_id, opt.currency==="robux"?amt:0, opt.currency==="wingz_point"?amt:0, opt.currency==="cash"?amt:0])).rows[0];
    if (opt.currency !== "robux") await client.query("INSERT INTO wallet_transactions (wallet_id, currency, amount, tx_type, reference_type, reference_id, notes) VALUES ($1,$2,$3,'order_purchase','order',$4,$5)", [bw.wallet_id, opt.currency, -amt, ord.livery_order_id, liv.name]);
    await client.query("COMMIT");
    res.json(ord);
  } catch (e: any) { await client.query("ROLLBACK"); res.status(400).json({ error: e.message }); } finally { client.release(); }
});
router.get("/volume", async (_req, res) => {
  try {
    const { rows } = await pool.query(`
      WITH months AS (
        SELECT generate_series(
          date_trunc('month', NOW()) - interval '5 months',
          date_trunc('month', NOW()),
          interval '1 month'
        ) AS m
      )
      SELECT
        UPPER(TO_CHAR(months.m, 'MON')) AS label,
        COALESCE(SUM(o.paid_robux), 0)::numeric AS robux,
        COALESCE(SUM(o.paid_wingz_point), 0)::numeric AS wp,
        COALESCE(SUM(o.paid_cash), 0)::numeric AS cash
      FROM months
      LEFT JOIN livery_orders o
        ON date_trunc('month', o.created_at) = months.m
      GROUP BY months.m
      ORDER BY months.m ASC
    `);
    res.json(rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});
router.patch("/:id/confirm", async (req, res) => {
  const { trader_id } = req.body;
  const orderId = req.params.id;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const ord = (await client.query(
      "SELECT o.*, l.creator_id, l.name AS livery_name FROM livery_orders o JOIN liveries l ON l.livery_id = o.livery_id WHERE o.livery_order_id = $1 FOR UPDATE",
      [orderId]
    )).rows[0];
    if (!ord) throw new Error("Order not found");
    if (ord.payment_status === "completed") throw new Error("Order already completed");

    const tid = Number(trader_id);
    if (tid === ord.trader_id) {
      await client.query("UPDATE livery_orders SET buyer_confirmed = true, updated_at = NOW() WHERE livery_order_id = $1", [orderId]);
      ord.buyer_confirmed = true;
    } else if (tid === ord.creator_id) {
      await client.query("UPDATE livery_orders SET seller_confirmed = true, updated_at = NOW() WHERE livery_order_id = $1", [orderId]);
      ord.seller_confirmed = true;
    } else {
      throw new Error("Only the buyer or seller can confirm this order");
    }

    if (ord.buyer_confirmed && ord.seller_confirmed) {
      await client.query("UPDATE livery_orders SET payment_status = 'completed', updated_at = NOW() WHERE livery_order_id = $1", [orderId]);
      if (Number(ord.paid_robux) > 0) await client.query("UPDATE user_wallets SET robux_balance = robux_balance + $1 WHERE trader_id = $2", [ord.paid_robux, ord.creator_id]);
      if (Number(ord.paid_wingz_point) > 0) await client.query("UPDATE user_wallets SET wingz_point = wingz_point + $1 WHERE trader_id = $2", [ord.paid_wingz_point, ord.creator_id]);
      if (Number(ord.paid_cash) > 0) await client.query("UPDATE user_wallets SET cash = cash + $1 WHERE trader_id = $2", [ord.paid_cash, ord.creator_id]);
      ord.payment_status = "completed";
    }

    await client.query("COMMIT");
    res.json(ord);
  } catch (e: any) { await client.query("ROLLBACK"); res.status(400).json({ error: e.message }); } finally { client.release(); }
});
export default router;
