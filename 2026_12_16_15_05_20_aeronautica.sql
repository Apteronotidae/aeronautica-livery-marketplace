--
-- PostgreSQL database dump
--

\restrict 1znvwfpPbZ9ZTKAwBPCm5b1AOBzpX4VCF7atenstkmoPAzJyIfK8CSGLzBImX2D

-- Dumped from database version 17.11 (Ubuntu 17.11-1.pgdg24.04+2)
-- Dumped by pg_dump version 17.11 (Ubuntu 17.11-1.pgdg24.04+2)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: get_total_order(integer); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.get_total_order(p_trader_id integer) RETURNS TABLE(total_robux numeric, total_wingz_point numeric, total_cash numeric)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY
    SELECT
        COALESCE(SUM(paid_robux * quantity), 0),
        COALESCE(SUM(paid_wingz_point * quantity), 0),
        COALESCE(SUM(paid_cash * quantity), 0)
    FROM public.livery_orders
    WHERE trader_id = p_trader_id;
END;
$$;


ALTER FUNCTION public.get_total_order(p_trader_id integer) OWNER TO postgres;

--
-- Name: update_commission_status(integer, character varying); Type: PROCEDURE; Schema: public; Owner: postgres
--

CREATE PROCEDURE public.update_commission_status(IN p_commission_id integer, IN p_new_status character varying)
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE commissions
    SET status = p_new_status
    WHERE commission_id = p_commission_id;
END;
$$;


ALTER PROCEDURE public.update_commission_status(IN p_commission_id integer, IN p_new_status character varying) OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: aircrafts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.aircrafts (
    aircraft_id integer NOT NULL,
    model_name character varying(50) NOT NULL,
    category character varying(50) NOT NULL
);


ALTER TABLE public.aircrafts OWNER TO postgres;

--
-- Name: aircrafts_aircraft_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.aircrafts ALTER COLUMN aircraft_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.aircrafts_aircraft_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: commission_deliveries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.commission_deliveries (
    delivery_id integer NOT NULL,
    livery_id integer NOT NULL,
    preview_image_url character varying(255),
    delivered_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    approval_status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    CONSTRAINT chk_approval_status CHECK (((approval_status)::text = ANY (ARRAY[('pending'::character varying)::text, ('approved'::character varying)::text, ('rejected'::character varying)::text])))
);


ALTER TABLE public.commission_deliveries OWNER TO postgres;

--
-- Name: commission_deliveries_delivery_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.commission_deliveries ALTER COLUMN delivery_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.commission_deliveries_delivery_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: commission_has_deliveries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.commission_has_deliveries (
    commission_id integer NOT NULL,
    delivery_id integer NOT NULL,
    attached_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.commission_has_deliveries OWNER TO postgres;

--
-- Name: commissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.commissions (
    commission_id integer NOT NULL,
    client_id integer NOT NULL,
    artist_id integer NOT NULL,
    aircraft_id integer NOT NULL,
    description text NOT NULL,
    offered_price_robux integer NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_commission_status CHECK (((status)::text = ANY (ARRAY[('pending'::character varying)::text, ('accepted'::character varying)::text, ('rejected'::character varying)::text, ('in_progress'::character varying)::text, ('completed'::character varying)::text, ('cancelled'::character varying)::text]))),
    CONSTRAINT chk_no_self_commission CHECK ((client_id <> artist_id)),
    CONSTRAINT chk_offered_price_robux CHECK ((offered_price_robux >= 0))
);


ALTER TABLE public.commissions OWNER TO postgres;

--
-- Name: commissions_commission_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.commissions ALTER COLUMN commission_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.commissions_commission_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: liveries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.liveries (
    livery_id integer NOT NULL,
    creator_id integer NOT NULL,
    compatible_aircraft integer NOT NULL,
    is_custom boolean DEFAULT false NOT NULL,
    commission_id integer,
    name character varying(100) NOT NULL,
    status character varying(20) DEFAULT 'public'::character varying NOT NULL,
    max_sales integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_custom_commission_sync CHECK ((((is_custom = true) AND (commission_id IS NOT NULL)) OR ((is_custom = false) AND (commission_id IS NULL)))),
    CONSTRAINT liveries_max_sales_check CHECK (((max_sales IS NULL) OR (max_sales > 0))),
    CONSTRAINT liveries_status_check CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'public'::character varying, 'private'::character varying, 'archived'::character varying])::text[])))
);


