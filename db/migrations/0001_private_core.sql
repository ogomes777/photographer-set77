-- PHOTOGRAPHER SET — private core schema (v1)
-- Applies to: local dev/test PostgreSQL (scripts/local-db.sh). NOT applied to any
-- hosted/production database. Portable to Supabase Postgres (schema `ps` must NOT be
-- added to the exposed API schemas). See docs/IMPLEMENTATION_PLAN.md §Phase 3.
--
-- Security model
--   * Deny by default: RLS enabled AND forced on every table; no PUBLIC privileges.
--   * The server logs in as `ps_server` (NOINHERIT, no privileges of its own) and, inside
--     each transaction, does `SET LOCAL ROLE` to exactly one context role:
--       ps_auth    authentication tables only (OTP, sessions, passkeys, rate limits)
--       ps_client  a customer; rows keyed on ps.uid() = current_setting('ps.user_id')
--       ps_staff   an operator; every policy also re-checks ps.is_staff()
--       ps_system  payment reconciliation (webhooks) only
--   * No role has BYPASSRLS. No SECURITY DEFINER functions.
--   * No biometric data of any kind: no face templates, embeddings or selfies.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ps_client') THEN CREATE ROLE ps_client NOLOGIN NOBYPASSRLS; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ps_staff')  THEN CREATE ROLE ps_staff  NOLOGIN NOBYPASSRLS; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ps_auth')   THEN CREATE ROLE ps_auth   NOLOGIN NOBYPASSRLS; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ps_system') THEN CREATE ROLE ps_system NOLOGIN NOBYPASSRLS; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ps_server') THEN
    CREATE ROLE ps_server LOGIN NOINHERIT NOBYPASSRLS NOSUPERUSER NOCREATEDB NOCREATEROLE;
  END IF;
END $$;

GRANT ps_client, ps_staff, ps_auth, ps_system TO ps_server;

CREATE SCHEMA ps;
REVOKE ALL ON SCHEMA ps FROM PUBLIC;
GRANT USAGE ON SCHEMA ps TO ps_client, ps_staff, ps_auth, ps_system;
ALTER DEFAULT PRIVILEGES IN SCHEMA ps REVOKE ALL ON TABLES FROM PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA ps REVOKE ALL ON FUNCTIONS FROM PUBLIC;

-- ── helpers ──────────────────────────────────────────────────────────────────
CREATE FUNCTION ps.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT CASE WHEN coalesce(current_setting('ps.user_id', true), '') ~ '^[0-9a-f-]{36}$'
              THEN current_setting('ps.user_id', true)::uuid END
$$;

-- Hash of a redemption token the caller has just presented (hex, set per transaction).
CREATE FUNCTION ps.redeem_hash() RETURNS bytea LANGUAGE sql STABLE AS $$
  SELECT CASE WHEN coalesce(current_setting('ps.redeem_hash', true), '') ~ '^[0-9a-f]{64}$'
              THEN decode(current_setting('ps.redeem_hash', true), 'hex') END
$$;

CREATE FUNCTION ps.touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;

