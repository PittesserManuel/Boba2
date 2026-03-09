-- ============================================================
-- Boba2: Bobatea Wiener Neustadt - Database Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('customer', 'worker', 'admin');
CREATE TYPE order_mode AS ENUM ('pickup', 'dine_in');
CREATE TYPE payment_method AS ENUM ('cash', 'card');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled');
CREATE TYPE pickup_status AS ENUM ('waiting', 'picked_up');
CREATE TYPE ingredient_type AS ENUM ('topping', 'sauce', 'syrup', 'fruit', 'extra');
CREATE TYPE station_type AS ENUM ('tea-bar', 'waffle', 'blender', 'special');
CREATE TYPE reward_type AS ENUM ('free_product', 'discount_percent', 'discount_fixed');
CREATE TYPE point_tx_type AS ENUM ('earned', 'redeemed', 'bonus', 'manual', 'refund');
CREATE TYPE news_category AS ENUM ('news', 'promotion', 'event');
CREATE TYPE member_tier AS ENUM ('bronze', 'silver', 'gold');

-- ============================================================
-- TABLES
-- ============================================================

-- 1. Locations
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  zip TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  opening_hours JSONB NOT NULL DEFAULT '{}',
  theme_color TEXT NOT NULL DEFAULT '#d41442',
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  username TEXT UNIQUE,
  display_name TEXT NOT NULL DEFAULT '',
  role user_role NOT NULL DEFAULT 'customer',
  location_id UUID REFERENCES locations(id),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  icon TEXT,
  station station_type NOT NULL DEFAULT 'tea-bar',
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(location_id, slug)
);

-- 4. Products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  base_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  prices JSONB,
  available_sizes TEXT[] NOT NULL DEFAULT '{}',
  available_temps TEXT[] NOT NULL DEFAULT '{}',
  allergens TEXT[] NOT NULL DEFAULT '{}',
  is_customizable BOOLEAN NOT NULL DEFAULT false,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  is_available BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(location_id, slug)
);

-- 5. Ingredients
CREATE TABLE ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  ingredient_type ingredient_type NOT NULL DEFAULT 'topping',
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  allergens TEXT[] NOT NULL DEFAULT '{}',
  is_available BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Product-Ingredient relationship
CREATE TABLE product_ingredients (
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  is_default BOOLEAN NOT NULL DEFAULT false,
  is_removable BOOLEAN NOT NULL DEFAULT true,
  PRIMARY KEY (product_id, ingredient_id)
);

-- 7. Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  order_number INT NOT NULL DEFAULT 0,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  order_mode order_mode NOT NULL DEFAULT 'pickup',
  table_number TEXT,
  status order_status NOT NULL DEFAULT 'pending',
  pickup_status pickup_status NOT NULL DEFAULT 'waiting',
  station_status JSONB NOT NULL DEFAULT '{}',
  payment_method payment_method NOT NULL DEFAULT 'cash',
  is_paid BOOLEAN NOT NULL DEFAULT false,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  member_id UUID,
  points_earned INT NOT NULL DEFAULT 0,
  coupon_id UUID,
  notes TEXT,
  estimated_ready_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Order Items
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  product_name TEXT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  size TEXT,
  temperature TEXT,
  sugar_level TEXT,
  ice_level TEXT,
  selected_ingredients JSONB NOT NULL DEFAULT '[]',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Members
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  birthday DATE,
  current_points INT NOT NULL DEFAULT 0,
  lifetime_points INT NOT NULL DEFAULT 0,
  tier member_tier NOT NULL DEFAULT 'bronze',
  streak_days INT NOT NULL DEFAULT 0,
  last_order_date DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(auth_user_id, location_id)
);

-- Fix forward reference: add FK from orders.member_id to members
-- (members table must exist first)
ALTER TABLE orders ADD CONSTRAINT orders_member_id_fkey
  FOREIGN KEY (member_id) REFERENCES members(id);

