"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { ShoppingCart, Search, X, Plus, Minus, ChevronRight, Leaf, Flame } from "lucide-react"
import { useCart } from "@/hooks/use-cart"
import { BottomSheet } from "@/components/ui/bottom-sheet"
import { CartSheet } from "@/components/menu/cart-sheet"
import type { Restaurant, Category, MenuItem } from "@/lib/db/schema"
import { cn } from "@/lib/utils"

interface MenuCategory extends Category {
  items: MenuItem[]
}

interface MenuClientProps {
  restaurant: Restaurant
  menu: MenuCategory[]
  tableId?: string
}

export function MenuClient({ restaurant, menu, tableId }: MenuClientProps) {
  const { addItem, updateQuantity, items: cartItems, itemCount, restaurantId, setRestaurant } = useCart()
  // useCart uses menuItemId as the key
  const getItemQtyFn = (id: string) => cartItems.find((i) => i.menuItemId === id)?.quantity ?? 0
  const [activeCategory, setActiveCategory] = useState(menu[0]?.id ?? "")
  const [searchQuery, setSearchQuery] = useState("")
  const [showSearch, setShowSearch] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [vegOnly, setVegOnly] = useState(false)
  const categoryRefs = useRef<Record<string, HTMLElement | null>>({})
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setRestaurant(restaurant.id, tableId)
  }, [restaurant.id, tableId, setRestaurant])

  // If cart has items from another restaurant, warn
  const cartConflict = cartItems.length > 0 && restaurantId !== restaurant.id

  function getItemQty(id: string) {
    return getItemQtyFn(id)
  }

  function scrollToCategory(catId: string) {
    setActiveCategory(catId)
    categoryRefs.current[catId]?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const filteredMenu = menu.map((cat) => ({
    ...cat,
    items: cat.items.filter((item) => {
      const matchSearch = !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchVeg = !vegOnly || item.isVeg
      return matchSearch && matchVeg
    }),
  })).filter((cat) => cat.items.length > 0)

  const count = itemCount()

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-md border-b border-border safe-top">
        <div className="px-4 py-3">
          {showSearch ? (
            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes…"
                  className="w-full bg-muted rounded-xl pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <button onClick={() => { setShowSearch(false); setSearchQuery("") }} className="p-2 tap-scale">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <h1 className="font-bold text-foreground text-base truncate">{restaurant.name}</h1>
                {tableId && (
                  <p className="text-xs text-muted-foreground">Table {tableId}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowSearch(true)} className="p-2 tap-scale text-muted-foreground">
                  <Search className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setVegOnly(!vegOnly)}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium tap-scale border transition-colors",
                    vegOnly
                      ? "bg-green-500/15 text-green-600 border-green-500/30"
                      : "bg-muted text-muted-foreground border-border"
                  )}
                >
                  <Leaf className="w-3 h-3" />
                  Veg
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Category pills */}
        {!showSearch && (
          <div className="flex gap-2 px-4 pb-3 overflow-x-auto scrollbar-none">
            {menu.map((cat) => (
              <button
                key={cat.id}
                onClick={() => scrollToCategory(cat.id)}
                className={cn(
                  "whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium tap-scale shrink-0 transition-colors",
                  activeCategory === cat.id
                    ? "bg-brand text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Menu body */}
      <div className="flex-1 overflow-y-auto pb-nav" ref={scrollRef}>
        {filteredMenu.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground text-sm">No items found</div>
        ) : (
          filteredMenu.map((cat) => (
            <section
              key={cat.id}
              ref={(el) => { categoryRefs.current[cat.id] = el }}
            >
              <div className="px-4 py-3 bg-muted/50 sticky top-[105px] z-10">
                <h2 className="text-sm font-semibold text-foreground">{cat.name}</h2>
                <p className="text-xs text-muted-foreground">{cat.items.length} items</p>
              </div>
              <div className="divide-y divide-border">
                {cat.items.map((item) => {
                  const qty = getItemQty(item.id)
                  return (
                    <div key={item.id} className="flex gap-3 px-4 py-4">
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={item.isVeg ? "veg-dot" : "nonveg-dot"} />
                          {item.isFeatured && (
                            <span className="text-[10px] font-medium text-brand bg-brand/10 px-1.5 py-0.5 rounded-full">
                              Best Seller
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-foreground leading-snug">{item.name}</h3>
                        {item.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">{item.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-sm font-bold text-foreground">₹{Number(item.price).toFixed(0)}</span>
                          {item.preparationTime && (
                            <span className="text-[11px] text-muted-foreground">{item.preparationTime} min</span>
                          )}
                          {item.calories && (
                            <span className="text-[11px] text-muted-foreground flex items-center gap-0.5">
                              <Flame className="w-3 h-3" />{item.calories} cal
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Image + Qty */}
                      <div className="flex flex-col items-center gap-2 shrink-0">
                        <div className="w-24 h-20 rounded-2xl overflow-hidden bg-muted relative">
                          {item.imageUrl ? (
                            <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl">
                              🍽️
                            </div>
                          )}
                        </div>
                        {qty === 0 ? (
                          <button
                            onClick={() => addItem({
                              menuItemId: item.id,
                              name: item.name,
                              price: Number(item.price),
                              isVeg: item.isVeg,
                            })}
                            className="w-24 py-1.5 bg-brand text-white text-xs font-semibold rounded-xl tap-scale flex items-center justify-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add
                          </button>
                        ) : (
                          <div className="w-24 flex items-center justify-between bg-brand rounded-xl px-2 py-1">
                            <button
                              onClick={() => updateQuantity(item.id, qty - 1)}
                              className="text-white tap-scale p-0.5"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-white text-xs font-bold">{qty}</span>
                            <button
                              onClick={() => updateQuantity(item.id, qty + 1)}
                              className="text-white tap-scale p-0.5"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Cart FAB */}
      {count > 0 && (
        <div className="fixed bottom-6 left-4 right-4 z-30">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full bg-brand text-white font-semibold py-4 rounded-2xl flex items-center justify-between px-5 shadow-xl shadow-brand/30 tap-scale"
          >
            <span className="bg-white/20 rounded-xl px-2.5 py-1 text-xs font-bold">
              {count} item{count > 1 ? "s" : ""}
            </span>
            <span className="text-sm">View Cart</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} restaurantId={restaurant.id} />
    </div>
  )
}