ALTER TABLE public.liveries OWNER TO postgres;

--
-- Name: liveries_livery_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.liveries ALTER COLUMN livery_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.liveries_livery_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: livery_images; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.livery_images (
    image_id integer NOT NULL,
    livery_id integer NOT NULL,
    image_url character varying(512) NOT NULL,
    storage_key character varying(255),
    caption character varying(100),
    display_order integer DEFAULT 0 NOT NULL,
    is_primary boolean DEFAULT false NOT NULL,
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.livery_images OWNER TO postgres;

--
-- Name: livery_images_image_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.livery_images ALTER COLUMN image_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.livery_images_image_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: livery_offers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.livery_offers (
    offer_id integer NOT NULL,
    livery_id integer NOT NULL,
    buyer_id integer NOT NULL,
    parent_offer_id integer,
    proposed_by character varying(10) NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    robux_amount numeric(10,2) DEFAULT 0 NOT NULL,
    wingz_point_amount numeric(10,2) DEFAULT 0 NOT NULL,
    cash_amount numeric(10,2) DEFAULT 0 NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    expires_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_offer_amounts CHECK (((robux_amount >= (0)::numeric) AND (wingz_point_amount >= (0)::numeric) AND (cash_amount >= (0)::numeric) AND (((robux_amount + wingz_point_amount) + cash_amount) > (0)::numeric))),
    CONSTRAINT chk_offer_proposer CHECK (((proposed_by)::text = ANY ((ARRAY['buyer'::character varying, 'merchant'::character varying])::text[]))),
    CONSTRAINT chk_offer_qty CHECK ((quantity > 0)),
    CONSTRAINT chk_offer_status CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'accepted'::character varying, 'rejected'::character varying, 'countered'::character varying, 'expired'::character varying, 'completed'::character varying])::text[])))
);


ALTER TABLE public.livery_offers OWNER TO postgres;

--
-- Name: livery_offers_offer_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.livery_offers ALTER COLUMN offer_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.livery_offers_offer_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: livery_orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.livery_orders (
    livery_order_id integer NOT NULL,
    trader_id integer NOT NULL,
    livery_id integer NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    offer_id integer,
    paid_robux numeric(10,2) DEFAULT 0 NOT NULL,
    paid_wingz_point numeric(10,2) DEFAULT 0 NOT NULL,
    paid_cash numeric(10,2) DEFAULT 0 NOT NULL,
    payment_status character varying(20) DEFAULT 'completed'::character varying NOT NULL,
    CONSTRAINT chk_paid_amounts CHECK (((paid_robux >= (0)::numeric) AND (paid_wingz_point >= (0)::numeric) AND (paid_cash >= (0)::numeric))),
    CONSTRAINT chk_quantity CHECK ((quantity > 0)),
    CONSTRAINT livery_orders_payment_status_check CHECK (((payment_status)::text = ANY ((ARRAY['pending_payment'::character varying, 'completed'::character varying, 'refunded'::character varying, 'disputed'::character varying])::text[])))
);


ALTER TABLE public.livery_orders OWNER TO postgres;

--
-- Name: traders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.traders (
    trader_id integer NOT NULL,
    username character varying(15) NOT NULL,
    is_artist boolean DEFAULT false NOT NULL,
    roblox_user_id bigint,
    account_status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT traders_account_status_check CHECK (((account_status)::text = ANY ((ARRAY['active'::character varying, 'suspended'::character varying, 'banned'::character varying])::text[])))
);


ALTER TABLE public.traders OWNER TO postgres;

--
-- Name: livery_order_details; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.livery_order_details AS
 SELECT lo.livery_order_id,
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
    lo.created_at
   FROM (((public.livery_orders lo
     JOIN public.traders t ON ((lo.trader_id = t.trader_id)))
     JOIN public.liveries l ON ((lo.livery_id = l.livery_id)))
     JOIN public.aircrafts a ON ((l.compatible_aircraft = a.aircraft_id)));


ALTER VIEW public.livery_order_details OWNER TO postgres;