-- 10. Point Transactions
CREATE TABLE point_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  type point_tx_type NOT NULL,
  points INT NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  order_id UUID REFERENCES orders(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Rewards
CREATE TABLE rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  points_cost INT NOT NULL DEFAULT 0,
  reward_type reward_type NOT NULL DEFAULT 'free_product',
  reward_value DECIMAL(10,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Redeemed Rewards
CREATE TABLE redeemed_rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES rewards(id),
  reward_name TEXT NOT NULL,
  points_spent INT NOT NULL DEFAULT 0,
  is_used BOOLEAN NOT NULL DEFAULT false,
  used_at TIMESTAMPTZ,
  order_id UUID REFERENCES orders(id),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Coupons
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  discount_type TEXT NOT NULL DEFAULT 'percent' CHECK (discount_type IN ('percent', 'fixed')),
  discount_value DECIMAL(10,2) NOT NULL DEFAULT 0,
  min_order_value DECIMAL(10,2),
  max_uses INT NOT NULL DEFAULT 0,
  current_uses INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 year'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. News
CREATE TABLE news (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  category news_category NOT NULL DEFAULT 'news',
  image_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  members_only BOOLEAN NOT NULL DEFAULT false,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Upsells
CREATE TABLE upsells (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  trigger_category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  suggested_product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_location ON profiles(location_id);
CREATE INDEX idx_categories_location ON categories(location_id);
CREATE INDEX idx_categories_station ON categories(station);
CREATE INDEX idx_products_location ON products(location_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_visible ON products(is_visible, is_available);
CREATE INDEX idx_ingredients_location ON ingredients(location_id);
CREATE INDEX idx_ingredients_type ON ingredients(ingredient_type);
CREATE INDEX idx_orders_location ON orders(location_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at);
CREATE INDEX idx_orders_member ON orders(member_id);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_members_auth ON members(auth_user_id);
CREATE INDEX idx_members_location ON members(location_id);
CREATE INDEX idx_point_tx_member ON point_transactions(member_id);
CREATE INDEX idx_rewards_location ON rewards(location_id);
CREATE INDEX idx_coupons_code ON coupons(code);
CREATE INDEX idx_news_location ON news(location_id);
CREATE INDEX idx_news_published ON news(is_published);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_locations_updated_at BEFORE UPDATE ON locations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_ingredients_updated_at BEFORE UPDATE ON ingredients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_members_updated_at BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_rewards_updated_at BEFORE UPDATE ON rewards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_news_updated_at BEFORE UPDATE ON news
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ORDER NUMBER FUNCTION (daily counter per location)
-- ============================================================

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
DECLARE
  next_num INT;
BEGIN
  SELECT COALESCE(MAX(order_number), 0) + 1
  INTO next_num
  FROM orders
  WHERE location_id = NEW.location_id
    AND created_at::date = CURRENT_DATE;

  NEW.order_number = next_num;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_order_number BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE point_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE redeemed_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE upsells ENABLE ROW LEVEL SECURITY;

-- Public read policies (menu browsing)
CREATE POLICY "Public can read locations" ON locations FOR SELECT USING (true);
CREATE POLICY "Public can read visible categories" ON categories FOR SELECT USING (is_visible = true);
CREATE POLICY "Public can read visible products" ON products FOR SELECT USING (is_visible = true AND is_available = true);
CREATE POLICY "Public can read available ingredients" ON ingredients FOR SELECT USING (is_available = true);
CREATE POLICY "Public can read product_ingredients" ON product_ingredients FOR SELECT USING (true);
CREATE POLICY "Public can read active rewards" ON rewards FOR SELECT USING (is_active = true);
CREATE POLICY "Public can read active coupons" ON coupons FOR SELECT USING (is_active = true);
CREATE POLICY "Public can read published news" ON news FOR SELECT USING (is_published = true);
CREATE POLICY "Public can read active upsells" ON upsells FOR SELECT USING (is_active = true);

-- Authenticated users can read own profile
CREATE POLICY "Users can read own profile" ON profiles FOR SELECT
  USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Members can read own data
CREATE POLICY "Members can read own member" ON members FOR SELECT
  USING (auth.uid() = auth_user_id);
CREATE POLICY "Members can read own point transactions" ON point_transactions FOR SELECT
  USING (member_id IN (SELECT id FROM members WHERE auth_user_id = auth.uid()));
CREATE POLICY "Members can read own redeemed rewards" ON redeemed_rewards FOR SELECT
  USING (member_id IN (SELECT id FROM members WHERE auth_user_id = auth.uid()));

-- Orders: anyone can create, authenticated can read own
CREATE POLICY "Anyone can create orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can create order items" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can read own orders" ON orders FOR SELECT
  USING (
    member_id IN (SELECT id FROM members WHERE auth_user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'worker'))
  );
CREATE POLICY "Users can read own order items" ON order_items FOR SELECT
  USING (
    order_id IN (SELECT id FROM orders WHERE member_id IN (SELECT id FROM members WHERE auth_user_id = auth.uid()))
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'worker'))
  );

-- Admin full access (via service role key, bypasses RLS)
-- Worker can read/update orders
CREATE POLICY "Workers can update orders" ON orders FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'worker')));
