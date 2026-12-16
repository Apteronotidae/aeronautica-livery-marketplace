-- =============================================================================
-- Migration 002: Additive Seed Data & Metadata Alignment for Stitch UI
-- Target: PostgreSQL 17 (run AFTER 001_stitch_ui_schema.sql)
-- Preserves all existing primary keys and seed rows; populates new columns
-- and empty tables (livery_images, livery_offers, wallet_transactions,
-- notifications, trader_reviews) with constraint-valid sample records.
-- =============================================================================

BEGIN;

SET search_path = public;

-- -----------------------------------------------------------------------------
-- 1. Enrich existing aircrafts & add missing UI aircraft models
-- -----------------------------------------------------------------------------
UPDATE public.aircrafts SET
    icao_code = 'C172',
    role_summary = 'LIGHT TOURING',
    description = 'Single-engine four-seat general aviation trainer and touring airframe.',
    template_spec = '2K PBR TEMPLATE SPEC'
WHERE aircraft_id = 1;

UPDATE public.aircrafts SET
    icao_code = 'CRJ7',
    role_summary = 'REGIONAL JET',
    description = 'Twin-engine short-haul regional airliner.',
    template_spec = '4K PBR TEMPLATE SPEC'
WHERE aircraft_id = 2;

UPDATE public.aircrafts SET
    icao_code = 'B744',
    role_summary = 'HEAVY FREIGHTER',
    description = 'Long-range widebody cargo freighter with full fuselage & tail wrap support.',
    template_spec = '4K PBR TEMPLATE SPEC'
WHERE aircraft_id = 3;

UPDATE public.aircrafts SET
    icao_code = 'DC3',
    role_summary = 'HERITAGE PISTON',
    description = 'Classic twin-propeller vintage airliner and military transport airframe.',
    template_spec = '2K PBR TEMPLATE SPEC'
WHERE aircraft_id = 4;

UPDATE public.aircrafts SET
    icao_code = 'CONC',
    role_summary = 'MACH 2.04',
    description = 'Supersonic delta-wing airliner with heritage cheatline and nose-visor mapping.',
    template_spec = '4K PBR TEMPLATE SPEC'
WHERE aircraft_id = 5;

UPDATE public.aircrafts SET
    icao_code = 'SU27',
    role_summary = 'AIR SUPERIORITY',
    description = 'Twin-engine supermaneuverable air superiority fighter airframe. Supports full fuselage splinter camouflage, tail squadron crests, and weathering decal layers.',
    template_spec = '4K PBR TEMPLATE SPEC'
WHERE aircraft_id = 10;

UPDATE public.aircrafts SET
    icao_code = 'F15E',
    role_summary = 'STRIKE FIGHTER',
    description = 'Twin-engine all-weather multirole strike fighter airframe.',
    template_spec = '4K PBR TEMPLATE SPEC'
WHERE aircraft_id = 12;

UPDATE public.aircrafts SET
    icao_code = 'A225',
    role_summary = 'SUPER HEAVY CARGO',
    description = 'Six-engine strategic heavy airlifter with extended fuselage template.',
    template_spec = '4K PBR TEMPLATE SPEC'
WHERE aircraft_id = 13;

INSERT INTO public.aircrafts (model_name, category, icao_code, role_summary, description, template_spec)
VALUES
    ('F-22 Raptor', 'Military Jet', 'F22', 'STEALTH AIR SUPERIORITY', 'Fifth-generation stealth tactical fighter airframe.', '4K PBR TEMPLATE SPEC'),
    ('ATR 72-600', 'Regional', 'AT76', 'TWIN TURBOPROP', 'Short-haul regional turboprop commuter airframe.', '4K PBR TEMPLATE SPEC'),
    ('A350-900', 'Widebody', 'A359', 'LONG-HAUL WIDEBODY', 'Modern twin-engine long-range widebody airliner.', '4K PBR TEMPLATE SPEC')
ON CONFLICT (model_name) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. Enrich existing traders (unique roblox_user_id values; RBAC & artist metadata)
-- -----------------------------------------------------------------------------
-- Align logged-in demo trader @SkylinePilot with Stitch UI chrome & studio access.
-- Note: roblox_user_id is UNIQUE, so SkylinePilot receives 48291045 (ArtistViper keeps 48291044).
UPDATE public.traders SET
    is_artist = true,
    is_verified = true,
    is_admin = true,
    roblox_user_id = 48291045,
    roblox_verified = true,
    roblox_verified_at = '2026-12-15 12:00:00',
    specialty = 'General Aviation & Heritage',
    accepting_commissions = true
WHERE trader_id = 1 AND username = 'SkylinePilot';

UPDATE public.traders SET
    is_verified = true,
    specialty = 'Aerobatic & Heritage Props',
    accepting_commissions = true
WHERE trader_id = 2;

