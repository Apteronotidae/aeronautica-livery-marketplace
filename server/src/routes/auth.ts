import { Router } from "express";
import { pool } from "../db";

const router = Router();

// Fake Roblox verification: finds or creates trader by username and marks verified
router.post("/roblox-verify", async (req, res) => {
  try {
    const rawUsername = String(req.body.username || "").trim();
    if (!rawUsername) return res.status(400).json({ error: "Username is required" });
    if (rawUsername.length > 15) return res.status(400).json({ error: "Username must be 15 characters or less" });

    // Check if trader already exists (case-insensitive)
    let { rows } = await pool.query(
      "SELECT * FROM traders WHERE LOWER(username) = LOWER($1) LIMIT 1",
      [rawUsername]
    );

    if (rows[0]) {
      // Optionally mark verified on prototype login
      if (!rows[0].is_verified) {
        const updated = await pool.query(
          "UPDATE traders SET is_verified = true WHERE trader_id = $1 RETURNING *",
          [rows[0].trader_id]
        );
        rows = updated.rows;
      }
      return res.json(rows[0]);
    }

    // Create new trader with a fake Roblox User ID
    const fakeRobloxId = Math.floor(100000000 + Math.random() * 900000000);
    const created = await pool.query(
      `INSERT INTO traders (username, roblox_user_id, is_verified, account_status)
       VALUES ($1, $2, true, 'active')
       RETURNING *`,
      [rawUsername, fakeRobloxId]
    );
    // Create an empty wallet for the new trader if user_wallets exists
    await pool.query(
      `INSERT INTO user_wallets (trader_id, robux_balance, wingz_point, cash)
       VALUES ($1, 5000, 1000, 100)
       ON CONFLICT DO NOTHING`,
      [created.rows[0].trader_id]
    ).catch(() => {});

    return res.status(201).json(created.rows[0]);
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Verification failed" });
  }
});

export default router;