--
-- Name: livery_orders_livery_order_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.livery_orders ALTER COLUMN livery_order_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.livery_orders_livery_order_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: livery_price_options; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.livery_price_options (
    option_id integer NOT NULL,
    livery_id integer NOT NULL,
    option_group integer DEFAULT 1 NOT NULL,
    currency character varying(20) NOT NULL,
    amount numeric(10,2) NOT NULL,
    is_negotiable boolean DEFAULT true NOT NULL,
    CONSTRAINT chk_option_amount CHECK ((amount >= (0)::numeric)),
    CONSTRAINT chk_option_currency CHECK (((currency)::text = ANY ((ARRAY['robux'::character varying, 'wingz_point'::character varying, 'cash'::character varying])::text[])))
);


ALTER TABLE public.livery_price_options OWNER TO postgres;

--
-- Name: livery_price_options_option_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.livery_price_options ALTER COLUMN option_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.livery_price_options_option_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: traders_trader_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.traders ALTER COLUMN trader_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.traders_trader_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: user_wallets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_wallets (
    wallet_id integer NOT NULL,
    trader_id integer NOT NULL,
    wingz_point numeric(10,2) DEFAULT 0 NOT NULL,
    cash numeric(10,2) DEFAULT 0 NOT NULL,
    CONSTRAINT chk_cash CHECK ((cash >= (0)::numeric)),
    CONSTRAINT chk_wingz_point CHECK ((wingz_point >= (0)::numeric))
);


ALTER TABLE public.user_wallets OWNER TO postgres;

--
-- Name: user_wallets_wallet_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.user_wallets ALTER COLUMN wallet_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.user_wallets_wallet_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallet_transactions (
    tx_id integer NOT NULL,
    wallet_id integer NOT NULL,
    currency character varying(20) NOT NULL,
    amount numeric(10,2) NOT NULL,
    tx_type character varying(30) NOT NULL,
    reference_id integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT wallet_transactions_currency_check CHECK (((currency)::text = ANY ((ARRAY['wingz_point'::character varying, 'cash'::character varying])::text[]))),
    CONSTRAINT wallet_transactions_tx_type_check CHECK (((tx_type)::text = ANY ((ARRAY['order_purchase'::character varying, 'order_sale'::character varying, 'commission_payment'::character varying, 'refund'::character varying, 'admin_adjustment'::character varying])::text[])))
);


ALTER TABLE public.wallet_transactions OWNER TO postgres;

--
-- Name: wallet_transactions_tx_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.wallet_transactions ALTER COLUMN tx_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.wallet_transactions_tx_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: aircrafts; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.aircrafts OVERRIDING SYSTEM VALUE VALUES (2, 'Bombardier CRJ-700', 'Regional');
INSERT INTO public.aircrafts OVERRIDING SYSTEM VALUE VALUES (3, 'Boeing 747-400F', 'Cargo');
INSERT INTO public.aircrafts OVERRIDING SYSTEM VALUE VALUES (4, 'Douglas DC-3', 'Classic Prop');
INSERT INTO public.aircrafts OVERRIDING SYSTEM VALUE VALUES (5, 'Concorde', 'Supersonic');
INSERT INTO public.aircrafts OVERRIDING SYSTEM VALUE VALUES (10, 'Su-27 Flanker', 'Military Jet');
INSERT INTO public.aircrafts OVERRIDING SYSTEM VALUE VALUES (12, 'F-15E Strike Eagle', 'Military Jet');
INSERT INTO public.aircrafts OVERRIDING SYSTEM VALUE VALUES (13, 'An-225 Mriya', 'Cargo');
INSERT INTO public.aircrafts OVERRIDING SYSTEM VALUE VALUES (1, 'Cessna 172 Skyhawk', 'General Aviation');


--
-- Data for Name: commission_deliveries; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.commission_deliveries OVERRIDING SYSTEM VALUE VALUES (1, 1, 'rbxassetid://14092837491/cessna_redbull.png', '2026-10-02 23:28:57.998294', 'approved');
INSERT INTO public.commission_deliveries OVERRIDING SYSTEM VALUE VALUES (2, 2, 'rbxassetid://14092838502/crj700_horizon.png', '2026-10-02 23:28:57.998294', 'pending');
INSERT INTO public.commission_deliveries OVERRIDING SYSTEM VALUE VALUES (3, 3, 'rbxassetid://14092839913/b747_polar.png', '2026-10-02 23:28:57.998294', 'pending');
INSERT INTO public.commission_deliveries OVERRIDING SYSTEM VALUE VALUES (4, 4, 'rbxassetid://14092841024/dc3_invasion.png', '2026-10-02 23:28:57.998294', 'approved');
INSERT INTO public.commission_deliveries OVERRIDING SYSTEM VALUE VALUES (5, 5, 'rbxassetid://14092842135/concorde_landor.png', '2026-10-02 23:28:57.998294', 'rejected');
INSERT INTO public.commission_deliveries OVERRIDING SYSTEM VALUE VALUES (201, 501, 'rbxassetid://14092855010/su27_redstar.png', '2026-09-11 10:00:00', 'approved');
INSERT INTO public.commission_deliveries OVERRIDING SYSTEM VALUE VALUES (202, 502, 'rbxassetid://14092855020/concorde_camo.png', '2026-09-16 18:20:00', 'approved');
INSERT INTO public.commission_deliveries OVERRIDING SYSTEM VALUE VALUES (203, 504, 'rbxassetid://14092855030/concorde_white.png', '2026-09-13 11:45:00', 'approved');