UPDATE public.traders SET
    is_verified = true,
    specialty = 'Supersonic & Regional',
    accepting_commissions = true
WHERE trader_id = 3;

UPDATE public.traders SET
    is_verified = true,
    specialty = 'Heavy Cargo & Retro',
    accepting_commissions = true
WHERE trader_id = 5;

UPDATE public.traders SET
    is_verified = true,
    roblox_user_id = 48291044,
    roblox_verified = true,
    roblox_verified_at = '2026-12-15 10:00:00',
    bio = 'Tactical military jet & aerobatic demonstration livery specialist. 4K PBR textures, custom squadron crests, and weathering packages for Su-27 Flanker and Concorde airframes.',
    specialty = 'Military & Tactical',
    accepting_commissions = true
WHERE trader_id = 12 AND username = 'ArtistViper';

UPDATE public.traders SET
    is_verified = true,
    specialty = 'Strike & Military',
    accepting_commissions = true
WHERE trader_id = 13;

UPDATE public.traders SET
    is_verified = true,
    specialty = 'Modern Commercial & Cargo',
    accepting_commissions = true
WHERE trader_id = 14;

-- -----------------------------------------------------------------------------
-- 3. Enrich existing liveries with spec_code, roblox_asset_id, and preview status
-- -----------------------------------------------------------------------------
UPDATE public.liveries SET
    spec_code = 'CON-BA-1985',
    roblox_asset_id = 9841205514,
    asset_preview_status = 'verified'
WHERE livery_id = 5;

UPDATE public.liveries SET
    spec_code = 'SU27-STD-01',
    roblox_asset_id = 9841189042,
    asset_preview_status = 'verified'
WHERE livery_id = 503;

UPDATE public.liveries SET
    roblox_asset_id = 14092837491,
    asset_preview_status = 'verified'
WHERE livery_id = 1;

UPDATE public.liveries SET
    roblox_asset_id = 14092841024,
    asset_preview_status = 'verified'
WHERE livery_id = 4;

UPDATE public.liveries SET
    roblox_asset_id = 14092855010,
    asset_preview_status = 'verified'
WHERE livery_id = 501;

UPDATE public.liveries SET
    roblox_asset_id = 14092855020,
    asset_preview_status = 'verified'
WHERE livery_id = 502;

UPDATE public.liveries SET
    roblox_asset_id = 14092855030,
    asset_preview_status = 'verified'
WHERE livery_id = 504;

-- -----------------------------------------------------------------------------
-- 4. Populate livery_images (only if empty)
-- -----------------------------------------------------------------------------
INSERT INTO public.livery_images (livery_id, image_url, storage_key, caption, display_order, is_primary)
SELECT v.livery_id, v.image_url, v.storage_key, v.caption, v.display_order, v.is_primary
FROM (VALUES
    (5,   'rbxassetid://14092842135/concorde_landor.png', 'liveries/5/front.png',   '01 Front Three-Quarter View', 1, true),
    (5,   'rbxassetid://14092842136/concorde_side.png',   'liveries/5/side.png',    '02 Side Fuselage Profile',    2, false),
    (5,   'rbxassetid://14092842137/concorde_tail.png',   'liveries/5/tail.png',    '03 Tail Fin Detail',          3, false),
    (503, 'rbxassetid://14092855040/su27_standard.png',   'liveries/503/front.png', '01 Standard Flanker Profile', 1, true),
    (501, 'rbxassetid://14092855010/su27_redstar.png',    'liveries/501/front.png', '01 Red Star Custom Preview',  1, true),
    (502, 'rbxassetid://14092855020/concorde_camo.png',   'liveries/502/front.png', '01 Camouflage Pattern',       1, true),
    (504, 'rbxassetid://14092855030/concorde_white.png',  'liveries/504/front.png', '01 Standard White',           1, true)
) AS v(livery_id, image_url, storage_key, caption, display_order, is_primary)
WHERE NOT EXISTS (SELECT 1 FROM public.livery_images);

-- -----------------------------------------------------------------------------
-- 5. Populate livery_offers (4 active pending offers + 2 countered chain rows)
-- -----------------------------------------------------------------------------
INSERT INTO public.livery_offers (
    offer_id, livery_id, buyer_id, parent_offer_id, proposed_by,
    quantity, robux_amount, wingz_point_amount, cash_amount, status, expires_at, created_at
) OVERRIDING SYSTEM VALUE VALUES
    (409, 5,   1,  NULL, 'buyer',    1, 100.00, 350.00, 0.00,      'countered', '2026-12-17 15:00:00', '2026-12-15 21:00:00'),
    (411, 5,   1,  409,  'merchant', 1, 150.00, 500.00, 0.00,      'countered', '2026-12-17 15:00:00', '2026-12-16 09:00:00'),
    (412, 5,   1,  411,  'buyer',    1, 120.00, 450.00, 0.00,      'pending',   '2026-12-17 15:00:00', '2026-12-16 14:20:00'),
    (413, 503, 10, NULL, 'buyer',    1, 250.00, 500.00, 0.00,      'pending',   '2026-12-17 20:00:00', '2026-12-16 12:00:00'),
    (414, 5,   11, NULL, 'buyer',    1, 0.00,   750.00, 0.00,      'pending',   '2026-12-18 10:00:00', '2026-12-16 13:10:00'),
    (415, 503, 4,  NULL, 'buyer',    2, 0.00,   0.00,   120000.00, 'pending',   '2026-12-18 12:00:00', '2026-12-16 14:00:00')
