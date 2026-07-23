import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { menuItems, categories } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"

// GET /api/restaurants/:restaurantId/menu — public, returns full menu with categories
export async function GET(_req: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params

  const cats = await db
    .select()
    .from(categories)
    .where(and(eq(categories.restaurantId, restaurantId), eq(categories.isActive, true)))
    .orderBy(categories.sortOrder)

  const items = await db
    .select()
    .from(menuItems)
    .where(and(eq(menuItems.restaurantId, restaurantId), eq(menuItems.isAvailable, true)))
    .orderBy(menuItems.sortOrder)

  const menu = cats.map((cat) => ({
    ...cat,
    items: items.filter((item) => item.categoryId === cat.id),
  }))

  return NextResponse.json(menu)
}