--
-- Data for Name: commission_has_deliveries; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.commission_has_deliveries VALUES (1, 1, '2026-10-02 23:28:57.998294');
INSERT INTO public.commission_has_deliveries VALUES (2, 2, '2026-10-02 23:28:57.998294');
INSERT INTO public.commission_has_deliveries VALUES (3, 3, '2026-10-02 23:28:57.998294');
INSERT INTO public.commission_has_deliveries VALUES (4, 4, '2026-10-02 23:28:57.998294');
INSERT INTO public.commission_has_deliveries VALUES (5, 5, '2026-10-02 23:28:57.998294');
INSERT INTO public.commission_has_deliveries VALUES (101, 201, '2026-09-11 10:05:00');
INSERT INTO public.commission_has_deliveries VALUES (104, 202, '2026-09-16 18:25:00');
INSERT INTO public.commission_has_deliveries VALUES (102, 203, '2026-09-13 11:50:00');


--
-- Data for Name: commissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (1, 1, 2, 1, 'Red Bull Aerobatic livery for Cessna 172', 350, 'completed', '2026-10-02 23:28:57.998294');
INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (2, 4, 3, 2, 'Horizon Air regional livery for CRJ-700', 600, 'in_progress', '2026-10-02 23:28:57.998294');
INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (3, 1, 5, 3, 'Retro Polar Air Cargo livery for Boeing 747-400F', 950, 'pending', '2026-10-02 23:28:57.998294');
INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (5, 1, 3, 5, 'Modern British Airways Landor livery for Concorde', 1200, 'accepted', '2026-10-02 23:28:57.998294');
INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (4, 4, 2, 4, 'D-Day Invasion Stripes custom scheme for Douglas DC-3', 750, 'completed', '2026-10-02 23:28:57.998294');
INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (101, 10, 12, 10, 'Custom Su-27 Flanker Red Star Livery', 1500, 'completed', '2026-09-09 12:00:00');
INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (103, 10, 12, 10, 'Su-27 Digital Camo', 1200, 'pending', '2026-09-09 12:00:00');
INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (102, 11, 12, 5, 'Standard Concorde White', 800, 'completed', '2026-09-09 12:00:00');
INSERT INTO public.commissions OVERRIDING SYSTEM VALUE VALUES (104, 11, 12, 5, 'Camouflage Pattern for Concorde', 2000, 'completed', '2026-09-09 12:00:00');


--
-- Data for Name: liveries; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (5, 3, 5, false, NULL, 'Concorde British Airways Landor', 'public', NULL, '2026-12-16 04:12:57.43694');
INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (503, 12, 10, false, NULL, 'Su-27 Standard Flanker', 'public', NULL, '2026-12-16 04:12:57.43694');
INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (1, 2, 1, true, 1, 'Cessna Red Bull Aerobatic', 'private', NULL, '2026-12-16 04:12:57.43694');
INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (2, 3, 2, true, 2, 'CRJ-700 Horizon Air', 'private', NULL, '2026-12-16 04:12:57.43694');
INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (3, 5, 3, true, 3, 'Boeing 747-400F Retro Polar', 'private', NULL, '2026-12-16 04:12:57.43694');
INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (4, 2, 4, true, 4, 'Douglas DC-3 D-Day Invasion Stripes', 'private', NULL, '2026-12-16 04:12:57.43694');
INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (504, 12, 5, true, 102, 'Concorde Standard White', 'private', NULL, '2026-12-16 04:12:57.43694');
INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (501, 12, 10, true, 101, 'Su-27 Red Star Custom', 'private', NULL, '2026-12-16 04:12:57.43694');
INSERT INTO public.liveries OVERRIDING SYSTEM VALUE VALUES (502, 12, 5, true, 104, 'Concorde Camouflage Pattern', 'private', NULL, '2026-12-16 04:12:57.43694');