ON CONFLICT (offer_id) DO NOTHING;

SELECT pg_catalog.setval(
    pg_get_serial_sequence('public.livery_offers', 'offer_id'),
    COALESCE((SELECT MAX(offer_id) FROM public.livery_offers), 1),
    true
);

-- -----------------------------------------------------------------------------
-- 6. Populate wallet_transactions for existing orders (only if empty)
--    Note: trg_wallet_transactions_sync_balance updates user_wallets automatically;
--    all wallets remain >= 0 under chk_wingz_point and chk_cash.
-- -----------------------------------------------------------------------------
INSERT INTO public.wallet_transactions (
    wallet_id, currency, amount, tx_type, reference_type, reference_id, notes, created_at
)
SELECT v.wallet_id, v.currency, v.amount, v.tx_type, v.reference_type, v.reference_id, v.notes, v.created_at
FROM (VALUES
    (10, 'wingz_point', -500.00,  'order_purchase', 'order', 1001, 'Purchase of Su-27 Red Star Custom',      '2026-09-15 10:30:00'::timestamp),
    (12, 'wingz_point',  500.00,  'order_sale',     'order', 1001, 'Sale of Su-27 Red Star Custom',          '2026-09-15 10:30:00'::timestamp),
    (11, 'wingz_point', -1200.00, 'order_purchase', 'order', 1002, 'Purchase of Concorde Camouflage Pattern', '2026-09-18 14:15:22'::timestamp),
    (12, 'wingz_point',  1200.00, 'order_sale',     'order', 1002, 'Sale of Concorde Camouflage Pattern',     '2026-09-18 14:15:22'::timestamp),
    (1,  'wingz_point',  250.00,  'reward',         'reward', 12,  'Launch promo Wingz Point reward',         '2026-12-08 11:00:00'::timestamp)
) AS v(wallet_id, currency, amount, tx_type, reference_type, reference_id, notes, created_at)
WHERE NOT EXISTS (SELECT 1 FROM public.wallet_transactions);

-- Re-sync sequences for wallet_transactions & user_wallets
UPDATE public.user_wallets SET robux_balance = 1150 WHERE trader_id = 1;

-- -----------------------------------------------------------------------------
-- 7. Populate notifications & trader_reviews (only if empty)
-- -----------------------------------------------------------------------------
INSERT INTO public.notifications (trader_id, title, body, reference_type, reference_id, is_read, created_at)
SELECT v.trader_id, v.title, v.body, v.reference_type, v.reference_id, v.is_read, v.created_at
FROM (VALUES
    (1, 'Counteroffer received on Concorde British Airways Landor', '@RunwayPainter proposed 150 R$ + 500 WP.', 'offer', 411, false, '2026-12-16 09:05:00'::timestamp),
    (1, 'Commission #5 Accepted', '@RunwayPainter accepted your Concorde Landor commission request.', 'commission', 5, false, '2026-12-16 11:30:00'::timestamp)
) AS v(trader_id, title, body, reference_type, reference_id, is_read, created_at)
WHERE NOT EXISTS (SELECT 1 FROM public.notifications);

INSERT INTO public.trader_reviews (reviewer_id, artist_id, livery_id, commission_id, rating, comment, created_at)
SELECT v.reviewer_id, v.artist_id, v.livery_id, v.commission_id, v.rating, v.comment, v.created_at
FROM (VALUES
    (1,  2,  1,   1,   5, 'Crisp Aerobatic markings and fast delivery.', '2026-10-03 10:00:00'::timestamp),
    (1,  3,  5,   NULL,5, 'Accurate British Airways Landor cheatline.',  '2026-10-03 12:00:00'::timestamp),
    (10, 12, 501, 101, 5, 'Clean Su-27 Flanker Red Star wrap.',          '2026-09-16 09:00:00'::timestamp),
    (11, 12, 502, 104, 5, 'Great Concorde camouflage pattern.',          '2026-09-17 14:00:00'::timestamp)
) AS v(reviewer_id, artist_id, livery_id, commission_id, rating, comment, created_at)
WHERE NOT EXISTS (SELECT 1 FROM public.trader_reviews);

COMMIT;
