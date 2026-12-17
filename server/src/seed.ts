import { pool } from "./db";

const LIVERIES = [
  { creator: 2, ac: 5, name: "British Airways Landor Gold", spec: "SST-01", robux: 3200, wp: 480, cash: 18.00, img: "https://lh3.googleusercontent.com/aida/ALJJyrBQR0zzg9ItQjAhK5yOa5RMgG6O3m43j2QRNoWey284ZLBGUklGr20GHwLN5Fvted1VaDCX65r39VZLgZw7KlAh8bDLAEDfDB0sE1hx14fdVxZKv_n3UCWWHDiS8O68KvNovfe2DdPvSudeKOyUtflcn39XD1gJEZMnQncAnwcqw7t5HylV2qd1M5vC224ssPoQO4UmpfxbyLJRcx-mogidXwPjhHZBmeqzQbQG16w5YkaanUmdHJec" },
  { creator: 12, ac: 10, name: "Arctic Splinter V2", spec: "RU-AF-27", robux: 2650, wp: 390, cash: 14.50, img: "https://lh3.googleusercontent.com/aida/ALJJyrAZ8g4ITKebQQj4x3vNRrSfVtC2PVMWRyyPIxywBzqkI4MhMC3vcoRKsgoubxLWOEVnH2hofyl0p53TMGdsOZ8eKRg5HUStn-C8LbiruaAjbGbao9FemmT3JAtHsVnI9EVvFVLiXj_tv7fKmPpX8SautknS99BDfVMTcJNVm7AYBwc4jTKxtfpX79uT15bf0KCNlRBMTFFHH8MvG0kcB00Mc6IyV3FeJPq_d7MhaMw0cLGvltU" },
  { creator: 13, ac: 3, name: "Polaris Cargo Midnight", spec: "B744F-CG", robux: 4100, wp: 610, cash: 24.00, img: "https://lh3.googleusercontent.com/aida/ALJJyrAv-uABbZaUJkEfyFlsugTAJw5EUvF-VYA9Xww5Y5filD1ezPfE1kTFWuWorfT8zPN3gwBDB6TElPsvcQXA54KXCRM-cRxe6qPxL9u33YUnHgpa_3uSWZVs_EhcgWFnLiRPy-1u__7XVzuxg1GAEOJ8CRjzk6vEKOQ1M0-xQ79cixD7pe09On72abnRDHKCcefGZegi75SgKd793XQm9L1BH2ydZmyjeiJhxeIYiBN-aYoG" },
  { creator: 14, ac: 1, name: "AeroClub Coastal Stripe", spec: "GA-172S", robux: 950, wp: 140, cash: 6.00, img: "https://lh3.googleusercontent.com/aida/ALJJyrBpYRo7aNh66BmYgJDI0dF5ZB9hkYRO8530bTmM2bsIwPfiy-AMBrowx1_anMBhVFx6dXxpGY0-_1jeZDsdRJ3iCd_LWak25RZHSzbvLzNSgAwGgaahDppHvSooKah6KOejiI2_QEDONSSbPdPPUwvo5UapEv62mliyDGiIuRZYiBpXRTAkVceFPjcRHH18Z8OZ5_D6CRow6bCaZdScF2bCDkcX5ampZieqCfLilSHlW3jmdGtS9A" },
  { creator: 1, ac: 14, name: "Raptor Have Glass V Stealth", spec: "USAF-22A", robux: 3800, wp: 550, cash: 21.00, img: "" },
  { creator: 3, ac: 16, name: "Singapore Carbon Testbed", spec: "A359-XWB", robux: 3400, wp: 500, cash: 19.50, img: "" },
  { creator: 5, ac: 13, name: "Antonov Mriya 2020 Heritage", spec: "AN225-UR", robux: 4900, wp: 720, cash: 29.00, img: "" },
  { creator: 12, ac: 12, name: "Lakenheath Tiger Meet 48FW", spec: "F15E-LN", robux: 2950, wp: 440, cash: 16.00, img: "" },
];
async function seed() {
  await pool.query("UPDATE traders SET is_verified = true, accepting_commissions = true, specialty = COALESCE(specialty, 'Supersonic & Military Aviation'), bio = COALESCE(bio, 'Custom 4K PBR templates and squadron liveries for Aeronautica.') WHERE is_artist = true");
  await pool.query("INSERT INTO user_wallets (trader_id, robux_balance, wingz_point, cash) SELECT trader_id, 24850, 4820, 342.50 FROM traders ON CONFLICT (trader_id) DO UPDATE SET robux_balance = GREATEST(user_wallets.robux_balance, 24850), wingz_point = GREATEST(user_wallets.wingz_point, 4820), cash = GREATEST(user_wallets.cash, 342.50)");
  const imgFallback = LIVERIES[0]!.img;
  await pool.query("INSERT INTO livery_images (livery_id, image_url, display_order, is_primary) SELECT l.livery_id, $1, 1, true FROM liveries l WHERE NOT EXISTS (SELECT 1 FROM livery_images li WHERE li.livery_id = l.livery_id)", [imgFallback]);
  for (const item of LIVERIES) {
    const ex = await pool.query("SELECT livery_id FROM liveries WHERE name = $1", [item.name]);
    if (ex.rows.length) continue;
    const liv = (await pool.query("INSERT INTO liveries (creator_id, compatible_aircraft, is_custom, name, status, roblox_asset_id) VALUES ($1,$2,false,$3,'public',$4) RETURNING livery_id", [item.creator, item.ac, item.name, 90000000 + Math.floor(Math.random()*999999)])).rows[0];
    if (item.img) await pool.query("INSERT INTO livery_images (livery_id, image_url, display_order, is_primary) VALUES ($1,$2,1,true)", [liv.livery_id, item.img]);
    await pool.query("INSERT INTO livery_price_options (livery_id, option_group, currency, amount, is_negotiable) VALUES ($1,1,'robux',$2,true),($1,2,'wingz_point',$3,true),($1,3,'cash',$4,false)", [liv.livery_id, item.robux, item.wp, item.cash]);
  }
  const allLiv = (await pool.query("SELECT livery_id, creator_id, name FROM liveries ORDER BY livery_id DESC LIMIT 6")).rows;
  for (const l of allLiv.slice(0, 4)) {
    const buyer = l.creator_id === 1 ? 4 : 1;
    const ord = (await pool.query("INSERT INTO livery_orders (trader_id, livery_id, quantity, paid_robux, paid_wingz_point, paid_cash, payment_status) VALUES ($1,$2,1,2650,0,0,'completed') RETURNING livery_order_id", [buyer, l.livery_id])).rows[0];
    const w = (await pool.query("SELECT wallet_id FROM user_wallets WHERE trader_id = $1", [buyer])).rows[0];
    if (w) await pool.query("INSERT INTO wallet_transactions (wallet_id, currency, amount, tx_type, reference_type, reference_id, notes) VALUES ($1,'wingz_point',-390,'order_purchase','order',$2,$3)", [w.wallet_id, ord.livery_order_id, l.name]);
  }
  await pool.query("INSERT INTO commissions (client_id, artist_id, aircraft_id, description, offered_price_robux, status) VALUES (1,2,5,'Air France 1996 Pepsi Promotional Concorde Spec',5500,'in_progress'),(4,12,10,'Ukrainian Air Force Digital Camo Flanker #58',4200,'pending')");
  console.log("Seed complete!");
  await pool.end();
}
seed();