--
-- Data for Name: livery_images; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: livery_offers; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: livery_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.livery_orders OVERRIDING SYSTEM VALUE VALUES (1, 1, 1, 1, '2026-10-02 23:28:57.998294', NULL, 350.00, 0.00, 0.00, 'completed');
INSERT INTO public.livery_orders OVERRIDING SYSTEM VALUE VALUES (4, 4, 4, 1, '2026-10-02 23:28:57.998294', NULL, 750.00, 0.00, 0.00, 'completed');
INSERT INTO public.livery_orders OVERRIDING SYSTEM VALUE VALUES (5, 1, 5, 2, '2026-10-02 23:28:57.998294', NULL, 400.00, 0.00, 0.00, 'completed');
INSERT INTO public.livery_orders OVERRIDING SYSTEM VALUE VALUES (1001, 10, 501, 1, '2026-09-15 10:30:00', NULL, 0.00, 500.00, 0.00, 'completed');
INSERT INTO public.livery_orders OVERRIDING SYSTEM VALUE VALUES (1002, 11, 502, 1, '2026-09-18 14:15:22', NULL, 0.00, 1200.00, 0.00, 'completed');
INSERT INTO public.livery_orders OVERRIDING SYSTEM VALUE VALUES (1003, 10, 503, 2, '2026-09-20 11:00:00', NULL, 300.00, 0.00, 0.00, 'completed');


--
-- Data for Name: livery_price_options; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.livery_price_options OVERRIDING SYSTEM VALUE VALUES (1, 5, 1, 'robux', 400.00, true);
INSERT INTO public.livery_price_options OVERRIDING SYSTEM VALUE VALUES (2, 5, 2, 'wingz_point', 800.00, true);
INSERT INTO public.livery_price_options OVERRIDING SYSTEM VALUE VALUES (3, 503, 1, 'robux', 300.00, true);
INSERT INTO public.livery_price_options OVERRIDING SYSTEM VALUE VALUES (4, 503, 2, 'wingz_point', 600.00, true);


