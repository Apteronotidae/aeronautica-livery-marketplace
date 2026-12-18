"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const router = (0, express_1.Router)();
async function canAccess(commissionId, traderId, artistOnly = false) {
    if (!traderId)
        return false;
    const t = await db_1.pool.query("SELECT is_admin FROM traders WHERE trader_id = $1", [traderId]);
    if (t.rows[0]?.is_admin)
        return true;
    const c = await db_1.pool.query("SELECT client_id, artist_id FROM commissions WHERE commission_id = $1", [commissionId]);
    if (!c.rows.length)
        return false;
    if (artistOnly)
        return c.rows[0].artist_id === traderId;
    return c.rows[0].client_id === traderId || c.rows[0].artist_id === traderId;
}
router.get("/", async (req, res) => {
    const { trader_id } = req.query;
    const { rows } = await db_1.pool.query(`SELECT c.*, a.model_name AS aircraft_name, cl.username AS client_username, ar.username AS artist_username FROM commissions c JOIN aircrafts a ON a.aircraft_id = c.aircraft_id JOIN traders cl ON cl.trader_id = c.client_id JOIN traders ar ON ar.trader_id = c.artist_id ${trader_id ? "WHERE c.client_id = $1 OR c.artist_id = $1" : ""} ORDER BY c.created_at DESC, c.commission_id DESC`, trader_id ? [trader_id] : []);
    res.json(rows);
});
router.get("/:id", async (req, res) => {
    const traderId = req.query.trader_id ? Number(req.query.trader_id) : undefined;
    const c = await db_1.pool.query("SELECT c.*, a.model_name AS aircraft_name, cl.username AS client_username, ar.username AS artist_username FROM commissions c JOIN aircrafts a ON a.aircraft_id = c.aircraft_id JOIN traders cl ON cl.trader_id = c.client_id JOIN traders ar ON ar.trader_id = c.artist_id WHERE c.commission_id = $1", [req.params.id]);
    if (!c.rows.length)
        return res.status(404).json({ error: "Not found" });
    if (traderId && !(await canAccess(req.params.id, traderId, false))) {
        return res.status(403).json({ error: "Forbidden" });
    }
    const d = await db_1.pool.query("SELECT cd.* FROM commission_deliveries cd JOIN commission_has_deliveries chd ON chd.delivery_id = cd.delivery_id WHERE chd.commission_id = $1 ORDER BY cd.delivered_at DESC", [req.params.id]);
    res.json({ ...c.rows[0], deliveries: d.rows });
});
router.post("/", async (req, res) => {
    const { client_id, artist_id, aircraft_id, description, offered_price_robux } = req.body;
    const { rows } = await db_1.pool.query("INSERT INTO commissions (client_id, artist_id, aircraft_id, description, offered_price_robux, status) VALUES ($1,$2,$3,$4,$5,'pending') RETURNING *", [client_id, artist_id, aircraft_id, description, offered_price_robux]);
    res.json(rows[0]);
});
router.post("/:id/deliveries", async (req, res) => {
    const { preview_image_url, version_label, trader_id, roblox_asset_id } = req.body;
    if (trader_id && !(await canAccess(req.params.id, Number(trader_id), true))) {
        return res.status(403).json({ error: "Only the assigned artist can upload deliveries" });
    }
    const liv = req.body.livery_id
        ? { rows: [{ livery_id: Number(req.body.livery_id) }] }
        : await db_1.pool.query("SELECT livery_id FROM liveries WHERE commission_id = $1 LIMIT 1", [req.params.id]);
    const liveryId = liv.rows[0]?.livery_id ?? null;
    const del = (await db_1.pool.query("INSERT INTO commission_deliveries (livery_id, preview_image_url, approval_status, version_label, roblox_asset_id) VALUES ($1,$2,'pending',$3,$4) RETURNING *", [liveryId, preview_image_url, version_label || "v1.0", roblox_asset_id ? Number(roblox_asset_id) : null])).rows[0];
    await db_1.pool.query("INSERT INTO commission_has_deliveries (commission_id, delivery_id) VALUES ($1,$2)", [req.params.id, del.delivery_id]);
    res.json(del);
});
router.patch("/:id", async (req, res) => {
    const { status, trader_id } = req.body;
    if (trader_id && !(await canAccess(req.params.id, Number(trader_id), true))) {
        return res.status(403).json({ error: "Only the assigned artist can update status" });
    }
    const { rows } = await db_1.pool.query("UPDATE commissions SET status = $1, updated_at = NOW() WHERE commission_id = $2 RETURNING *", [status, req.params.id]);
    res.json(rows[0]);
});
router.patch("/:id/deliveries/:deliveryId", async (req, res) => {
    const { approval_status, trader_id, feedback } = req.body;
    const c = await db_1.pool.query("SELECT client_id FROM commissions WHERE commission_id = $1", [req.params.id]);
    if (!c.rows.length)
        return res.status(404).json({ error: "Commission not found" });
    if (trader_id && c.rows[0].client_id !== Number(trader_id)) {
        return res.status(403).json({ error: "Only the client can review deliveries" });
    }
    const { rows } = await db_1.pool.query("UPDATE commission_deliveries SET approval_status = $1, feedback = COALESCE($2, feedback), reviewed_by = $3, reviewed_at = NOW() WHERE delivery_id = $4 RETURNING *", [approval_status, feedback || null, trader_id ? Number(trader_id) : null, req.params.deliveryId]);
    res.json(rows[0]);
});
exports.default = router;
//# sourceMappingURL=commissions.js.map