export const ALLERGEN_MAP: Record<string, { label: string; icon: string }> = {
  gluten: { label: 'Gluten', icon: '🌾' },
  milk: { label: 'Milch', icon: '🥛' },
  eggs: { label: 'Eier', icon: '🥚' },
  nuts: { label: 'Nüsse', icon: '🥜' },
  peanuts: { label: 'Erdnüsse', icon: '🥜' },
  soy: { label: 'Soja', icon: '🫘' },
  sesame: { label: 'Sesam', icon: '🌿' },
  fish: { label: 'Fisch', icon: '🐟' },
  shellfish: { label: 'Schalentiere', icon: '🦐' },
  celery: { label: 'Sellerie', icon: '🥬' },
  mustard: { label: 'Senf', icon: '🟡' },
  sulfites: { label: 'Sulfite', icon: '🧪' },
  lupin: { label: 'Lupine', icon: '🌸' },
  mollusks: { label: 'Weichtiere', icon: '🐚' },
}

export const ALL_ALLERGENS = Object.keys(ALLERGEN_MAP)

export function getAllergenLabel(key: string): string {
  return ALLERGEN_MAP[key]?.label ?? key
}

export function getAllergenIcon(key: string): string {
  return ALLERGEN_MAP[key]?.icon ?? '⚠️'
}

export function formatAllergens(allergens: string[]): string {
  return allergens.map(getAllergenLabel).join(', ')
}
