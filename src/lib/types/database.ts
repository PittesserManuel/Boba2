// ============================================================
// Enums
// ============================================================

export type UserRole = 'customer' | 'worker' | 'admin'
export type OrderMode = 'pickup' | 'dine_in'
export type PaymentMethod = 'cash' | 'card'
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled'
export type PickupStatus = 'waiting' | 'picked_up'
export type IngredientType = 'topping' | 'sauce' | 'syrup' | 'fruit' | 'extra'
export type Station = 'tea-bar' | 'waffle' | 'blender' | 'special'
export type RewardType = 'free_product' | 'discount_percent' | 'discount_fixed'
export type PointTransactionType = 'earned' | 'redeemed' | 'bonus' | 'manual' | 'refund'
export type NewsCategory = 'news' | 'promotion' | 'event'
export type MemberTier = 'bronze' | 'silver' | 'gold'
export type SugarLevel = '0' | '25' | '50' | '75' | '100'
export type IceLevel = 'no_ice' | 'less_ice' | 'normal_ice' | 'extra_ice'

// ============================================================
// Database Tables
// ============================================================

export interface Location {
  id: string
  name: string
  slug: string
  address: string
  city: string
  zip: string
  phone: string
  email: string
  opening_hours: OpeningHours
  theme_color: string
  logo_url: string | null
  created_at: string
  updated_at: string
}

export interface OpeningHours {
  [day: string]: { open: string; close: string; closed?: boolean }
}

export interface Profile {
  id: string
  email: string
  username: string
  display_name: string
  role: UserRole
  location_id: string
  avatar_url: string | null
  created_at: string
}

export interface Category {
  id: string
  location_id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  icon: string | null
  station: Station
  sort_order: number
  is_visible: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  location_id: string
  category_id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  base_price: number
  prices: Record<string, number> | null
  available_sizes: string[]
  available_temps: string[]
  allergens: string[]
  is_customizable: boolean
  is_visible: boolean
  is_available: boolean
  sort_order: number
  created_at: string
  updated_at: string
  // Joined
  category?: Category
}

export interface Ingredient {
  id: string
  location_id: string
  name: string
  description: string | null
  image_url: string | null
  ingredient_type: IngredientType
  price: number
  allergens: string[]
  is_available: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface ProductIngredient {
  product_id: string
  ingredient_id: string
  is_default: boolean
  is_removable: boolean
  // Joined
  ingredient?: Ingredient
}

export interface Order {
  id: string
  location_id: string
  order_number: number
  customer_name: string
  customer_phone: string | null
  order_mode: OrderMode
  table_number: string | null
  status: OrderStatus
  pickup_status: PickupStatus
  station_status: Record<string, string>
  payment_method: PaymentMethod
  is_paid: boolean
  subtotal: number
  discount_amount: number
  total: number
  member_id: string | null
  points_earned: number
  coupon_id: string | null
  notes: string | null
  estimated_ready_at: string | null
  created_at: string
  updated_at: string
  // Joined
  items?: OrderItem[]
  member?: Member
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  total_price: number
  size: string | null
  temperature: string | null
  sugar_level: SugarLevel | null
  ice_level: IceLevel | null
  selected_ingredients: SelectedIngredient[]
  notes: string | null
  created_at: string
}

export interface SelectedIngredient {
  id: string
  name: string
  price: number
}

export interface Member {
  id: string
  auth_user_id: string
  location_id: string
  username: string
  display_name: string
  email: string
  phone: string | null
  birthday: string | null
  current_points: number
  lifetime_points: number
  tier: MemberTier
  streak_days: number
  last_order_date: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface PointTransaction {
  id: string
  member_id: string
  type: PointTransactionType
  points: number
  description: string
  order_id: string | null
  created_at: string
}

export interface Reward {
  id: string
  location_id: string
  name: string
  description: string | null
  image_url: string | null
  points_cost: number
  reward_type: RewardType
  reward_value: number
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface RedeemedReward {
  id: string
  member_id: string
  reward_id: string
  reward_name: string
  points_spent: number
  is_used: boolean
  used_at: string | null
  order_id: string | null
  expires_at: string
  created_at: string
  // Joined
  reward?: Reward
}

export interface Coupon {
  id: string
  location_id: string
  code: string
  description: string | null
  discount_type: 'percent' | 'fixed'
  discount_value: number
  min_order_value: number | null
  max_uses: number
  current_uses: number
  is_active: boolean
  valid_from: string
  valid_until: string
  created_at: string
}

export interface NewsItem {
  id: string
  location_id: string
  title: string
  body: string
  category: NewsCategory
  image_url: string | null
  is_published: boolean
  members_only: boolean
  valid_from: string | null
  valid_until: string | null
  created_at: string
  updated_at: string
}

export interface Upsell {
  id: string
  location_id: string
  trigger_category_id: string
  suggested_product_id: string
  label: string
  is_active: boolean
  sort_order: number
  created_at: string
  // Joined
  product?: Product
  trigger_category?: Category
}

// ============================================================
// Insert / Update Types
// ============================================================

export type CategoryInsert = Omit<Category, 'id' | 'created_at' | 'updated_at'>
export type CategoryUpdate = Partial<Omit<Category, 'id' | 'created_at' | 'updated_at' | 'location_id'>>

export type ProductInsert = Omit<Product, 'id' | 'created_at' | 'updated_at' | 'category'>
export type ProductUpdate = Partial<Omit<Product, 'id' | 'created_at' | 'updated_at' | 'location_id' | 'category'>>

export type IngredientInsert = Omit<Ingredient, 'id' | 'created_at' | 'updated_at'>
export type IngredientUpdate = Partial<Omit<Ingredient, 'id' | 'created_at' | 'updated_at' | 'location_id'>>

export type OrderInsert = Omit<Order, 'id' | 'order_number' | 'created_at' | 'updated_at' | 'items' | 'member'>
export type OrderUpdate = Partial<Pick<Order, 'status' | 'pickup_status' | 'station_status' | 'payment_method' | 'is_paid' | 'notes' | 'estimated_ready_at'>>

export type OrderItemInsert = Omit<OrderItem, 'id' | 'created_at'>

export type RewardInsert = Omit<Reward, 'id' | 'created_at' | 'updated_at'>
export type RewardUpdate = Partial<Omit<Reward, 'id' | 'created_at' | 'updated_at' | 'location_id'>>

export type CouponInsert = Omit<Coupon, 'id' | 'created_at' | 'current_uses'>
export type CouponUpdate = Partial<Omit<Coupon, 'id' | 'created_at' | 'location_id'>>

export type NewsInsert = Omit<NewsItem, 'id' | 'created_at' | 'updated_at'>
export type NewsUpdate = Partial<Omit<NewsItem, 'id' | 'created_at' | 'updated_at' | 'location_id'>>

export type UpsellInsert = Omit<Upsell, 'id' | 'created_at' | 'product' | 'trigger_category'>
export type UpsellUpdate = Partial<Omit<Upsell, 'id' | 'created_at' | 'location_id' | 'product' | 'trigger_category'>>

// ============================================================
// Action Result Types
// ============================================================

export type ActionResult<T> = { error: string } | { data: T }
export type AuthResult = { error: string } | { success: true }
