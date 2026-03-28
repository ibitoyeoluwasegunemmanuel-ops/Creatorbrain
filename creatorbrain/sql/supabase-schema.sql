-- ═══════════════════════════════════════════════════
-- CreatorBrain Phase 5 — Full Supabase Schema (Upgraded)
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════════

-- ── ENUMS ──────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'editor', 'support', 'user');
CREATE TYPE user_status AS ENUM ('active', 'suspended', 'banned');
CREATE TYPE plan_type AS ENUM ('free', 'pro', 'premium');
CREATE TYPE payment_status AS ENUM ('paid', 'pending', 'failed', 'refunded');
CREATE TYPE payment_gateway AS ENUM ('stripe', 'paystack', 'flutterwave'); -- Added flutterwave
CREATE TYPE content_type AS ENUM ('video', 'script', 'image');
CREATE TYPE content_status AS ENUM ('draft', 'generating', 'ready', 'published', 'failed');

-- ── PROFILES (extends auth.users) ──────────────────
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT UNIQUE NOT NULL,
  role user_role DEFAULT 'user',
  status user_status DEFAULT 'active',
  plan plan_type DEFAULT 'free',
  coins INTEGER DEFAULT 50 CHECK (coins >= 0),
  avatar_url TEXT,
  department TEXT, -- for staff only
  temp_password_set BOOLEAN DEFAULT FALSE, -- staff flag
  onboarded BOOLEAN DEFAULT FALSE,
  preferences JSONB DEFAULT '{}', -- niche, style, voice, etc.
  admin_note TEXT, -- internal admin note
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read/update their own profile
CREATE POLICY "profiles_self" ON profiles
  FOR ALL USING (auth.uid() = id);

-- Admins/super_admin can read all profiles
CREATE POLICY "profiles_admin_read" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin', 'support')
    )
  );

-- Admins can update any profile
CREATE POLICY "profiles_admin_update" ON profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
    )
  );

-- ── COIN TRANSACTIONS (AUDIT LOG) ──────────────────
CREATE TABLE coin_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL, -- positive = add, negative = deduct
  balance_after INTEGER NOT NULL,
  action TEXT NOT NULL, -- 'video_gen', 'script_gen', 'image_gen', 'admin_adjust', 'purchase', 'subscription'
  reason TEXT,
  performed_by UUID REFERENCES profiles(id), -- admin who adjusted
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE coin_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "coins_self" ON coin_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "coins_admin" ON coin_transactions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin','admin'))
);

-- ── SUBSCRIPTIONS ──────────────────────────────────
CREATE TABLE subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  plan plan_type DEFAULT 'free',
  status TEXT DEFAULT 'active', -- active, cancelled, past_due
  gateway payment_gateway,
  gateway_subscription_id TEXT, -- Stripe/Paystack sub ID
  gateway_customer_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subs_self" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "subs_admin" ON subscriptions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin','admin'))
);

-- ── PAYMENTS ───────────────────────────────────────
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  subscription_id UUID REFERENCES subscriptions(id),
  amount_usd DECIMAL(10,2),
  amount_ngn DECIMAL(12,2),
  currency TEXT DEFAULT 'USD',
  gateway payment_gateway,
  gateway_payment_id TEXT,
  gateway_reference TEXT UNIQUE,
  plan plan_type,
  status payment_status DEFAULT 'pending',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "payments_self" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "payments_admin" ON payments FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin','admin'))
);

-- ── CONTENT ────────────────────────────────────────
CREATE TABLE content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type content_type NOT NULL,
  status content_status DEFAULT 'draft',
  template JSONB DEFAULT '{}', -- content_type, character, voice, style, length
  topic TEXT,
  script TEXT,
  hook TEXT,
  scenes JSONB DEFAULT '[]',
  hashtags TEXT[],
  caption TEXT,
  hook_score INTEGER,
  viral_score INTEGER,
  coins_used INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "content_self" ON content FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "content_admin" ON content FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin','admin','editor'))
);

-- ── STAFF INVITATIONS ──────────────────────────────
CREATE TABLE staff_invitations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  role user_role NOT NULL,
  department TEXT,
  temp_password_hash TEXT NOT NULL,
  invited_by UUID REFERENCES profiles(id),
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '48 hours',
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE staff_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "invites_admin" ON staff_invitations FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
);

-- ── API SETTINGS (ADMIN ONLY) ──────────────────────
CREATE TABLE api_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key_name TEXT UNIQUE NOT NULL, -- 'anthropic', 'elevenlabs', 'openai', 'replicate', 'stripe', 'paystack', 'resend'
  -- Note: actual key values stored in Vault, not here
  is_active BOOLEAN DEFAULT FALSE,
  daily_budget_usd DECIMAL(8,2),
  usage_today JSONB DEFAULT '{}',
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Only super_admin can access
ALTER TABLE api_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "api_settings_super_admin" ON api_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
);

-- ── ACTIVITY LOG ───────────────────────────────────
CREATE TABLE activity_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB DEFAULT '{}',
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "log_admin" ON activity_log FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin','admin'))
);

-- ── PLATFORM SETTINGS ──────────────────────────────
CREATE TABLE platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "platform_settings_super" ON platform_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
);

-- Insert defaults
INSERT INTO platform_settings (key, value) VALUES
  ('free_coins_new_user', '50'),
  ('coin_costs', '{"script":1,"image":3,"voice":2,"video_short":2,"video_medium":5,"video_long":10,"video_extended":20}'),
  ('maintenance_mode', 'false'),
  ('allow_new_registrations', 'true'),
  ('paystack_enabled', 'true'),
  ('extended_video_enabled', 'true');

-- ── TRIGGERS ───────────────────────────────────────

-- Auto-create profile on auth.users insert
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER content_updated_at BEFORE UPDATE ON content FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER subs_updated_at BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── INDEXES ────────────────────────────────────────
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_status ON profiles(status);
CREATE INDEX idx_profiles_plan ON profiles(plan);
CREATE INDEX idx_content_user ON content(user_id);
CREATE INDEX idx_content_status ON content(status);
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_coin_tx_user ON coin_transactions(user_id);
CREATE INDEX idx_activity_user ON activity_log(user_id);
CREATE INDEX idx_activity_created ON activity_log(created_at DESC);
