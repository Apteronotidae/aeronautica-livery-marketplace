-- =============================================================================
-- Migration 001: Schema Extensions for Stitch UI Compatibility
-- Target: PostgreSQL 17 (aeronautica database)
-- Safe to run on top of 2026_12_16_15_05_20 aeronautica.sql (idempotent).
-- =============================================================================

BEGIN;

SET search_path = public;

-- -----------------------------------------------------------------------------
-- 1. traders: profile, verification, RBAC, artist metadata, and moderation fields
-- -----------------------------------------------------------------------------
ALTER TABLE public.traders
    ADD COLUMN IF NOT EXISTS avatar_url text,
    ADD COLUMN IF NOT EXISTS is_verified boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS bio text,
    ADD COLUMN IF NOT EXISTS specialty character varying(100),
    ADD COLUMN IF NOT EXISTS accepting_commissions boolean NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS roblox_verified boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS roblox_verified_at timestamp without time zone,
    ADD COLUMN IF NOT EXISTS moderation_reason text,
    ADD COLUMN IF NOT EXISTS suspended_until timestamp without time zone;

-- -----------------------------------------------------------------------------
-- 2. aircrafts: ICAO code, role label, description, template spec, and image
-- -----------------------------------------------------------------------------
ALTER TABLE public.aircrafts
    ADD COLUMN IF NOT EXISTS icao_code character varying(10),
    ADD COLUMN IF NOT EXISTS role_summary character varying(100),
    ADD COLUMN IF NOT EXISTS description text,
    ADD COLUMN IF NOT EXISTS template_spec character varying(100),
    ADD COLUMN IF NOT EXISTS image_url text;

-- -----------------------------------------------------------------------------
-- 3. liveries: spec code, Roblox asset metadata, preview status, updated_at, moderation
-- -----------------------------------------------------------------------------
ALTER TABLE public.liveries
    ADD COLUMN IF NOT EXISTS spec_code character varying(32),
    ADD COLUMN IF NOT EXISTS roblox_asset_id bigint,
    ADD COLUMN IF NOT EXISTS asset_preview_status character varying(20) NOT NULL DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS moderation_reason text,
    ADD COLUMN IF NOT EXISTS updated_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE public.liveries
    DROP CONSTRAINT IF EXISTS chk_liveries_asset_preview_status;
ALTER TABLE public.liveries
    ADD CONSTRAINT chk_liveries_asset_preview_status
    CHECK (asset_preview_status IN ('pending', 'verified', 'rejected'));

-- -----------------------------------------------------------------------------
-- 4. livery_images: allow longer URLs / data URIs if needed
-- -----------------------------------------------------------------------------
ALTER TABLE public.livery_images
    ALTER COLUMN image_url TYPE text;

-- -----------------------------------------------------------------------------
-- 5. commissions & commission_deliveries: WIP labels, revision feedback, review tracking
-- -----------------------------------------------------------------------------
ALTER TABLE public.commissions
    ADD COLUMN IF NOT EXISTS updated_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE public.commission_deliveries
    ADD COLUMN IF NOT EXISTS version_label character varying(30),
    ADD COLUMN IF NOT EXISTS feedback text,
    ADD COLUMN IF NOT EXISTS reviewed_by integer,
    ADD COLUMN IF NOT EXISTS reviewed_at timestamp without time zone;

ALTER TABLE public.commission_deliveries
    DROP CONSTRAINT IF EXISTS fk_commission_deliveries_reviewer;
ALTER TABLE public.commission_deliveries
    ADD CONSTRAINT fk_commission_deliveries_reviewer
    FOREIGN KEY (reviewed_by) REFERENCES public.traders(trader_id) ON DELETE SET NULL;

-- Enforce that commissions.artist_id belongs to a trader with is_artist = true
CREATE OR REPLACE FUNCTION public.enforce_commission_artist_flag()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    v_is_artist boolean;
BEGIN
    SELECT is_artist INTO v_is_artist
    FROM public.traders
    WHERE trader_id = NEW.artist_id;

    IF v_is_artist IS DISTINCT FROM true THEN
        RAISE EXCEPTION 'Trader % must have is_artist = true to accept commissions', NEW.artist_id;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_commissions_enforce_artist ON public.commissions;
CREATE TRIGGER trg_commissions_enforce_artist
    BEFORE INSERT OR UPDATE OF artist_id ON public.commissions
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_commission_artist_flag();

-- -----------------------------------------------------------------------------
-- 6. livery_orders & livery_order_details view: dispute notes, verification, seller & offer info
-- -----------------------------------------------------------------------------
ALTER TABLE public.livery_orders
    ADD COLUMN IF NOT EXISTS dispute_reason text,
    ADD COLUMN IF NOT EXISTS verification_proof text,
    ADD COLUMN IF NOT EXISTS admin_notes text,
    ADD COLUMN IF NOT EXISTS updated_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Append new columns to existing view definition to remain backward-compatible
