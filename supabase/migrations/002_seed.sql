-- ============================================================
-- Boba2: Bobatea Wiener Neustadt - Seed Data
-- Based on real menu from bobatea.at/boba-wiener-neustadt/
-- ============================================================

-- ============================================================
-- LOCATION
-- ============================================================
INSERT INTO locations (id, name, slug, address, city, zip, phone, email, opening_hours, theme_color)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'Bobatea Wiener Neustadt',
  'wiener-neustadt',
  'Zehnergürtel 12-24',
  'Wiener Neustadt',
  '2700',
  '+43 2622 129940',
  'bobaaustria@hotmail.com',
  '{
    "monday":    {"open": "10:00", "close": "19:00"},
    "tuesday":   {"open": "10:00", "close": "19:00"},
    "wednesday": {"open": "10:00", "close": "19:00"},
    "thursday":  {"open": "10:00", "close": "19:00"},
    "friday":    {"open": "10:00", "close": "19:00"},
    "saturday":  {"open": "10:00", "close": "19:00"},
    "sunday":    {"open": "00:00", "close": "00:00", "closed": true}
  }',
  '#d41442'
);

DO $$
DECLARE
  loc_id UUID := '00000000-0000-4000-8000-000000000001';

  -- ========== Category IDs ==========
  cat_special    UUID := uuid_generate_v4();
  cat_cheezo     UUID := uuid_generate_v4();
  cat_yogurt     UUID := uuid_generate_v4();
  cat_waffle     UUID := uuid_generate_v4();
  cat_milk_tea   UUID := uuid_generate_v4();
  cat_bubble_milk UUID := uuid_generate_v4();
  cat_soda       UUID := uuid_generate_v4();
  cat_green_tea  UUID := uuid_generate_v4();
  cat_milkshake  UUID := uuid_generate_v4();

  -- ========== Ingredient IDs ==========
  ing_tapioca        UUID := uuid_generate_v4();
  ing_black_sugar_tp UUID := uuid_generate_v4();
  ing_popping        UUID := uuid_generate_v4();
  ing_coconut_jelly  UUID := uuid_generate_v4();
  ing_aloe           UUID := uuid_generate_v4();
  ing_pudding        UUID := uuid_generate_v4();
  ing_red_bean       UUID := uuid_generate_v4();
  ing_grass_jelly    UUID := uuid_generate_v4();
  ing_sago           UUID := uuid_generate_v4();
  ing_chia           UUID := uuid_generate_v4();
  ing_cream_cheese   UUID := uuid_generate_v4();
  ing_whipped_cream  UUID := uuid_generate_v4();
  ing_oreo           UUID := uuid_generate_v4();
  ing_chocolate      UUID := uuid_generate_v4();
  ing_caramel        UUID := uuid_generate_v4();
  ing_honey          UUID := uuid_generate_v4();
  ing_jelly_boba     UUID := uuid_generate_v4();
  ing_soft_serve     UUID := uuid_generate_v4();

BEGIN

-- ============================================================
-- CATEGORIES (9)
-- ============================================================
INSERT INTO categories (id, location_id, name, slug, description, icon, station, sort_order, is_visible) VALUES
  (cat_special,     loc_id, 'Special',               'special',               'Unsere exklusiven Kreationen – einzigartig & besonders!',          '✨', 'special',  1, true),
  (cat_cheezo,      loc_id, 'Cheezo',                'cheezo',                'Cream Cheese & Tapioca – fruchtiger Tee mit cremigem Cheese Foam.','🧀', 'tea-bar',  2, true),
  (cat_yogurt,      loc_id, 'Fruit Yogurt Frappé',   'fruit-yogurt-frappe',   'Cremig-fruchtige Yogurt-Frappés mit Coconut Jelly.',              '🥤', 'blender',  3, true),
  (cat_waffle,      loc_id, 'Bubble Waffle',          'bubble-waffle',         'Knusprige Bubble Waffeln mit köstlichen Toppings.',                '🧇', 'waffle',   4, true),
  (cat_milk_tea,    loc_id, 'Bubble Milk Tea',        'bubble-milk-tea',       'Klassischer Bubble Tea mit Black Sugar Tapioca.',                  '🧋', 'tea-bar',  5, true),
  (cat_bubble_milk, loc_id, 'Bubble Milk',            'bubble-milk',           'Cremige Milk-Drinks mit Black Sugar Tapioca.',                     '🥛', 'tea-bar',  6, true),
  (cat_soda,        loc_id, 'Soda Boba',              'soda-boba',             'Spritzige Soda-Getränke – add your favourite topping!',            '🫧', 'tea-bar',  7, true),
  (cat_green_tea,   loc_id, 'Fresh Fruit Green Tea',  'fresh-fruit-green-tea', 'Erfrischender Grüntee mit frischen Früchten.',                    '🍵', 'tea-bar',  8, true),
  (cat_milkshake,   loc_id, 'Milk Shake',             'milk-shake',            'Jelly Boba, Soft Serve Ice Cream & Cream.',                       '🍦', 'blender',  9, true);

