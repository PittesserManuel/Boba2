export const LOCATION_ID = process.env.NEXT_PUBLIC_LOCATION_ID!

export const STATION_CATEGORIES: Record<string, string[]> = {
  'tea-bar': ['bubble-milk-tea', 'bubble-milk', 'cheezo', 'fresh-fruit-green-tea', 'soda-boba'],
  waffle: ['bubble-waffle'],
  blender: ['fruit-yogurt-frappe', 'milk-shake'],
  special: ['special'],
}

export const STATION_LABELS: Record<string, string> = {
  'tea-bar': 'Tee-Bar',
  waffle: 'Waffel-Station',
  blender: 'Mixer-Station',
  special: 'Special-Station',
}