-- ── identity ─────────────────────────────────────────────────────────────────
CREATE TABLE ps.users (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email        text NOT NULL UNIQUE CHECK (email = lower(email) AND length(email) <= 254 AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  display_name text CHECK (length(display_name) <= 80),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ps.staff_roles (
  user_id    uuid PRIMARY KEY REFERENCES ps.users(id) ON DELETE CASCADE,
  role       text NOT NULL CHECK (role IN ('admin', 'operator')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION ps.is_staff() RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM ps.staff_roles WHERE user_id = ps.uid())
$$;

CREATE TABLE ps.auth_otps (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       text NOT NULL,
  code_hash   bytea NOT NULL CHECK (length(code_hash) = 32),
  expires_at  timestamptz NOT NULL,
  attempts    int NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  consumed_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_otps_email_idx ON ps.auth_otps (email, created_at DESC);

CREATE TABLE ps.auth_sessions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash bytea NOT NULL UNIQUE CHECK (length(token_hash) = 32),
  user_id    uuid NOT NULL REFERENCES ps.users(id) ON DELETE CASCADE,
  method     text NOT NULL CHECK (method IN ('otp', 'passkey')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

CREATE TABLE ps.passkeys (
  credential_id text PRIMARY KEY CHECK (length(credential_id) <= 1024),
  user_id       uuid NOT NULL REFERENCES ps.users(id) ON DELETE CASCADE,
  public_key    bytea NOT NULL,
  counter       bigint NOT NULL DEFAULT 0 CHECK (counter >= 0),
  transports    text[] NOT NULL DEFAULT '{}',
  device_type   text,
  backed_up     boolean,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_used_at  timestamptz
);
CREATE INDEX passkeys_user_idx ON ps.passkeys (user_id);

CREATE TABLE ps.webauthn_challenges (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES ps.users(id) ON DELETE CASCADE,
  purpose     text NOT NULL CHECK (purpose IN ('register', 'login')),
  challenge   text NOT NULL UNIQUE,
  expires_at  timestamptz NOT NULL,
  consumed_at timestamptz
);

CREATE TABLE ps.rate_limits (
  bucket       text NOT NULL,
  window_start timestamptz NOT NULL,
  hits         int NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, window_start)
);

-- ── events, sessions, photos ────────────────────────────────────────────────
CREATE TABLE ps.events (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80),
  name       text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  starts_on  date,
  ends_on    date,
  city       text CHECK (length(city) <= 80),
  visibility text NOT NULL DEFAULT 'hidden' CHECK (visibility IN ('public', 'unlisted', 'hidden')),
  created_by uuid REFERENCES ps.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on IS NULL OR starts_on IS NULL OR ends_on >= starts_on)
);

CREATE TABLE ps.capture_sessions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id    uuid NOT NULL REFERENCES ps.events(id) ON DELETE RESTRICT,
  label       text CHECK (length(label) <= 80),           -- operator note; never PII
  token_hash  bytea NOT NULL UNIQUE CHECK (length(token_hash) = 32),
  state       text NOT NULL DEFAULT 'issued' CHECK (state IN ('issued', 'redeemed', 'revoked')),
  expires_at  timestamptz NOT NULL,
  redeemed_by uuid REFERENCES ps.users(id),
  redeemed_at timestamptz,
  revoked_at  timestamptz,
  first_file  text CHECK (length(first_file) <= 200),
  last_file   text CHECK (length(last_file) <= 200),
  created_by  uuid REFERENCES ps.users(id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, event_id),
  CHECK (state <> 'issued'   OR (redeemed_by IS NULL AND revoked_at IS NULL)),
  CHECK (state <> 'redeemed' OR (redeemed_by IS NOT NULL AND redeemed_at IS NOT NULL AND revoked_at IS NULL)),
  CHECK (state <> 'revoked'  OR revoked_at IS NOT NULL)
);

CREATE TABLE ps.photos (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id     uuid NOT NULL REFERENCES ps.events(id) ON DELETE RESTRICT,
  preview_key  text NOT NULL UNIQUE,
  width        int NOT NULL CHECK (width > 0),
  height       int NOT NULL CHECK (height > 0),
  state        text NOT NULL DEFAULT 'uploaded' CHECK (state IN ('uploaded', 'reviewed', 'published', 'withdrawn')),
  taken_at     timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  UNIQUE (id, event_id)
);

CREATE FUNCTION ps.guard_photo_transition() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.event_id <> OLD.event_id OR NEW.preview_key <> OLD.preview_key THEN
    RAISE EXCEPTION 'photo identity is immutable';
  END IF;
  IF NEW.state <> OLD.state AND NOT (
       (OLD.state = 'uploaded'  AND NEW.state IN ('reviewed', 'withdrawn'))
    OR (OLD.state = 'reviewed'  AND NEW.state IN ('published', 'withdrawn', 'uploaded'))
    OR (OLD.state = 'published' AND NEW.state = 'withdrawn')
    OR (OLD.state = 'withdrawn' AND NEW.state IN ('reviewed', 'published'))) THEN
    RAISE EXCEPTION 'invalid photo transition % -> %', OLD.state, NEW.state;
  END IF;
  IF NEW.state = 'published' AND OLD.state <> 'published' THEN NEW.published_at := now(); END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER photos_guard BEFORE UPDATE ON ps.photos FOR EACH ROW EXECUTE FUNCTION ps.guard_photo_transition();

-- Originals live apart from photos so that read access to the private object key is
-- itself governed by RLS (entitlement required), not merely by server code.
CREATE TABLE ps.photo_originals (
  photo_id      uuid PRIMARY KEY,
  event_id      uuid NOT NULL,
  original_key  text NOT NULL UNIQUE,            -- untouched master; never served
  original_name text CHECK (length(original_name) <= 200),
  sha256        bytea NOT NULL CHECK (length(sha256) = 32),
  bytes         bigint NOT NULL CHECK (bytes > 0),
  mime          text NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp', 'image/tiff')),
  delivery_key  text NOT NULL UNIQUE,            -- delivered file: EXIF/GPS/serial stripped
  delivery_mime text NOT NULL CHECK (delivery_mime IN ('image/jpeg', 'image/png')),
  delivery_bytes bigint NOT NULL CHECK (delivery_bytes > 0),
  FOREIGN KEY (photo_id, event_id) REFERENCES ps.photos(id, event_id) ON DELETE CASCADE,
  UNIQUE (event_id, sha256)
);

-- Composite FKs make a cross-event association impossible.
CREATE TABLE ps.session_photos (
  session_id  uuid NOT NULL,
  photo_id    uuid NOT NULL,
  event_id    uuid NOT NULL,
  reviewed_by uuid REFERENCES ps.users(id),
  reviewed_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session_id, photo_id),
  FOREIGN KEY (session_id, event_id) REFERENCES ps.capture_sessions(id, event_id) ON DELETE CASCADE,
  FOREIGN KEY (photo_id, event_id) REFERENCES ps.photos(id, event_id) ON DELETE CASCADE,
  CHECK ((reviewed_by IS NULL) = (reviewed_at IS NULL))
);