-- ============================================================
-- INGREDIENTS (18)
-- ============================================================
INSERT INTO ingredients (id, location_id, name, description, ingredient_type, price, allergens, is_available, sort_order) VALUES
  -- Toppings
  (ing_tapioca,        loc_id, 'Tapioca',            'Klassische Tapioka-Perlen',                    'topping', 0.70, '{}',                      true, 1),
  (ing_black_sugar_tp, loc_id, 'Black Sugar Tapioca','Tapioka in schwarzem Zucker-Sirup',            'topping', 0.70, '{}',                      true, 2),
  (ing_popping,        loc_id, 'Popping Boba',       'Fruchtige Boba die im Mund platzen',           'topping', 0.70, '{}',                      true, 3),
  (ing_coconut_jelly,  loc_id, 'Coconut Jelly',      'Zarte Kokosnuss-Jelly-Stücke',                 'topping', 0.70, '{}',                      true, 4),
  (ing_aloe,           loc_id, 'Aloe Vera',          'Frische Aloe Vera Stücke',                     'topping', 0.70, '{}',                      true, 5),
  (ing_pudding,        loc_id, 'Pudding',             'Cremiger Pudding',                             'topping', 0.70, ARRAY['milk','eggs'],      true, 6),
  (ing_red_bean,       loc_id, 'Red Bean',            'Süße rote Bohnen',                             'topping', 0.70, '{}',                      true, 7),
  (ing_grass_jelly,    loc_id, 'Grass Jelly',         'Erfrischendes Grass Jelly',                    'topping', 0.70, '{}',                      true, 8),
  (ing_sago,           loc_id, 'Sago',                'Kleine Sago-Perlen',                           'topping', 0.70, '{}',                      true, 9),
  (ing_chia,           loc_id, 'Chia Seeds',          'Chia-Samen',                                   'topping', 0.70, '{}',                      true, 10),
  (ing_jelly_boba,     loc_id, 'Jelly Boba',          'Weiche Jelly Boba-Perlen',                    'topping', 0.70, '{}',                      true, 11),
  -- Extras
  (ing_cream_cheese,   loc_id, 'Cream Cheese Foam',   'Cremiger Käse-Schaum',                        'extra',   1.00, ARRAY['milk'],             true, 12),
  (ing_whipped_cream,  loc_id, 'Cream',               'Frische Schlagsahne',                         'extra',   0.50, ARRAY['milk'],             true, 13),
  (ing_soft_serve,     loc_id, 'Soft Serve Ice Cream','Softeis',                                     'extra',   1.00, ARRAY['milk','eggs'],      true, 14),
  (ing_oreo,           loc_id, 'Oreo Crumbles',       'Zerkleinerte Oreo-Kekse',                     'extra',   0.70, ARRAY['gluten','milk'],    true, 15),
  -- Sauces
  (ing_chocolate,      loc_id, 'Chocolate Sauce',     'Schokoladensauce',                             'sauce',   0.50, ARRAY['milk'],             true, 16),
  (ing_caramel,        loc_id, 'Caramel Sauce',       'Karamellsauce',                                'sauce',   0.50, ARRAY['milk'],             true, 17),
  (ing_honey,          loc_id, 'Honey',               'Natürlicher Blütenhonig',                      'syrup',   0.50, '{}',                      true, 18);

-- ============================================================
-- PRODUCTS
-- ============================================================

