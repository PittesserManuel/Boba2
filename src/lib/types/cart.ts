import type { SelectedIngredient, SugarLevel, IceLevel } from './database'

export interface CartItem {
  id: string // unique cart item id (generated)
  productId: string
  productName: string
  productImage: string | null
  categoryName: string
  quantity: number
  size: string | null
  temperature: string | null
  sugarLevel: SugarLevel | null
  iceLevel: IceLevel | null
  selectedIngredients: SelectedIngredient[]
  unitPrice: number // base price + size surcharge + ingredient prices
  notes: string | null
}

export interface CartState {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'id'>) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
}