CREATE TABLE ps.grants (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES ps.users(id) ON DELETE CASCADE,
  photo_id      uuid NOT NULL REFERENCES ps.photos(id) ON DELETE CASCADE,
  session_id    uuid,
  created_at    timestamptz NOT NULL DEFAULT now(),
  revoked_at    timestamptz,
  revoke_reason text CHECK (revoke_reason IN ('reported_by_client', 'operator', 'session_revoked', 'privacy_request')),
  UNIQUE (user_id, photo_id),
  FOREIGN KEY (session_id, photo_id) REFERENCES ps.session_photos(session_id, photo_id) ON DELETE CASCADE,
  CHECK ((revoked_at IS NULL) = (revoke_reason IS NULL))
);
CREATE INDEX grants_photo_idx ON ps.grants (photo_id);

-- ── commerce ─────────────────────────────────────────────────────────────────
CREATE TABLE ps.prices (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id   uuid NOT NULL REFERENCES ps.events(id) ON DELETE CASCADE,
  kind       text NOT NULL DEFAULT 'single' CHECK (kind IN ('single')),
  cents      int NOT NULL CHECK (cents > 0 AND cents <= 10000000),
  currency   text NOT NULL DEFAULT 'BRL' CHECK (currency = 'BRL'),
  active     boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES ps.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX prices_one_active ON ps.prices (event_id, kind) WHERE active;

CREATE TABLE ps.orders (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES ps.users(id),
  currency        text NOT NULL DEFAULT 'BRL' CHECK (currency = 'BRL'),
  total_cents     int NOT NULL CHECK (total_cents > 0),
  state           text NOT NULL DEFAULT 'pending'
                  CHECK (state IN ('pending', 'paid', 'failed', 'cancelled', 'refunded', 'charged_back')),
  idempotency_key text NOT NULL CHECK (idempotency_key ~ '^[A-Za-z0-9_-]{16,80}$'),
  provider        text NOT NULL CHECK (provider IN ('dev', 'mercadopago')),
  provider_ref    text CHECK (length(provider_ref) <= 200),
  checkout_url    text CHECK (length(checkout_url) <= 500 AND (checkout_url LIKE 'https://%' OR checkout_url LIKE '/dev/%')),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  paid_at         timestamptz,
  UNIQUE (user_id, idempotency_key),
  CHECK ((state = 'pending') = (paid_at IS NULL) OR state IN ('failed', 'cancelled'))
);
CREATE TRIGGER orders_touch BEFORE UPDATE ON ps.orders FOR EACH ROW EXECUTE FUNCTION ps.touch_updated_at();

CREATE FUNCTION ps.guard_order_transition() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.user_id <> OLD.user_id OR NEW.total_cents <> OLD.total_cents OR NEW.currency <> OLD.currency
     OR NEW.provider <> OLD.provider OR NEW.idempotency_key <> OLD.idempotency_key THEN
    RAISE EXCEPTION 'order identity is immutable';
  END IF;
  IF NEW.state <> OLD.state AND NOT (
       (OLD.state = 'pending' AND NEW.state IN ('paid', 'failed', 'cancelled'))
    OR (OLD.state = 'failed'  AND NEW.state IN ('paid', 'cancelled'))
    OR (OLD.state = 'paid'    AND NEW.state IN ('refunded', 'charged_back'))) THEN
    RAISE EXCEPTION 'invalid order transition % -> %', OLD.state, NEW.state;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER orders_guard BEFORE UPDATE ON ps.orders FOR EACH ROW EXECUTE FUNCTION ps.guard_order_transition();

CREATE TABLE ps.order_items (
  order_id             uuid NOT NULL REFERENCES ps.orders(id) ON DELETE CASCADE,
  photo_id             uuid NOT NULL REFERENCES ps.photos(id),
  price_snapshot_cents int NOT NULL CHECK (price_snapshot_cents > 0),
  PRIMARY KEY (order_id, photo_id)
);

CREATE TABLE ps.payments (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider            text NOT NULL CHECK (provider IN ('dev', 'mercadopago')),
  provider_payment_id text NOT NULL CHECK (length(provider_payment_id) <= 80),
  order_id            uuid REFERENCES ps.orders(id),
  status              text NOT NULL CHECK (length(status) <= 40),
  amount_cents        int NOT NULL,
  currency            text NOT NULL CHECK (length(currency) = 3),
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_payment_id)
);
CREATE TRIGGER payments_touch BEFORE UPDATE ON ps.payments FOR EACH ROW EXECUTE FUNCTION ps.touch_updated_at();

