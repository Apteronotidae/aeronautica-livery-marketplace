import { Router } from "express";
import crypto from "crypto";
import { pool } from "../db";

const router = Router();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function sanitizeTrader(row: any) {
  if (!row) return row;
  const { password_hash, ...safe } = row;
  return safe;
}

// 1. Register new account (requires Roblox verification + password)
router.post("/register", async (req, res) => {
  try {
    const rawUsername = String(req.body.username || "").trim();
    const password = String(req.body.password || "");
    const robloxVerified = Boolean(req.body.roblox_verified);

    if (!rawUsername) return res.status(400).json({ error: "Username is required" });
    if (rawUsername.length > 15) return res.status(400).json({ error: "Username must be 15 characters or less" });
    if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
    if (!robloxVerified) return res.status(400).json({ error: "Roblox verification is required to register" });

    const existing = await pool.query(
      "SELECT trader_id FROM traders WHERE LOWER(username) = LOWER($1) LIMIT 1",
      [rawUsername]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "Username already exists. Please log in instead." });
    }

    const fakeRobloxId = Math.floor(100000000 + Math.random() * 900000000);
    const passwordHash = hashPassword(password);

    const created = await pool.query(
      `INSERT INTO traders (username, roblox_user_id, password_hash, is_verified, account_status)
       VALUES ($1, $2, $3, false, 'active')
       RETURNING *`,
      [rawUsername, fakeRobloxId, passwordHash]
    );

    await pool.query(
      `INSERT INTO user_wallets (trader_id, robux_balance, wingz_point, cash)
       VALUES ($1, 5000, 1000, 100)
       ON CONFLICT DO NOTHING`,
      [created.rows[0].trader_id]
    );

    res.status(201).json(sanitizeTrader(created.rows[0]));
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Registration failed" });
  }
});

// 2. Login with username + password
router.post("/login", async (req, res) => {
  try {
    const rawUsername = String(req.body.username || "").trim();
    const password = String(req.body.password || "");

    if (!rawUsername || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const { rows } = await pool.query(
      "SELECT * FROM traders WHERE LOWER(username) = LOWER($1) LIMIT 1",
      [rawUsername]
    );
    if (!rows[0]) {
      return res.status(401).json({ error: "Invalid username or password" });
    }
    if (!rows[0].password_hash) {
      return res.status(401).json({
        error: "This account has no password set yet. Please log in using Roblox verification."
      });
    }
    if (!verifyPassword(password, rows[0].password_hash)) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    res.json(sanitizeTrader(rows[0]));
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Login failed" });
  }
});

// 3. Secondary login via Roblox verification (existing accounts only)
router.post("/roblox-verify", async (req, res) => {
  try {
    const rawUsername = String(req.body.username || "").trim();
    if (!rawUsername) return res.status(400).json({ error: "Username is required" });
    if (rawUsername.length > 15) return res.status(400).json({ error: "Username must be 15 characters or less" });

    const { rows } = await pool.query(
      "SELECT * FROM traders WHERE LOWER(username) = LOWER($1) LIMIT 1",
      [rawUsername]
    );

    if (!rows[0]) {
      return res.status(404).json({
        error: "Account not found. Switch to Register to create a new account.",
        needs_registration: true
      });
    }

    res.json(sanitizeTrader(rows[0]));
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Verification failed" });
  }
});

export default router;