--
-- Data for Name: traders; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (1, 'SkylinePilot', false, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (2, 'AeroArtist', true, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (3, 'RunwayPainter', true, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (4, 'CaptainWindz', false, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (5, 'VintageWings', true, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (10, 'SkyPilot99', false, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (11, 'AceAviator', false, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (12, 'ArtistViper', true, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (13, 'AeroCraftsman', true, NULL, 'active', '2026-12-16 04:12:57.419376');
INSERT INTO public.traders OVERRIDING SYSTEM VALUE VALUES (14, 'VectorWings', true, NULL, 'active', '2026-12-16 04:12:57.419376');


--
-- Data for Name: user_wallets; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (1, 1, 450.00, 125000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (2, 2, 3200.00, 850000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (3, 3, 1950.00, 420000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (4, 4, 800.00, 95000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (5, 5, 2750.00, 610000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (10, 10, 500.00, 150000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (11, 11, 1200.00, 300000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (12, 12, 4500.00, 950000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (13, 13, 2100.00, 520000.00);
INSERT INTO public.user_wallets OVERRIDING SYSTEM VALUE VALUES (14, 14, 3100.00, 780000.00);


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Name: aircrafts_aircraft_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.aircrafts_aircraft_id_seq', 13, true);


--
-- Name: commission_deliveries_delivery_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.commission_deliveries_delivery_id_seq', 203, true);


--
-- Name: commissions_commission_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.commissions_commission_id_seq', 104, true);


--
-- Name: liveries_livery_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.liveries_livery_id_seq', 504, true);


--
-- Name: livery_images_image_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.livery_images_image_id_seq', 1, false);


--
-- Name: livery_offers_offer_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.livery_offers_offer_id_seq', 1, false);


--
-- Name: livery_orders_livery_order_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.livery_orders_livery_order_id_seq', 1003, true);


--
-- Name: livery_price_options_option_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.livery_price_options_option_id_seq', 5, true);


--
-- Name: traders_trader_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.traders_trader_id_seq', 14, true);


--
-- Name: user_wallets_wallet_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_wallets_wallet_id_seq', 14, true);


--
-- Name: wallet_transactions_tx_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.wallet_transactions_tx_id_seq', 1, false);


--
-- Name: aircrafts aircrafts_model_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.aircrafts
    ADD CONSTRAINT aircrafts_model_name_key UNIQUE (model_name);


--
-- Name: aircrafts aircrafts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.aircrafts
    ADD CONSTRAINT aircrafts_pkey PRIMARY KEY (aircraft_id);


--
-- Name: commission_deliveries commission_deliveries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commission_deliveries
    ADD CONSTRAINT commission_deliveries_pkey PRIMARY KEY (delivery_id);


--
-- Name: commission_has_deliveries commission_has_deliveries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commission_has_deliveries
    ADD CONSTRAINT commission_has_deliveries_pkey PRIMARY KEY (commission_id, delivery_id);


--
-- Name: commissions commissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT commissions_pkey PRIMARY KEY (commission_id);


--
-- Name: liveries liveries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.liveries
    ADD CONSTRAINT liveries_pkey PRIMARY KEY (livery_id);


--
-- Name: livery_images livery_images_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_images
    ADD CONSTRAINT livery_images_pkey PRIMARY KEY (image_id);


--
-- Name: livery_offers livery_offers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_offers
    ADD CONSTRAINT livery_offers_pkey PRIMARY KEY (offer_id);


--
-- Name: livery_orders livery_orders_offer_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_orders
    ADD CONSTRAINT livery_orders_offer_id_key UNIQUE (offer_id);


--
-- Name: livery_orders livery_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_orders
    ADD CONSTRAINT livery_orders_pkey PRIMARY KEY (livery_order_id);


--
-- Name: livery_price_options livery_price_options_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_price_options
    ADD CONSTRAINT livery_price_options_pkey PRIMARY KEY (option_id);


--
-- Name: traders traders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.traders
    ADD CONSTRAINT traders_pkey PRIMARY KEY (trader_id);


--
-- Name: traders traders_roblox_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.traders
    ADD CONSTRAINT traders_roblox_user_id_key UNIQUE (roblox_user_id);


--
-- Name: traders traders_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.traders
    ADD CONSTRAINT traders_username_key UNIQUE (username);


--
-- Name: commission_has_deliveries uq_delivery_single_commission; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commission_has_deliveries
    ADD CONSTRAINT uq_delivery_single_commission UNIQUE (delivery_id);


--
-- Name: livery_price_options uq_livery_group_currency; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_price_options
    ADD CONSTRAINT uq_livery_group_currency UNIQUE (livery_id, option_group, currency);


--
-- Name: user_wallets user_wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_wallets
    ADD CONSTRAINT user_wallets_pkey PRIMARY KEY (wallet_id);


--
-- Name: user_wallets user_wallets_trader_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_wallets
    ADD CONSTRAINT user_wallets_trader_id_key UNIQUE (trader_id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (tx_id);


--
-- Name: idx_livery_images_livery_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_livery_images_livery_order ON public.livery_images USING btree (livery_id, display_order);


--
-- Name: idx_livery_offers_buyer_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_livery_offers_buyer_id ON public.livery_offers USING btree (buyer_id);


--
-- Name: idx_livery_offers_livery_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_livery_offers_livery_status ON public.livery_offers USING btree (livery_id, status);


--
-- Name: idx_livery_orders_livery_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_livery_orders_livery_id ON public.livery_orders USING btree (livery_id);


--
-- Name: idx_livery_orders_trader_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_livery_orders_trader_id ON public.livery_orders USING btree (trader_id);


--
-- Name: idx_wallet_transactions_wallet_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_wallet_transactions_wallet_id ON public.wallet_transactions USING btree (wallet_id, created_at DESC);


--
-- Name: uq_livery_primary_image; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_livery_primary_image ON public.livery_images USING btree (livery_id) WHERE (is_primary = true);


--
-- Name: commission_deliveries fk_commission_deliveries_livery; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commission_deliveries
    ADD CONSTRAINT fk_commission_deliveries_livery FOREIGN KEY (livery_id) REFERENCES public.liveries(livery_id) ON DELETE CASCADE;


--
-- Name: commission_has_deliveries fk_commission_has_deliveries_commission; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commission_has_deliveries
    ADD CONSTRAINT fk_commission_has_deliveries_commission FOREIGN KEY (commission_id) REFERENCES public.commissions(commission_id) ON DELETE CASCADE;


--
-- Name: commission_has_deliveries fk_commission_has_deliveries_delivery; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commission_has_deliveries
    ADD CONSTRAINT fk_commission_has_deliveries_delivery FOREIGN KEY (delivery_id) REFERENCES public.commission_deliveries(delivery_id) ON DELETE CASCADE;


--
-- Name: commissions fk_commissions_aircraft; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT fk_commissions_aircraft FOREIGN KEY (aircraft_id) REFERENCES public.aircrafts(aircraft_id) ON DELETE RESTRICT;


--
-- Name: commissions fk_commissions_artist; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT fk_commissions_artist FOREIGN KEY (artist_id) REFERENCES public.traders(trader_id) ON DELETE RESTRICT;


--
-- Name: commissions fk_commissions_client; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.commissions
    ADD CONSTRAINT fk_commissions_client FOREIGN KEY (client_id) REFERENCES public.traders(trader_id) ON DELETE RESTRICT;


--
-- Name: liveries fk_liveries_aircraft; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.liveries
    ADD CONSTRAINT fk_liveries_aircraft FOREIGN KEY (compatible_aircraft) REFERENCES public.aircrafts(aircraft_id) ON DELETE RESTRICT;


--
-- Name: liveries fk_liveries_commission; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.liveries
    ADD CONSTRAINT fk_liveries_commission FOREIGN KEY (commission_id) REFERENCES public.commissions(commission_id) ON DELETE SET NULL;


--
-- Name: liveries fk_liveries_creator; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.liveries
    ADD CONSTRAINT fk_liveries_creator FOREIGN KEY (creator_id) REFERENCES public.traders(trader_id) ON DELETE CASCADE;


--
-- Name: livery_orders fk_livery_orders_livery; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_orders
    ADD CONSTRAINT fk_livery_orders_livery FOREIGN KEY (livery_id) REFERENCES public.liveries(livery_id) ON DELETE RESTRICT;


--
-- Name: livery_orders fk_livery_orders_trader; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_orders
    ADD CONSTRAINT fk_livery_orders_trader FOREIGN KEY (trader_id) REFERENCES public.traders(trader_id) ON DELETE RESTRICT;


--
-- Name: user_wallets fk_user_wallets_trader; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_wallets
    ADD CONSTRAINT fk_user_wallets_trader FOREIGN KEY (trader_id) REFERENCES public.traders(trader_id) ON DELETE CASCADE;


--
-- Name: livery_images livery_images_livery_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_images
    ADD CONSTRAINT livery_images_livery_id_fkey FOREIGN KEY (livery_id) REFERENCES public.liveries(livery_id) ON DELETE CASCADE;


--
-- Name: livery_offers livery_offers_buyer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_offers
    ADD CONSTRAINT livery_offers_buyer_id_fkey FOREIGN KEY (buyer_id) REFERENCES public.traders(trader_id) ON DELETE RESTRICT;


--
-- Name: livery_offers livery_offers_livery_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_offers
    ADD CONSTRAINT livery_offers_livery_id_fkey FOREIGN KEY (livery_id) REFERENCES public.liveries(livery_id) ON DELETE CASCADE;


--
-- Name: livery_offers livery_offers_parent_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_offers
    ADD CONSTRAINT livery_offers_parent_offer_id_fkey FOREIGN KEY (parent_offer_id) REFERENCES public.livery_offers(offer_id) ON DELETE SET NULL;


--
-- Name: livery_orders livery_orders_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_orders
    ADD CONSTRAINT livery_orders_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.livery_offers(offer_id) ON DELETE RESTRICT;


--
-- Name: livery_price_options livery_price_options_livery_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livery_price_options
    ADD CONSTRAINT livery_price_options_livery_id_fkey FOREIGN KEY (livery_id) REFERENCES public.liveries(livery_id) ON DELETE CASCADE;


--
-- Name: wallet_transactions wallet_transactions_wallet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_wallet_id_fkey FOREIGN KEY (wallet_id) REFERENCES public.user_wallets(wallet_id) ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict 1znvwfpPbZ9ZTKAwBPCm5b1AOBzpX4VCF7atenstkmoPAzJyIfK8CSGLzBImX2D