CREATE TABLE ps.webhook_receipts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider    text NOT NULL,
  event_key   text NOT NULL CHECK (length(event_key) <= 200),
  received_at timestamptz NOT NULL DEFAULT now(),
  result      text NOT NULL CHECK (length(result) <= 60),
  UNIQUE (provider, event_key)
);

CREATE TABLE ps.entitlements (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES ps.users(id),
  photo_id      uuid NOT NULL REFERENCES ps.photos(id),
  order_id      uuid NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  revoked_at    timestamptz,
  revoke_reason text CHECK (revoke_reason IN ('refunded', 'charged_back', 'operator', 'privacy_request')),
  UNIQUE (user_id, photo_id),
  FOREIGN KEY (order_id, photo_id) REFERENCES ps.order_items(order_id, photo_id)
);

-- ── operations ───────────────────────────────────────────────────────────────
CREATE TABLE ps.audit_events (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id     uuid,
  action       text NOT NULL CHECK (action ~ '^[a-z_.]{3,60}$'),
  subject_type text CHECK (length(subject_type) <= 40),
  subject_id   uuid,
  meta         jsonb NOT NULL DEFAULT '{}' CHECK (pg_column_size(meta) <= 4096),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ps.privacy_requests (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES ps.users(id),
  kind       text NOT NULL CHECK (kind IN ('access', 'correction', 'deletion', 'wrong_photo', 'other')),
  message    text CHECK (length(message) <= 1200),
  state      text NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'in_review', 'done', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ps.quotes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  contact    text NOT NULL CHECK (length(contact) BETWEEN 3 AND 160),
  kind       text NOT NULL CHECK (kind IN ('retrato', 'evento', 'marca', 'editorial', 'outro')),
  wanted_on  date,
  city       text CHECK (length(city) <= 80),
  message    text CHECK (length(message) <= 1200),
  consent_at timestamptz NOT NULL,
  state      text NOT NULL DEFAULT 'new' CHECK (state IN ('new', 'contacted', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ── RLS: enable + force everywhere ──────────────────────────────────────────
DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'ps' LOOP
    EXECUTE format('ALTER TABLE ps.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE ps.%I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON ps.%I FROM PUBLIC', t);
  END LOOP;
END $$;

GRANT EXECUTE ON FUNCTION ps.uid(), ps.redeem_hash(), ps.is_staff() TO ps_client, ps_staff, ps_auth, ps_system;

-- ps_auth: authentication tables only. The role itself is the boundary.
GRANT SELECT, INSERT ON ps.users TO ps_auth;
GRANT SELECT ON ps.staff_roles TO ps_auth;
GRANT SELECT, INSERT, UPDATE, DELETE ON ps.auth_otps, ps.auth_sessions, ps.webauthn_challenges, ps.rate_limits TO ps_auth;
GRANT SELECT, INSERT, UPDATE ON ps.passkeys TO ps_auth;
GRANT INSERT ON ps.audit_events TO ps_auth;
CREATE POLICY auth_users       ON ps.users               FOR ALL TO ps_auth USING (true) WITH CHECK (true);
CREATE POLICY auth_staff_read  ON ps.staff_roles         FOR SELECT TO ps_auth USING (true);
CREATE POLICY auth_otps        ON ps.auth_otps           FOR ALL TO ps_auth USING (true) WITH CHECK (true);
CREATE POLICY auth_sessions    ON ps.auth_sessions       FOR ALL TO ps_auth USING (true) WITH CHECK (true);
CREATE POLICY auth_passkeys    ON ps.passkeys            FOR ALL TO ps_auth USING (true) WITH CHECK (true);
CREATE POLICY auth_challenges  ON ps.webauthn_challenges FOR ALL TO ps_auth USING (true) WITH CHECK (true);
CREATE POLICY auth_rate        ON ps.rate_limits         FOR ALL TO ps_auth USING (true) WITH CHECK (true);
CREATE POLICY auth_audit       ON ps.audit_events        FOR INSERT TO ps_auth WITH CHECK (true);

-- ps_client: a customer acting on their own rows.
GRANT SELECT (id, email, display_name, created_at) ON ps.users TO ps_client;
CREATE POLICY client_users ON ps.users FOR SELECT TO ps_client USING (id = ps.uid());

GRANT SELECT (id, slug, name, starts_on, ends_on, city, visibility) ON ps.events TO ps_client;
CREATE POLICY client_events ON ps.events FOR SELECT TO ps_client USING (
  visibility IN ('public', 'unlisted')
  OR EXISTS (SELECT 1 FROM ps.capture_sessions cs WHERE cs.event_id = events.id AND cs.redeemed_by = ps.uid())
);

-- A session row is visible to a customer only once they hold its token (hash set for the
-- current transaction) or after they redeemed it. Redemption = the single allowed UPDATE.
GRANT SELECT (id, event_id, token_hash, state, expires_at, redeemed_by, redeemed_at, revoked_at) ON ps.capture_sessions TO ps_client;
GRANT UPDATE (state, redeemed_by, redeemed_at) ON ps.capture_sessions TO ps_client;
CREATE POLICY client_sessions_read ON ps.capture_sessions FOR SELECT TO ps_client USING (
  redeemed_by = ps.uid() OR (ps.redeem_hash() IS NOT NULL AND token_hash = ps.redeem_hash())
);
CREATE POLICY client_sessions_redeem ON ps.capture_sessions FOR UPDATE TO ps_client
  USING (state = 'issued' AND revoked_at IS NULL AND expires_at > now()
         AND ps.redeem_hash() IS NOT NULL AND token_hash = ps.redeem_hash() AND ps.uid() IS NOT NULL)
  WITH CHECK (state = 'redeemed' AND redeemed_by = ps.uid());

GRANT SELECT (session_id, photo_id, event_id, reviewed_at) ON ps.session_photos TO ps_client;
CREATE POLICY client_session_photos ON ps.session_photos FOR SELECT TO ps_client USING (
  EXISTS (SELECT 1 FROM ps.capture_sessions cs WHERE cs.id = session_photos.session_id AND cs.redeemed_by = ps.uid())
);

GRANT SELECT (id, user_id, photo_id, session_id, created_at, revoked_at, revoke_reason) ON ps.grants TO ps_client;
GRANT INSERT (user_id, photo_id, session_id) ON ps.grants TO ps_client;
GRANT UPDATE (revoked_at, revoke_reason) ON ps.grants TO ps_client;
CREATE POLICY client_grants_read ON ps.grants FOR SELECT TO ps_client USING (user_id = ps.uid());
CREATE POLICY client_grants_insert ON ps.grants FOR INSERT TO ps_client WITH CHECK (
  user_id = ps.uid() AND session_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM ps.session_photos sp JOIN ps.capture_sessions cs ON cs.id = sp.session_id
    WHERE sp.session_id = grants.session_id AND sp.photo_id = grants.photo_id
      AND sp.reviewed_at IS NOT NULL AND cs.redeemed_by = ps.uid() AND cs.state = 'redeemed')
);
-- A customer may only suspend their own grant ("this is not me").
CREATE POLICY client_grants_report ON ps.grants FOR UPDATE TO ps_client
  USING (user_id = ps.uid() AND revoked_at IS NULL)
  WITH CHECK (user_id = ps.uid() AND revoked_at IS NOT NULL AND revoke_reason = 'reported_by_client');

GRANT SELECT (id, event_id, preview_key, width, height, state, taken_at, published_at) ON ps.photos TO ps_client;
CREATE POLICY client_photos ON ps.photos FOR SELECT TO ps_client USING (
  state = 'published' AND EXISTS (
    SELECT 1 FROM ps.grants g WHERE g.photo_id = photos.id AND g.user_id = ps.uid() AND g.revoked_at IS NULL)
);

-- Delivery object keys: readable only with a live grant + live entitlement on a paid order.
GRANT SELECT (photo_id, delivery_key, delivery_mime, delivery_bytes) ON ps.photo_originals TO ps_client;
CREATE POLICY client_originals ON ps.photo_originals FOR SELECT TO ps_client USING (
  EXISTS (SELECT 1 FROM ps.photos p WHERE p.id = photo_originals.photo_id)          -- published + granted (photos RLS)
  AND EXISTS (
    SELECT 1 FROM ps.entitlements e JOIN ps.orders o ON o.id = e.order_id
    WHERE e.photo_id = photo_originals.photo_id AND e.user_id = ps.uid() AND e.revoked_at IS NULL
      AND o.user_id = ps.uid() AND o.state = 'paid')
);

GRANT SELECT (id, event_id, kind, cents, currency, active) ON ps.prices TO ps_client;
CREATE POLICY client_prices ON ps.prices FOR SELECT TO ps_client USING (active);

GRANT SELECT (id, user_id, currency, total_cents, state, provider, provider_ref, checkout_url, created_at, updated_at, paid_at, idempotency_key) ON ps.orders TO ps_client;
GRANT INSERT (user_id, total_cents, idempotency_key, provider) ON ps.orders TO ps_client;
GRANT UPDATE (provider_ref, checkout_url) ON ps.orders TO ps_client;
CREATE POLICY client_orders_read   ON ps.orders FOR SELECT TO ps_client USING (user_id = ps.uid());
CREATE POLICY client_orders_insert ON ps.orders FOR INSERT TO ps_client WITH CHECK (user_id = ps.uid() AND state = 'pending' AND paid_at IS NULL);
CREATE POLICY client_orders_ref    ON ps.orders FOR UPDATE TO ps_client
  USING (user_id = ps.uid() AND state = 'pending') WITH CHECK (user_id = ps.uid() AND state = 'pending');

GRANT SELECT, INSERT ON ps.order_items TO ps_client;
CREATE POLICY client_items_read ON ps.order_items FOR SELECT TO ps_client USING (
  EXISTS (SELECT 1 FROM ps.orders o WHERE o.id = order_items.order_id AND o.user_id = ps.uid())
);
-- Even if server code were wrong, an item can only be added for a photo the customer is
-- granted, that is published, at exactly the event's current active price.
CREATE POLICY client_items_insert ON ps.order_items FOR INSERT TO ps_client WITH CHECK (
  EXISTS (SELECT 1 FROM ps.orders o WHERE o.id = order_items.order_id AND o.user_id = ps.uid() AND o.state = 'pending')
  AND EXISTS (
    SELECT 1 FROM ps.photos p JOIN ps.prices pr ON pr.event_id = p.event_id AND pr.kind = 'single' AND pr.active
    WHERE p.id = order_items.photo_id AND pr.cents = order_items.price_snapshot_cents)
);

GRANT SELECT (id, user_id, photo_id, order_id, created_at, revoked_at) ON ps.entitlements TO ps_client;
CREATE POLICY client_entitlements ON ps.entitlements FOR SELECT TO ps_client USING (user_id = ps.uid());

GRANT INSERT ON ps.audit_events TO ps_client;
CREATE POLICY client_audit ON ps.audit_events FOR INSERT TO ps_client WITH CHECK (actor_id IS NOT DISTINCT FROM ps.uid());

GRANT INSERT (name, contact, kind, wanted_on, city, message, consent_at) ON ps.quotes TO ps_client;
CREATE POLICY client_quotes ON ps.quotes FOR INSERT TO ps_client WITH CHECK (state = 'new');

GRANT SELECT ON ps.privacy_requests TO ps_client;
GRANT INSERT (user_id, kind, message) ON ps.privacy_requests TO ps_client;
CREATE POLICY client_privacy_read   ON ps.privacy_requests FOR SELECT TO ps_client USING (user_id = ps.uid());
CREATE POLICY client_privacy_insert ON ps.privacy_requests FOR INSERT TO ps_client WITH CHECK (user_id = ps.uid() AND state = 'open');

-- ps_staff: operators. Every policy re-checks membership in staff_roles.
GRANT SELECT ON ps.staff_roles TO ps_staff;
CREATE POLICY staff_self ON ps.staff_roles FOR SELECT TO ps_staff USING (user_id = ps.uid());
GRANT SELECT (id, email) ON ps.users TO ps_staff;
CREATE POLICY staff_users ON ps.users FOR SELECT TO ps_staff USING (ps.is_staff());
GRANT SELECT, INSERT, UPDATE ON ps.events, ps.capture_sessions, ps.photos, ps.photo_originals, ps.session_photos, ps.grants, ps.prices TO ps_staff;
GRANT SELECT ON ps.orders, ps.order_items, ps.entitlements, ps.payments, ps.quotes, ps.privacy_requests TO ps_staff;
GRANT UPDATE (state) ON ps.quotes, ps.privacy_requests TO ps_staff;
GRANT INSERT ON ps.audit_events TO ps_staff;
GRANT SELECT ON ps.audit_events TO ps_staff;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['events','capture_sessions','photos','photo_originals','session_photos','grants','prices'] LOOP
    EXECUTE format('CREATE POLICY staff_rw ON ps.%I FOR ALL TO ps_staff USING (ps.is_staff()) WITH CHECK (ps.is_staff())', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['orders','order_items','entitlements','payments','audit_events'] LOOP
    EXECUTE format('CREATE POLICY staff_read ON ps.%I FOR SELECT TO ps_staff USING (ps.is_staff())', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['quotes','privacy_requests'] LOOP
    EXECUTE format('CREATE POLICY staff_rw ON ps.%I FOR ALL TO ps_staff USING (ps.is_staff()) WITH CHECK (ps.is_staff())', t);
  END LOOP;
END $$;
CREATE POLICY staff_audit_write ON ps.audit_events FOR INSERT TO ps_staff WITH CHECK (ps.is_staff() AND actor_id = ps.uid());

-- ps_system: payment reconciliation only (signature-verified webhooks + provider lookup).
GRANT SELECT, UPDATE (state, paid_at) ON ps.orders TO ps_system;
GRANT SELECT ON ps.order_items TO ps_system;
GRANT SELECT, INSERT, UPDATE ON ps.payments, ps.webhook_receipts TO ps_system;
GRANT SELECT, INSERT, UPDATE (revoked_at, revoke_reason) ON ps.entitlements TO ps_system;
GRANT INSERT ON ps.audit_events TO ps_system;
CREATE POLICY system_orders   ON ps.orders           FOR ALL TO ps_system USING (true) WITH CHECK (true);
CREATE POLICY system_items    ON ps.order_items      FOR SELECT TO ps_system USING (true);
CREATE POLICY system_payments ON ps.payments         FOR ALL TO ps_system USING (true) WITH CHECK (true);
CREATE POLICY system_receipts ON ps.webhook_receipts FOR ALL TO ps_system USING (true) WITH CHECK (true);
CREATE POLICY system_entitle  ON ps.entitlements     FOR ALL TO ps_system USING (true) WITH CHECK (true);
CREATE POLICY system_audit    ON ps.audit_events     FOR INSERT TO ps_system WITH CHECK (actor_id IS NULL);
