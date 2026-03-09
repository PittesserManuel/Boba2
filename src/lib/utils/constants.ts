// Station Configuration
export const STATION_CATEGORIES: Record<string, string[]> = {
  'tea-bar': ['bubble-milk-tea', 'cheezo', 'fresh-fruit-green-tea', 'soda-boba'],
  waffle: ['bubble-waffle'],
  blender: ['fruit-yogurt-frappe', 'milk-shake'],
  special: ['special-drinks'],
}

export const STATION_LABELS: Record<string, string> = {
  'tea-bar': 'Tee-Bar',
  waffle: 'Waffel-Station',
  blender: 'Mixer-Station',
  special: 'Special-Station',
}

export const STATIONS = Object.keys(STATION_LABELS) as Array<keyof typeof STATION_LABELS>

// Sugar Levels
export const SUGAR_LEVELS = [
  { value: '0', label: '0%', description: 'Ohne Zucker' },
  { value: '25', label: '25%', description: 'Wenig Zucker' },
  { value: '50', label: '50%', description: 'Halber Zucker' },
  { value: '75', label: '75%', description: 'Weniger süß' },
  { value: '100', label: '100%', description: 'Normal süß' },
] as const

// Ice Levels
export const ICE_LEVELS = [
  { value: 'no_ice', label: 'Ohne Eis', icon: '🚫' },
  { value: 'less_ice', label: 'Wenig Eis', icon: '🧊' },
  { value: 'normal_ice', label: 'Normal', icon: '🧊🧊' },
  { value: 'extra_ice', label: 'Extra Eis', icon: '🧊🧊🧊' },
] as const

// Sizes
export const SIZES = [
  { value: 'M', label: 'Medium' },
  { value: 'L', label: 'Large' },
] as const

// Temperatures
export const TEMPERATURES = [
  { value: 'cold', label: 'Kalt', icon: '❄️' },
  { value: 'hot', label: 'Heiß', icon: '☕' },
] as const

// Loyalty Tiers
export const TIER_THRESHOLDS = {
  bronze: 0,
  silver: 500,
  gold: 1500,
} as const

export const TIER_LABELS: Record<string, { label: string; color: string }> = {
  bronze: { label: 'Bronze', color: '#CD7F32' },
  silver: { label: 'Silber', color: '#C0C0C0' },
  gold: { label: 'Gold', color: '#FFD700' },
}

// Points
export const POINTS_PER_EURO = 10
export const WELCOME_BONUS_POINTS = 50

// Order Status Labels
export const ORDER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Offen', color: 'warning' },
  confirmed: { label: 'Bestätigt', color: 'info' },
  preparing: { label: 'In Zubereitung', color: 'info' },
  ready: { label: 'Fertig', color: 'success' },
  completed: { label: 'Abgeschlossen', color: 'success' },
  cancelled: { label: 'Storniert', color: 'error' },
}

// Order Mode Labels
export const ORDER_MODE_LABELS: Record<string, string> = {
  pickup: 'Abholung',
  dine_in: 'Vor Ort',
}

// Payment Method Labels
export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: 'Bar',
  card: 'Karte',
}