-- ══════════════════════════════════════════
-- SPECIAL (8 Produkte, €5.80)
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_special, 'Royal Mango',            'royal-mango',            'Sago, Chia Seeds, Coconut Jelly, Cream Cheese.',                5.80, '{"M": 5.80}', ARRAY['M'], ARRAY['cold'],       ARRAY['milk'],              true, 1),
  (loc_id, cat_special, 'Boba Special Milk Tea',  'boba-special-milk-tea',  'Black Sugar Tapioca, Pudding, Toffee.',                         5.80, '{"M": 5.80}', ARRAY['M'], ARRAY['cold','hot'],  ARRAY['milk','eggs'],       true, 2),
  (loc_id, cat_special, 'Yakult Passion Fruit',   'yakult-passion-fruit',   'Coconut Jelly, Cream Cheese.',                                  5.80, '{"M": 5.80}', ARRAY['M'], ARRAY['cold'],        ARRAY['milk'],              true, 3),
  (loc_id, cat_special, 'Mango kiss Strawberry',  'mango-kiss-strawberry',  'Sago, Strawberry Boba, Mango Boba.',                            5.80, '{"M": 5.80}', ARRAY['M'], ARRAY['cold'],        '{}',                       true, 4),
  (loc_id, cat_special, 'Boba Crème Brûlée',      'boba-creme-brulee',      'Black Sugar Tapioca, Crème Brûlée.',                            5.80, '{"M": 5.80}', ARRAY['M'], ARRAY['cold','hot'],  ARRAY['milk','eggs'],       true, 5),
  (loc_id, cat_special, 'Piña Colada',            'pina-colada',            'Pineapple, Coconut, Coconut Jelly, Green Apple.',                5.80, '{"M": 5.80}', ARRAY['M'], ARRAY['cold'],        ARRAY['milk'],              true, 6),
  (loc_id, cat_special, 'Matcha Crème Brûlée',    'matcha-creme-brulee',    'Black Sugar Tapioca, Crème Brûlée.',                            5.80, '{"M": 5.80}', ARRAY['M'], ARRAY['cold','hot'],  ARRAY['milk','eggs'],       true, 7),
  (loc_id, cat_special, 'Matcha meet Strawberry', 'matcha-meet-strawberry', 'Black Sugar Tapioca, Strawberry Pudding, Strawberry.',           5.80, '{"M": 5.80}', ARRAY['M'], ARRAY['cold','hot'],  ARRAY['milk','eggs'],       true, 8);

-- ══════════════════════════════════════════
-- CHEEZO (4 Produkte, €5.60) – Cream Cheese & Tapioca
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_cheezo, 'Cheesy Mango',      'cheesy-mango',      'Fruchtiger Mango-Tee mit Cream Cheese & Tapioca.',      5.60, '{"M": 5.60}', ARRAY['M'], ARRAY['cold'], ARRAY['milk'], true, 1),
  (loc_id, cat_cheezo, 'Cheesy Strawberry',  'cheesy-strawberry', 'Erdbeer-Tee mit Cream Cheese & Tapioca.',               5.60, '{"M": 5.60}', ARRAY['M'], ARRAY['cold'], ARRAY['milk'], true, 2),
  (loc_id, cat_cheezo, 'Cheesy Lychee',      'cheesy-lychee',     'Lychee-Tee mit Cream Cheese & Tapioca.',                5.60, '{"M": 5.60}', ARRAY['M'], ARRAY['cold'], ARRAY['milk'], true, 3),
  (loc_id, cat_cheezo, 'Cheesy Berry Mix',   'cheesy-berry-mix',  'Beerenmix-Tee mit Cream Cheese & Tapioca.',             5.60, '{"M": 5.60}', ARRAY['M'], ARRAY['cold'], ARRAY['milk'], true, 4);

