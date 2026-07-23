"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface CartItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
  isVeg: boolean
  notes?: string
}

interface CartState {
  restaurantId: string | null
  tableId: string | null
  items: CartItem[]
  setRestaurant: (restaurantId: string, tableId?: string) => void
  addItem: (item: Omit<CartItem, "quantity">) => void
  removeItem: (menuItemId: string) => void
  updateQuantity: (menuItemId: string, quantity: number) => void
  updateNotes: (menuItemId: string, notes: string) => void
  clearCart: () => void
  subtotal: () => number
  itemCount: () => number
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      restaurantId: null,
      tableId: null,
      items: [],

      setRestaurant: (restaurantId, tableId) =>
        set({ restaurantId, tableId: tableId || null }),

      addItem: (item) => {
        const { items } = get()
        const existing = items.find((i) => i.menuItemId === item.menuItemId)
        if (existing) {
          set({
            items: items.map((i) =>
              i.menuItemId === item.menuItemId ? { ...i, quantity: i.quantity + 1 } : i
            ),
          })
        } else {
          set({ items: [...items, { ...item, quantity: 1 }] })
        }
      },

      removeItem: (menuItemId) =>
        set({ items: get().items.filter((i) => i.menuItemId !== menuItemId) }),

      updateQuantity: (menuItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(menuItemId)
          return
        }
        set({
          items: get().items.map((i) =>
            i.menuItemId === menuItemId ? { ...i, quantity } : i
          ),
        })
      },

      updateNotes: (menuItemId, notes) =>
        set({
          items: get().items.map((i) =>
            i.menuItemId === menuItemId ? { ...i, notes } : i
          ),
        }),

      clearCart: () => set({ items: [], restaurantId: null, tableId: null }),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      itemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "tabletap-cart" }
  )
)
