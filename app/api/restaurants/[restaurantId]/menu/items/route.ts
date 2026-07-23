import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { menuItems } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { getSession } from "@/lib/utils-server"
import { generateId } from "@/lib/utils-server"

// GET /api/restaurants/:restaurantId/menu/items — all items (admin)
export async function GET(_req: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params
  const items = await db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurantId))
  return NextResponse.json(items)
}

// POST /api/restaurants/:restaurantId/menu/items — create item
export async function POST(req: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { restaurantId } = await params
  const body = await req.json()

  const [item] = await db
    .insert(menuItems)
    .values({ id: generateId(), restaurantId, ...body })
    .returning()

  return NextResponse.json(item, { status: 201 })
}