-- ══════════════════════════════════════════
-- FRUIT YOGURT FRAPPÉ (3 Produkte, €5.60) – mit Coconut Jelly
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_yogurt, 'Mango',      'yogurt-mango',      'Cremiger Mango Yogurt Frappé mit Coconut Jelly.',         5.60, '{"M": 5.60}', ARRAY['M'], ARRAY['cold'], ARRAY['milk'], true, 1),
  (loc_id, cat_yogurt, 'Strawberry', 'yogurt-strawberry', 'Erfrischender Erdbeer Yogurt Frappé mit Coconut Jelly.',  5.60, '{"M": 5.60}', ARRAY['M'], ARRAY['cold'], ARRAY['milk'], true, 2),
  (loc_id, cat_yogurt, 'Berry Mix',  'yogurt-berry-mix',  'Beeriger Yogurt Frappé mit Coconut Jelly.',               5.60, '{"M": 5.60}', ARRAY['M'], ARRAY['cold'], ARRAY['milk'], true, 3);

-- ══════════════════════════════════════════
-- BUBBLE WAFFLE (8 Produkte, €3.90 / €6.50)
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_waffle, 'Plain Bubble Waffle',  'plain-bubble-waffle',  'Sugar and Cinnamon.',                                3.90, '{"Standard": 3.90}', ARRAY['Standard'], '{}', ARRAY['gluten','milk','eggs','peanuts'], false, 1),
  (loc_id, cat_waffle, 'Chocolate Banana',     'chocolate-banana',     'Bubble Waffle mit Schokolade und frischer Banane.',   6.50, '{"Standard": 6.50}', ARRAY['Standard'], '{}', ARRAY['gluten','milk','eggs','peanuts'], false, 2),
  (loc_id, cat_waffle, 'Mixed Berry',          'mixed-berry-waffle',   'Bubble Waffle mit buntem Beerenmix.',                 6.50, '{"Standard": 6.50}', ARRAY['Standard'], '{}', ARRAY['gluten','milk','eggs','peanuts'], false, 3),
  (loc_id, cat_waffle, 'Mango',                'mango-waffle',         'Bubble Waffle mit frischer Mango.',                   6.50, '{"Standard": 6.50}', ARRAY['Standard'], '{}', ARRAY['gluten','milk','eggs','peanuts'], false, 4),
  (loc_id, cat_waffle, 'Strawberry',           'strawberry-waffle',    'Bubble Waffle mit frischen Erdbeeren.',               6.50, '{"Standard": 6.50}', ARRAY['Standard'], '{}', ARRAY['gluten','milk','eggs','peanuts'], false, 5),
  (loc_id, cat_waffle, 'Chocolate Bomb',       'chocolate-bomb',       'Die ultimative Schoko-Bubble Waffle.',                6.50, '{"Standard": 6.50}', ARRAY['Standard'], '{}', ARRAY['gluten','milk','eggs','peanuts'], false, 6),
  (loc_id, cat_waffle, 'Pink Lady',            'pink-lady',            'Pink Chocolate, Baby Marshmallow, Cookies Crumbles.', 6.50, '{"Standard": 6.50}', ARRAY['Standard'], '{}', ARRAY['gluten','milk','eggs','peanuts'], false, 7),
  (loc_id, cat_waffle, 'Mr. Oreo',             'mr-oreo',              'Oreo, Oreo Crumble, Marshmallow, Nutella.',           6.50, '{"Standard": 6.50}', ARRAY['Standard'], '{}', ARRAY['gluten','milk','eggs','peanuts','nuts'], false, 8);

-- ══════════════════════════════════════════
-- BUBBLE MILK TEA (5 Produkte, M €4.30 / L €5.30) – Black Sugar Tapioca
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_milk_tea, 'Black Bubble Milk Tea',   'black-bubble-milk-tea',   'Klassischer schwarzer Tee mit cremiger Milch & Black Sugar Tapioca.',  4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 1),
  (loc_id, cat_milk_tea, 'Oolong Bubble Milk Tea',  'oolong-bubble-milk-tea',  'Aromatischer Oolong-Tee mit Milch & Black Sugar Tapioca.',            4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 2),
  (loc_id, cat_milk_tea, 'Green Bubble Milk Tea',   'green-bubble-milk-tea',   'Milder Grüntee mit Milch & Black Sugar Tapioca.',                     4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 3),
  (loc_id, cat_milk_tea, 'Matcha Bubble Milk Tea',  'matcha-bubble-milk-tea',  'Premium Matcha mit Milch & Black Sugar Tapioca.',                     4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 4),
  (loc_id, cat_milk_tea, 'Toffee Bubble Milk Tea',  'toffee-bubble-milk-tea',  'Süßer Toffee mit Milch & Black Sugar Tapioca.',                      4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 5);