CREATE OR REPLACE VIEW public.livery_order_details AS
SELECT
    lo.livery_order_id,
    t.username AS buyer,
    l.livery_id,
    l.name AS livery_name,
    a.model_name,
    lo.quantity,
    lo.paid_robux,
    lo.paid_wingz_point,
    lo.paid_cash,
    (lo.paid_robux * (lo.quantity)::numeric) AS total_robux,
    (lo.paid_wingz_point * (lo.quantity)::numeric) AS total_wingz_point,
    (lo.paid_cash * (lo.quantity)::numeric) AS total_cash,
    lo.payment_status,
    (lo.offer_id IS NOT NULL) AS was_bargained,
    lo.created_at,
    lo.trader_id AS buyer_id,
    l.creator_id,
    seller.username AS seller,
    lo.offer_id,
    l.roblox_asset_id,
    lo.dispute_reason,
    lo.admin_notes,
    lo.updated_at
FROM public.livery_orders lo
JOIN public.traders t ON lo.trader_id = t.trader_id
JOIN public.liveries l ON lo.livery_id = l.livery_id
JOIN public.traders seller ON l.creator_id = seller.trader_id
JOIN public.aircrafts a ON l.compatible_aircraft = a.aircraft_id;

-- Generic updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_liveries_updated_at ON public.liveries;
CREATE TRIGGER trg_liveries_updated_at
    BEFORE UPDATE ON public.liveries
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_commissions_updated_at ON public.commissions;
CREATE TRIGGER trg_commissions_updated_at
    BEFORE UPDATE ON public.commissions
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_livery_orders_updated_at ON public.livery_orders;
CREATE TRIGGER trg_livery_orders_updated_at
    BEFORE UPDATE ON public.livery_orders
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. user_wallets & wallet_transactions: Robux display cache, cash currency,
--    typed references, expanded tx_types, audit notes, and balance sync trigger
-- -----------------------------------------------------------------------------
ALTER TABLE public.user_wallets
    ADD COLUMN IF NOT EXISTS robux_balance integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS cash_currency character varying(10) NOT NULL DEFAULT 'IDR';

ALTER TABLE public.user_wallets
    DROP CONSTRAINT IF EXISTS chk_robux_balance;
ALTER TABLE public.user_wallets
    ADD CONSTRAINT chk_robux_balance CHECK (robux_balance >= 0);

ALTER TABLE public.wallet_transactions
    ADD COLUMN IF NOT EXISTS reference_type character varying(30),
    ADD COLUMN IF NOT EXISTS notes text,
    ADD COLUMN IF NOT EXISTS admin_id integer;

ALTER TABLE public.wallet_transactions
    DROP CONSTRAINT IF EXISTS fk_wallet_transactions_admin;
ALTER TABLE public.wallet_transactions
    ADD CONSTRAINT fk_wallet_transactions_admin
    FOREIGN KEY (admin_id) REFERENCES public.traders(trader_id) ON DELETE SET NULL;

ALTER TABLE public.wallet_transactions
    DROP CONSTRAINT IF EXISTS wallet_transactions_tx_type_check;
ALTER TABLE public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_tx_type_check
    CHECK (tx_type IN (
        'order_purchase',
        'order_sale',
        'commission_payment',
        'refund',
        'admin_adjustment',
        'top_up',
        'deposit',
        'withdrawal',
        'transfer_in',
        'transfer_out',
        'reward'
    ));

ALTER TABLE public.wallet_transactions
    DROP CONSTRAINT IF EXISTS chk_wallet_tx_reference_type;
ALTER TABLE public.wallet_transactions
    ADD CONSTRAINT chk_wallet_tx_reference_type
    CHECK (
        reference_type IS NULL OR
        reference_type IN ('order', 'commission', 'offer', 'audit', 'reward', 'transfer', 'manual')
    );

ALTER TABLE public.wallet_transactions
    DROP CONSTRAINT IF EXISTS chk_wallet_tx_amount_nonzero;
ALTER TABLE public.wallet_transactions
    ADD CONSTRAINT chk_wallet_tx_amount_nonzero CHECK (amount <> 0);

