import { db } from "@/lib/db"
import { restaurants, categories, menuItems } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import { notFound } from "next/navigation"
import { MenuClient } from "@/components/menu/menu-client"

export default async function MenuPage({ params, searchParams }: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ table?: string }>
}) {
  const { slug } = await params
  const { table } = await searchParams

  const [restaurant] = await db
    .select()
    .from(restaurants)
    .where(and(eq(restaurants.slug, slug), eq(restaurants.isActive, true)))

  if (!restaurant) notFound()

  const cats = await db
    .select()
    .from(categories)
    .where(and(eq(categories.restaurantId, restaurant.id), eq(categories.isActive, true)))
    .orderBy(categories.sortOrder)

  const items = await db
    .select()
    .from(menuItems)
    .where(and(eq(menuItems.restaurantId, restaurant.id), eq(menuItems.isAvailable, true)))
    .orderBy(menuItems.sortOrder)

  const menu = cats.map((cat) => ({
    ...cat,
    items: items.filter((i) => i.categoryId === cat.id),
  }))

  return (
    <MenuClient
      restaurant={restaurant}
      menu={menu}
      tableId={table}
    />
  )
}