-- ══════════════════════════════════════════
-- BUBBLE MILK (5 Produkte, M €4.30 / L €5.30) – Black Sugar Tapioca
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_bubble_milk, 'Taro Bubble Milk',      'taro-bubble-milk',      'Cremiger Taro-Drink mit Black Sugar Tapioca.',       4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 1),
  (loc_id, cat_bubble_milk, 'Chocolate Bubble Milk',  'chocolate-bubble-milk', 'Schokoladiger Milk-Drink mit Black Sugar Tapioca.',  4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 2),
  (loc_id, cat_bubble_milk, 'Coffee Bubble Milk',     'coffee-bubble-milk',    'Kaffee-Milk-Drink mit Black Sugar Tapioca.',         4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 3),
  (loc_id, cat_bubble_milk, 'Mango Bubble Milk',      'mango-bubble-milk',     'Mango-Milk-Drink mit Black Sugar Tapioca.',          4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 4),
  (loc_id, cat_bubble_milk, 'Bubble Fresh Milk',      'bubble-fresh-milk',     'Frische Milch mit Black Sugar Tapioca.',             4.30, '{"M": 4.30, "L": 5.30}', ARRAY['M','L'], ARRAY['cold','hot'], ARRAY['milk'], true, 5);

-- ══════════════════════════════════════════
-- SODA BOBA (5 Produkte, €4.90)
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_soda, 'Boba Sky',         'boba-sky',         'Spritzige Soda mit Boba – add your favourite topping!',             4.90, '{"M": 4.90}', ARRAY['M'], ARRAY['cold'], ARRAY['milk'], true, 1),
  (loc_id, cat_soda, 'Pink Lychee',      'pink-lychee',      'Lychee-Soda mit Boba – add your favourite topping!',                4.90, '{"M": 4.90}', ARRAY['M'], ARRAY['cold'], '{}',          true, 2),
  (loc_id, cat_soda, 'Orange Peach',     'orange-peach',     'Orangen-Pfirsich-Soda mit Boba – add your favourite topping!',      4.90, '{"M": 4.90}', ARRAY['M'], ARRAY['cold'], '{}',          true, 3),
  (loc_id, cat_soda, 'Purple Lime',      'purple-lime',      'Limetten-Soda mit Boba – add your favourite topping!',              4.90, '{"M": 4.90}', ARRAY['M'], ARRAY['cold'], '{}',          true, 4),
  (loc_id, cat_soda, 'Strawberry Mint',  'strawberry-mint',  'Erdbeer-Minze-Soda mit Boba – add your favourite topping!',         4.90, '{"M": 4.90}', ARRAY['M'], ARRAY['cold'], '{}',          true, 5);

-- ══════════════════════════════════════════
-- FRESH FRUIT GREEN TEA (9 Produkte, €5.30)
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_green_tea, 'Grapefruit & Passion Fruit', 'grapefruit-passion-fruit', 'Grüntee mit Grapefruit und Passionsfrucht.',  5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 1),
  (loc_id, cat_green_tea, 'Peach & Passion Fruit',      'peach-passion-fruit',      'Grüntee mit Pfirsich und Passionsfrucht.',    5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 2),
  (loc_id, cat_green_tea, 'Mango & Coconut',            'mango-coconut',            'Grüntee mit Mango und Kokosnuss.',            5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 3),
  (loc_id, cat_green_tea, 'Grapes',                     'grapes-green-tea',         'Grüntee mit frischen Trauben.',               5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 4),
  (loc_id, cat_green_tea, 'Lychee',                     'lychee-green-tea',         'Grüntee mit exotischer Lychee.',              5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 5),
  (loc_id, cat_green_tea, 'Strawberry',                 'strawberry-green-tea',     'Grüntee mit frischen Erdbeeren.',             5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 6),
  (loc_id, cat_green_tea, 'Mixed Berry',                'mixed-berry-green-tea',    'Grüntee mit buntem Beerenmix.',               5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 7),
  (loc_id, cat_green_tea, 'Pineapple',                  'pineapple-green-tea',      'Grüntee mit tropischer Ananas.',              5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 8),
  (loc_id, cat_green_tea, 'Lime & Lemon',               'lime-lemon-green-tea',     'Erfrischender Grüntee mit Limette und Zitrone.', 5.30, '{"M": 5.30}', ARRAY['M'], ARRAY['cold'], '{}', true, 9);