-- Automatically apply wallet_transactions credits/debits to user_wallets
-- (existing chk_wingz_point >= 0 and chk_cash >= 0 prevent overdrafts)
CREATE OR REPLACE FUNCTION public.sync_wallet_balance_on_tx()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.currency = 'wingz_point' THEN
        UPDATE public.user_wallets
        SET wingz_point = wingz_point + NEW.amount
        WHERE wallet_id = NEW.wallet_id;
    ELSIF NEW.currency = 'cash' THEN
        UPDATE public.user_wallets
        SET cash = cash + NEW.amount
        WHERE wallet_id = NEW.wallet_id;
    END IF;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Wallet % does not exist', NEW.wallet_id;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_wallet_transactions_sync_balance ON public.wallet_transactions;
CREATE TRIGGER trg_wallet_transactions_sync_balance
    AFTER INSERT ON public.wallet_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_wallet_balance_on_tx();

-- -----------------------------------------------------------------------------
-- 8. New supporting tables: notifications, trader_reviews, moderation_logs
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
    notification_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    trader_id integer NOT NULL REFERENCES public.traders(trader_id) ON DELETE CASCADE,
    title character varying(120) NOT NULL,
    body text,
    reference_type character varying(30),
    reference_id integer,
    is_read boolean NOT NULL DEFAULT false,
    created_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_trader_unread
    ON public.notifications USING btree (trader_id, is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS public.trader_reviews (
    review_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reviewer_id integer NOT NULL REFERENCES public.traders(trader_id) ON DELETE CASCADE,
    artist_id integer NOT NULL REFERENCES public.traders(trader_id) ON DELETE CASCADE,
    livery_id integer REFERENCES public.liveries(livery_id) ON DELETE SET NULL,
    commission_id integer REFERENCES public.commissions(commission_id) ON DELETE SET NULL,
    rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment text,
    created_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_no_self_review CHECK (reviewer_id <> artist_id)
);

CREATE INDEX IF NOT EXISTS idx_trader_reviews_artist
    ON public.trader_reviews USING btree (artist_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.moderation_logs (
    log_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    admin_id integer NOT NULL REFERENCES public.traders(trader_id) ON DELETE RESTRICT,
    target_type character varying(30) NOT NULL CHECK (target_type IN ('trader', 'livery', 'order', 'commission', 'wallet')),
    target_id integer NOT NULL,
    action character varying(50) NOT NULL,
    reason text,
    created_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_moderation_logs_target
    ON public.moderation_logs USING btree (target_type, target_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 9. Helper functions & views for Artist Sales Analytics and Artist Directory
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_artist_revenue(p_artist_id integer)
RETURNS TABLE(
    total_robux numeric,
    total_wingz_point numeric,
    total_cash numeric,
    total_units_sold bigint,
    bargained_orders bigint
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        COALESCE(SUM(lo.paid_robux * lo.quantity), 0),
        COALESCE(SUM(lo.paid_wingz_point * lo.quantity), 0),
        COALESCE(SUM(lo.paid_cash * lo.quantity), 0),
        COALESCE(SUM(lo.quantity), 0)::bigint,
        COUNT(*) FILTER (WHERE lo.offer_id IS NOT NULL)::bigint
    FROM public.livery_orders lo
    JOIN public.liveries l ON lo.livery_id = l.livery_id
    WHERE l.creator_id = p_artist_id
      AND lo.payment_status = 'completed';
END;
$$;

CREATE OR REPLACE VIEW public.artist_stats AS
SELECT
    t.trader_id,
    t.username,
    t.is_artist,
    t.is_verified,
    t.specialty,
    t.accepting_commissions,
    t.avatar_url,
    t.bio,
    t.roblox_user_id,
    t.account_status,
    COUNT(DISTINCT l.livery_id) AS total_liveries,
    COUNT(DISTINCT l.livery_id) FILTER (WHERE l.status = 'public') AS public_liveries,
    COUNT(DISTINCT c.commission_id) FILTER (WHERE c.status = 'completed') AS completed_commissions,
    COALESCE((SELECT SUM(lo.quantity)
              FROM public.livery_orders lo
              JOIN public.liveries l2 ON lo.livery_id = l2.livery_id
              WHERE l2.creator_id = t.trader_id AND lo.payment_status = 'completed'), 0) AS total_units_sold,
    ROUND(AVG(r.rating)::numeric, 2) AS avg_rating,
    COUNT(DISTINCT r.review_id) AS review_count
FROM public.traders t
LEFT JOIN public.liveries l ON l.creator_id = t.trader_id
LEFT JOIN public.commissions c ON c.artist_id = t.trader_id
LEFT JOIN public.trader_reviews r ON r.artist_id = t.trader_id
WHERE t.is_artist = true
GROUP BY
    t.trader_id, t.username, t.is_artist, t.is_verified, t.specialty,
    t.accepting_commissions, t.avatar_url, t.bio, t.roblox_user_id, t.account_status;

COMMIT;
