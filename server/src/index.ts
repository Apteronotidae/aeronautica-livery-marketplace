import express from "express";
import cors from "cors";
import { pool } from "./db";
import aircraftRoutes from "./routes/aircraft";
import traderRoutes from "./routes/traders";
import liveryRoutes from "./routes/liveries";
import orderRoutes from "./routes/orders";
import commissionRoutes from "./routes/commissions";
import offerRoutes from "./routes/offers";
import adminRoutes from "./routes/admin";
import authRoutes from "./routes/auth";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  const r = await pool.query("SELECT NOW()");
  res.json({ ok: true, time: r.rows[0].now });
});

app.use("/api/aircraft", aircraftRoutes);
app.use("/api/traders", traderRoutes);
app.use("/api/liveries", liveryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/commissions", commissionRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);

if (!process.env.VERCEL) {
  app.listen(process.env.PORT || 3001, () =>
    console.log("API running on :3001")
  );
}

export default app;