-- ══════════════════════════════════════════
-- MILK SHAKE (4 Produkte, €5.50) – Jelly Boba, Soft Serve, Cream
-- ══════════════════════════════════════════
INSERT INTO products (location_id, category_id, name, slug, description, base_price, prices, available_sizes, available_temps, allergens, is_customizable, sort_order) VALUES
  (loc_id, cat_milkshake, 'Oreo',           'oreo-milkshake',           'Milkshake mit Jelly Boba, Soft Serve Ice Cream & Cream.',   5.50, '{"M": 5.50}', ARRAY['M'], ARRAY['cold'], ARRAY['milk','eggs','peanuts','gluten'], true, 1),
  (loc_id, cat_milkshake, 'Lotus Cookies',  'lotus-cookies-milkshake',  'Milkshake mit Jelly Boba, Soft Serve Ice Cream & Cream.',   5.50, '{"M": 5.50}', ARRAY['M'], ARRAY['cold'], ARRAY['milk','eggs','peanuts','gluten'], true, 2),
  (loc_id, cat_milkshake, 'Raffaello',      'raffaello-milkshake',      'Milkshake mit Jelly Boba, Soft Serve Ice Cream & Cream.',   5.50, '{"M": 5.50}', ARRAY['M'], ARRAY['cold'], ARRAY['milk','eggs','peanuts','nuts'],   true, 3),
  (loc_id, cat_milkshake, 'Strawberry',     'strawberry-milkshake',     'Milkshake mit Jelly Boba, Soft Serve Ice Cream & Cream.',   5.50, '{"M": 5.50}', ARRAY['M'], ARRAY['cold'], ARRAY['milk','eggs','peanuts'],          true, 4);

-- ============================================================
-- PRODUCT-INGREDIENT DEFAULTS
-- ============================================================

-- Black Sugar Tapioca is DEFAULT for Bubble Milk Tea & Bubble Milk
INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, ing_black_sugar_tp, true, true
FROM products p WHERE p.category_id IN (cat_milk_tea, cat_bubble_milk);

-- Cream Cheese + Tapioca are DEFAULT for Cheezo
INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, ing_cream_cheese, true, false
FROM products p WHERE p.category_id = cat_cheezo;

INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, ing_tapioca, true, true
FROM products p WHERE p.category_id = cat_cheezo;

-- Coconut Jelly is DEFAULT for Fruit Yogurt Frappé
INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, ing_coconut_jelly, true, true
FROM products p WHERE p.category_id = cat_yogurt;

-- Jelly Boba, Soft Serve, Cream are DEFAULT for Milkshakes
INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, ing_jelly_boba, true, false
FROM products p WHERE p.category_id = cat_milkshake;

INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, ing_soft_serve, true, false
FROM products p WHERE p.category_id = cat_milkshake;

INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, ing_whipped_cream, true, false
FROM products p WHERE p.category_id = cat_milkshake;

-- ============================================================
-- OPTIONAL TOPPINGS for customizable drink categories
-- ============================================================

-- All tea-based drinks (Milk Tea, Bubble Milk, Green Tea, Soda, Special, Cheezo)
-- get common optional toppings
INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, i.id, false, true
FROM products p
CROSS JOIN (
  SELECT id FROM ingredients WHERE id IN (
    ing_tapioca, ing_popping, ing_coconut_jelly, ing_aloe,
    ing_pudding, ing_red_bean, ing_grass_jelly, ing_sago, ing_chia
  )
) i
WHERE p.is_customizable = true
  AND p.category_id IN (cat_milk_tea, cat_bubble_milk, cat_green_tea, cat_soda, cat_special)
ON CONFLICT DO NOTHING;

-- Yogurt Frappé gets optional toppings (not the default coconut jelly)
INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, i.id, false, true
FROM products p
CROSS JOIN (
  SELECT id FROM ingredients WHERE id IN (
    ing_tapioca, ing_popping, ing_aloe, ing_pudding, ing_red_bean, ing_grass_jelly
  )
) i
WHERE p.category_id = cat_yogurt
ON CONFLICT DO NOTHING;

-- Milkshakes get optional extra toppings
INSERT INTO product_ingredients (product_id, ingredient_id, is_default, is_removable)
SELECT p.id, i.id, false, true
FROM products p
CROSS JOIN (
  SELECT id FROM ingredients WHERE id IN (
    ing_tapioca, ing_popping, ing_coconut_jelly, ing_oreo, ing_chocolate, ing_caramel
  )
) i
WHERE p.category_id = cat_milkshake
ON CONFLICT DO NOTHING;

-- ============================================================
-- REWARDS
-- ============================================================
INSERT INTO rewards (location_id, name, description, points_cost, reward_type, reward_value, is_active, sort_order) VALUES
  (loc_id, 'Gratis Topping',              'Ein kostenloses Topping deiner Wahl.',                          100, 'discount_fixed',   0.70,  true, 1),
  (loc_id, 'Gratis Bubble Milk Tea M',    'Ein Medium Bubble Milk Tea gratis!',                            400, 'discount_fixed',   4.30,  true, 2),
  (loc_id, '10% Rabatt',                  '10% Rabatt auf deine gesamte Bestellung.',                      200, 'discount_percent', 10.00, true, 3),
  (loc_id, 'Gratis Plain Bubble Waffle',  'Eine Plain Bubble Waffle gratis!',                              350, 'discount_fixed',   3.90,  true, 4),
  (loc_id, '20% Rabatt',                  '20% Rabatt auf deine gesamte Bestellung.',                      500, 'discount_percent', 20.00, true, 5),
  (loc_id, 'Gratis Special Drink',        'Ein Special Drink deiner Wahl gratis!',                         600, 'discount_fixed',   5.80,  true, 6);

-- ============================================================
-- COUPONS
-- ============================================================
INSERT INTO coupons (location_id, code, description, discount_type, discount_value, min_order_value, max_uses, is_active) VALUES
  (loc_id, 'WILLKOMMEN', 'Willkommensrabatt: 15% auf die erste Bestellung', 'percent', 15.00, 5.00, 500, true),
  (loc_id, 'BOBA10',     '10% Rabatt auf alle Bestellungen',                'percent', 10.00, 8.00, 200, true),
  (loc_id, 'WAFFLE2',    '€2 Rabatt auf Bubble Waffeln',                    'fixed',    2.00, 6.00, 100, true);

-- ============================================================
-- NEWS
-- ============================================================
INSERT INTO news (location_id, title, body, category, is_published, members_only) VALUES
  (loc_id, 'Willkommen bei Bobatea!', 'Wir freuen uns, euch in Wiener Neustadt begrüßen zu dürfen! Kommt vorbei und probiert unsere frischen Bubble Teas und Waffeln.', 'news', true, false),
  (loc_id, 'Doppelte Punkte am Wochenende!', 'Diesen Samstag gibt es doppelte Treuepunkte auf alle Bestellungen. Jetzt anmelden und Punkte sammeln!', 'promotion', true, false);

-- ============================================================
-- UPSELLS
-- ============================================================

-- When ordering Bubble Milk Tea, suggest a waffle
INSERT INTO upsells (location_id, trigger_category_id, suggested_product_id, label, is_active, sort_order)
SELECT loc_id, cat_milk_tea, p.id, 'Dazu eine Bubble Waffle?', true, 1
FROM products p WHERE p.slug = 'plain-bubble-waffle' LIMIT 1;

-- When ordering Bubble Milk, suggest a waffle
INSERT INTO upsells (location_id, trigger_category_id, suggested_product_id, label, is_active, sort_order)
SELECT loc_id, cat_bubble_milk, p.id, 'Dazu eine Bubble Waffle?', true, 2
FROM products p WHERE p.slug = 'plain-bubble-waffle' LIMIT 1;

-- When ordering a waffle, suggest a Milk Tea
INSERT INTO upsells (location_id, trigger_category_id, suggested_product_id, label, is_active, sort_order)
SELECT loc_id, cat_waffle, p.id, 'Dazu einen Bubble Milk Tea?', true, 3
FROM products p WHERE p.slug = 'black-bubble-milk-tea' LIMIT 1;

END $$;
